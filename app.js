(function () {
  "use strict";

  const config = window.ECHORA_CONFIG || {};
  const postForm = document.querySelector("#post-form");
  const postContent = document.querySelector("#post-content");
  const postCount = document.querySelector("#post-count");
  const postStatus = document.querySelector("#post-status");
  const postTurnstileContainer = document.querySelector("#post-turnstile");
  const postResult = document.querySelector("#post-result");
  const accessCode = document.querySelector("#access-code");
  const copyCode = document.querySelector("#copy-code");
  const findPost = document.querySelector("#find-post");
  const strangerPost = document.querySelector("#stranger-post");
  const strangerContent = document.querySelector("#stranger-content");
  const responseForm = document.querySelector("#response-form");
  const responseContent = document.querySelector("#response-content");
  const responseCount = document.querySelector("#response-count");
  const responseStatus = document.querySelector("#response-status");
  const responseTurnstileContainer = document.querySelector("#response-turnstile");
  const retrieveForm = document.querySelector("#retrieve-form");
  const retrieveCode = document.querySelector("#retrieve-code");
  const retrieveStatus = document.querySelector("#retrieve-status");
  const retrievedResult = document.querySelector("#retrieved-result");
  const retrievedPost = document.querySelector("#retrieved-post");
  const responseList = document.querySelector("#response-list");
  const emptyResponses = document.querySelector("#empty-responses");
  const connectionNotice = document.querySelector("#connection-notice");

  let currentPostId = null;
  let turnstileLoadPromise = null;

  const postCaptcha = {
    action: "create-post",
    container: postTurnstileContainer,
    token: null,
    widgetId: null,
    required: false,
  };
  const responseCaptcha = {
    action: "respond",
    container: responseTurnstileContainer,
    token: null,
    widgetId: null,
    required: false,
  };
  const disallowedControls = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

  function setStatus(element, message, state) {
    element.textContent = message;
    if (state) {
      element.dataset.state = state;
    } else {
      delete element.dataset.state;
    }
  }

  function getVisitorToken() {
    const storageKey = "echora.visitor-token";
    let token = localStorage.getItem(storageKey);

    if (!token) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(storageKey, token);
    }

    return token;
  }

  async function callApi(action, data) {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw new Error("Supabase is not configured yet. Follow the setup steps in README.md.");
    }

    const response = await fetch(`${config.supabaseUrl}/functions/v1/echora-api`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: config.supabaseAnonKey,
      },
      body: JSON.stringify({ action, ...data }),
    });

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an unreadable response. Please try again.");
    }

    if (!response.ok) {
      const error = new Error(result.error || "Something went wrong. Please try again.");
      error.captchaRequired = result.captchaRequired === true;
      throw error;
    }

    return result;
  }

  function loadTurnstile() {
    if (window.turnstile) {
      return Promise.resolve(window.turnstile);
    }

    if (!turnstileLoadPromise) {
      turnstileLoadPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = () => {
          if (window.turnstile) {
            resolve(window.turnstile);
          } else {
            reject(new Error("Human verification could not be loaded."));
          }
        };
        script.onerror = () => reject(new Error("Human verification could not be loaded."));
        document.head.append(script);
      }).catch((error) => {
        turnstileLoadPromise = null;
        throw error;
      });
    }

    return turnstileLoadPromise;
  }

  async function renderCaptcha(captcha, statusElement) {
    if (!config.turnstileSiteKey || captcha.widgetId !== null) {
      return;
    }

    try {
      const turnstile = await loadTurnstile();
      captcha.widgetId = turnstile.render(captcha.container, {
        sitekey: config.turnstileSiteKey,
        action: captcha.action,
        callback(token) {
          captcha.token = token;
          setStatus(statusElement, "Verification complete. Submit again.");
        },
        "expired-callback"() {
          captcha.token = null;
          setStatus(statusElement, "Verification expired. Please complete it again.", "error");
        },
        "error-callback"() {
          captcha.token = null;
          setStatus(statusElement, "Human verification failed to load. Please try again.", "error");
        },
      });
    } catch (error) {
      setStatus(statusElement, error.message, "error");
    }
  }

  function requireCaptchaToken(captcha) {
    if (!config.turnstileSiteKey) {
      throw new Error("Human verification is not configured yet.");
    }
    if (!captcha.token) {
      throw new Error("Complete the human verification before submitting.");
    }
    return captcha.token;
  }

  async function showCaptchaChallenge(captcha, statusElement) {
    captcha.required = true;
    captcha.container.hidden = false;

    if (!config.turnstileSiteKey) {
      setStatus(statusElement, "Additional activity requires human verification, but it is not configured yet.", "error");
      return;
    }

    await renderCaptcha(captcha, statusElement);
    if (captcha.widgetId !== null) {
      setStatus(statusElement, "Additional activity requires verification. Complete the check, then submit again.");
    }
  }

  function resetCaptcha(captcha) {
    captcha.token = null;
    if (captcha.widgetId !== null && window.turnstile) {
      window.turnstile.reset(captcha.widgetId);
    }
  }

  function clearCaptchaChallenge(captcha) {
    captcha.required = false;
    captcha.container.hidden = true;
    resetCaptcha(captcha);
  }

  function setBusy(button, busy, busyText) {
    if (busy) {
      button.dataset.originalText = button.textContent;
      button.textContent = busyText;
      button.disabled = true;
    } else {
      button.textContent = button.dataset.originalText || button.textContent;
      delete button.dataset.originalText;
      button.disabled = false;
    }
  }

  function bindCharacterCount(textarea, output, maximum) {
    const update = () => {
      const count = Array.from(textarea.value.normalize("NFC")).length;
      output.textContent = `${count} / ${maximum}`;
      output.dataset.state = count > maximum ? "error" : "";
    };
    textarea.addEventListener("input", update);
    update();
  }

  function normalizeUserText(value, maximum, label) {
    if (disallowedControls.test(value)) {
      throw new Error(`${label} contains unsupported control characters.`);
    }

    const normalized = value.normalize("NFC").trim();
    const count = Array.from(normalized).length;
    if (count < 1 || count > maximum) {
      throw new Error(`${label} must contain between 1 and ${maximum} characters.`);
    }
    if (new TextDecoder().decode(new TextEncoder().encode(normalized)) !== normalized) {
      throw new Error(`${label} contains invalid Unicode text.`);
    }

    return normalized;
  }

  bindCharacterCount(postContent, postCount, 2000);
  bindCharacterCount(responseContent, responseCount, 1000);

  const setupNotices = [];
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    setupNotices.push("Connect a Supabase project to enable posting and responses.");
  }
  if (!config.turnstileSiteKey) {
    setupNotices.push("Set the Turnstile site key in config.js to enable verification if posting or replying activity becomes unusually high.");
  }
  if (setupNotices.length > 0) {
    connectionNotice.hidden = false;
    connectionNotice.textContent = setupNotices.join(" ");
  }

  postForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus(postStatus, "");
    postResult.hidden = true;
    const button = postForm.querySelector('button[type="submit"]');
    setBusy(button, true, "Leaving your thought…");
    let captchaChallengeReturned = false;
    let requestSubmitted = false;

    try {
      const requestData = {
        content: normalizeUserText(postContent.value, 2000, "Your thought"),
        visitorToken: getVisitorToken(),
      };
      if (postCaptcha.required) {
        requestData.captchaToken = requireCaptchaToken(postCaptcha);
      }
      requestSubmitted = true;
      const result = await callApi("create-post", requestData);
      accessCode.textContent = result.accessCode;
      postResult.hidden = false;
      postForm.reset();
      postCount.textContent = "0 / 2000";
      setStatus(postStatus, "Your thought has been left. Keep your access code safe.");
    } catch (error) {
      if (error.captchaRequired) {
        captchaChallengeReturned = true;
        await showCaptchaChallenge(postCaptcha, postStatus);
      } else {
        setStatus(postStatus, error.message, "error");
      }
    } finally {
      if (!captchaChallengeReturned && requestSubmitted) {
        clearCaptchaChallenge(postCaptcha);
      }
      setBusy(button, false);
    }
  });

  copyCode.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(accessCode.textContent);
      copyCode.textContent = "Copied";
    } catch {
      setStatus(postStatus, "Copy was unavailable. Select and copy the code manually.", "error");
    }
  });

  findPost.addEventListener("click", async () => {
    setStatus(responseStatus, "");
    strangerPost.hidden = true;
    setBusy(findPost, true, "Finding a thought…");

    try {
      const result = await callApi("next-post", { visitorToken: getVisitorToken() });
      if (!result.post) {
        setStatus(responseStatus, "There are no thoughts to respond to right now. Please check back soon.");
        return;
      }

      currentPostId = result.post.id;
      strangerContent.textContent = result.post.content;
      responseContent.value = "";
      responseCount.textContent = "0 / 1000";
      strangerPost.hidden = false;
    } catch (error) {
      setStatus(responseStatus, error.message, "error");
    } finally {
      setBusy(findPost, false);
    }
  });

  responseForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentPostId) {
      setStatus(responseStatus, "Find a thought before sending a response.", "error");
      return;
    }

    const button = responseForm.querySelector('button[type="submit"]');
    setBusy(button, true, "Sending your echo…");
    setStatus(responseStatus, "");
    let captchaChallengeReturned = false;
    let requestSubmitted = false;

    try {
      const requestData = {
        postId: currentPostId,
        content: normalizeUserText(responseContent.value, 1000, "Your response"),
        visitorToken: getVisitorToken(),
      };
      if (responseCaptcha.required) {
        requestData.captchaToken = requireCaptchaToken(responseCaptcha);
      }
      requestSubmitted = true;
      await callApi("respond", requestData);
      strangerPost.hidden = true;
      currentPostId = null;
      responseForm.reset();
      responseCount.textContent = "0 / 1000";
      setStatus(responseStatus, "Your echo has been sent. This interaction is complete.");
    } catch (error) {
      if (error.captchaRequired) {
        captchaChallengeReturned = true;
        await showCaptchaChallenge(responseCaptcha, responseStatus);
      } else {
        setStatus(responseStatus, error.message, "error");
      }
    } finally {
      if (!captchaChallengeReturned && requestSubmitted) {
        clearCaptchaChallenge(responseCaptcha);
      }
      setBusy(button, false);
    }
  });

  retrieveForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus(retrieveStatus, "");
    retrievedResult.hidden = true;
    responseList.replaceChildren();
    const button = retrieveForm.querySelector('button[type="submit"]');
    setBusy(button, true, "Opening your echoes…");

    try {
      const result = await callApi("retrieve", {
        accessCode: retrieveCode.value.trim(),
        visitorToken: getVisitorToken(),
      });
      retrievedPost.textContent = result.post.content;
      emptyResponses.hidden = result.responses.length !== 0;

      for (const response of result.responses) {
        const item = document.createElement("li");
        item.textContent = response.content;
        responseList.append(item);
      }

      retrievedResult.hidden = false;
    } catch (error) {
      setStatus(retrieveStatus, error.message, "error");
    } finally {
      setBusy(button, false);
    }
  });
})();
