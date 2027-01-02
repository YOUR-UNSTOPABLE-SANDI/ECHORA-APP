(function () {
  "use strict";

  const config = window.ECHORA_CONFIG || {};
  const passwordForm = document.querySelector("#moderator-password-form");
  const codeForm = document.querySelector("#moderator-code-form");
  const passwordInput = document.querySelector("#moderator-password");
  const codeInput = document.querySelector("#moderator-code");
  const status = document.querySelector("#moderator-status");
  const captchaContainer = document.querySelector("#moderator-turnstile");
  let captchaToken = null;
  let captchaWidget = null;
  let challengeId = null;
  let turnstilePromise = null;

  function showStatus(message, isError) {
    status.textContent = message;
    status.dataset.state = isError ? "error" : "success";
  }

  async function request(action, data) {
    if (typeof config.apiUrl !== "string" || !config.apiUrl || !config.supabaseAnonKey) {
      throw new Error("Moderator sign-in is not configured. Please contact the site operator.");
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(config.apiUrl, {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
          apikey: config.supabaseAnonKey,
        },
        body: JSON.stringify({ action, ...data }),
        signal: controller.signal,
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The service returned an unreadable response. Please try again.");
      }
      if (!response.ok) {
        throw new Error(result && typeof result.error === "string"
          ? result.error
          : "Moderator sign-in could not be completed.");
      }
      return result;
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("The request timed out. Please try again.");
      }
      if (error instanceof TypeError) {
        throw new Error("The sign-in service could not be reached. Check your connection and try again.");
      }
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function resetCaptcha() {
    captchaToken = null;
    if (captchaWidget !== null && window.turnstile && typeof window.turnstile.reset === "function") {
      window.turnstile.reset(captchaWidget);
    }
  }

  async function loadTurnstile() {
    if (window.turnstile) return window.turnstile;
    if (!turnstilePromise) {
      turnstilePromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = () => window.turnstile
          ? resolve(window.turnstile)
          : reject(new Error("Human verification could not load."));
        script.onerror = () => reject(new Error("Human verification could not load."));
        document.head.append(script);
      });
    }
    return turnstilePromise;
  }

  async function prepareCaptcha() {
    if (!config.turnstileSiteKey) {
      showStatus("Human verification is not configured. Please contact the site operator.", true);
      return;
    }
    try {
      const turnstile = await loadTurnstile();
      captchaWidget = turnstile.render(captchaContainer, {
        sitekey: config.turnstileSiteKey,
        action: "moderator-request-code",
        callback(token) {
          captchaToken = token;
        },
        "expired-callback"() {
          captchaToken = null;
        },
        "error-callback"() {
          captchaToken = null;
          showStatus("Human verification could not connect. Reload the page and try again.", true);
        },
      });
    } catch (error) {
      showStatus(error.message, true);
    }
  }

  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!captchaToken) {
      showStatus("Complete the human verification check first.", true);
      return;
    }
    const button = passwordForm.querySelector('button[type="submit"]');
    button.disabled = true;
    showStatus("Verifying sign-in details…");
    try {
      const result = await request("moderator-request-code", {
        email: document.querySelector("#moderator-email").value.trim(),
        password: passwordInput.value,
        captchaToken,
      });
      if (typeof result.challengeId !== "string") {
        throw new Error("The sign-in service returned an invalid challenge.");
      }
      challengeId = result.challengeId;
      passwordForm.hidden = true;
      codeForm.hidden = false;
      codeInput.focus();
      showStatus("A verification code was sent to the configured email address.");
    } catch (error) {
      showStatus(error.message || "Moderator sign-in could not be completed.", true);
    } finally {
      passwordInput.value = "";
      resetCaptcha();
      button.disabled = false;
    }
  });

  codeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!challengeId) {
      showStatus("Start a new sign-in attempt.", true);
      return;
    }
    const button = codeForm.querySelector('button[type="submit"]');
    button.disabled = true;
    showStatus("Verifying email code…");
    try {
      const result = await request("moderator-verify-code", {
        challengeId,
        code: codeInput.value.trim(),
      });
      if (typeof result.sessionToken !== "string" || !/^[a-f0-9]{64}$/.test(result.sessionToken)) {
        throw new Error("The sign-in service returned an invalid session.");
      }
      sessionStorage.setItem("echora.moderator-session", result.sessionToken);
      window.location.replace("/moderator.html");
    } catch (error) {
      showStatus(error.message || "The verification code could not be confirmed.", true);
    } finally {
      codeInput.value = "";
      button.disabled = false;
    }
  });

  document.querySelector("#moderator-back").addEventListener("click", () => {
    challengeId = null;
    codeInput.value = "";
    codeForm.hidden = true;
    passwordForm.hidden = false;
    showStatus("");
    passwordInput.focus();
  });

  prepareCaptcha();
})();
