(function () {
  "use strict";

  const config = window.ECHORA_CONFIG || {};
  const i18n = window.EchoraI18n;
  const translate = i18n.t;
  const postForm = document.querySelector("#post-form");
  const postSubmitButton = document.querySelector("#post-submit");
  const postHoldWrap = postSubmitButton ? postSubmitButton.closest(".hold-submit-wrap") : null;
  const postHoldCountdown = document.querySelector("#post-hold-countdown");
  const postContent = document.querySelector("#post-content");
  const postCount = document.querySelector("#post-count");
  const postWritingHint = document.querySelector("#post-writing-hint");
  const postStatus = document.querySelector("#post-status");
  const postTurnstileContainer = document.querySelector("#post-turnstile");
  const postResult = document.querySelector("#post-result");
  const accessCode = document.querySelector("#access-code");
  const copyCode = document.querySelector("#copy-code");
  const findPost = document.querySelector("#find-post");
  const thoughtList = document.querySelector("#thought-list");
  const drawPosts = document.querySelector("#draw-posts");
  const strangerPost = document.querySelector("#stranger-post");
  const strangerPostTime = document.querySelector("#stranger-post-time");
  const strangerContent = document.querySelector("#stranger-content");
  const responseForm = document.querySelector("#response-form");
  const responseContent = document.querySelector("#response-content");
  const responseCount = document.querySelector("#response-count");
  const responseWritingHint = document.querySelector("#response-writing-hint");
  const responseStatus = document.querySelector("#response-status");
  const responseTurnstileContainer = document.querySelector("#response-turnstile");
  const retrieveForm = document.querySelector("#retrieve-form");
  const retrieveCode = document.querySelector("#retrieve-code");
  const retrieveStatus = document.querySelector("#retrieve-status");
  const retrievedResult = document.querySelector("#retrieved-result");
  const retrievedPost = document.querySelector("#retrieved-post");
  const retrievedPostTime = document.querySelector("#retrieved-post-time");
  const responseList = document.querySelector("#response-list");
  const emptyResponses = document.querySelector("#empty-responses");
  const connectionNotice = document.querySelector("#connection-notice");

  let currentPostId = null;
  let turnstileLoadPromise = null;
  const seenPostIds = new Set();
  const responseDrafts = new Map();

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

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function setStatus(element, message, state, values) {
    if (i18n.has(message)) {
      element.dataset.i18n = message;
      element.textContent = translate(message, values);
    } else {
      delete element.dataset.i18n;
      element.textContent = i18n.translateMessage(message);
    }
    if (state) {
      element.dataset.state = state;
    } else {
      delete element.dataset.state;
    }
  }

  function setErrorStatus(element, error) {
    setStatus(
      element,
      error.translationKey || error.message || "error.generic",
      "error",
      error.translationValues,
    );
  }

  function localizedError(key, values) {
    const error = new Error(translate(key, values));
    error.translationKey = key;
    error.translationValues = values;
    return error;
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

  async function postApiAction(action, data) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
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

      if (response.status >= 500) {
        return { response, result: null };
      }

      try {
        return { response, result: await response.json() };
      } catch (error) {
        console.error("Echora API returned invalid JSON:", { action, status: response.status, error });
        throw localizedError("error.unreadable");
      }
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function callApi(action, data) {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      throw localizedError("error.supabaseMissing");
    }
    if (typeof config.apiUrl !== "string" || !config.apiUrl.trim()) {
      throw localizedError("error.apiMissing");
    }

    const retryable = action === "next-post";
    let response;
    let result;
    for (let attempt = 0; ; attempt += 1) {
      try {
        const apiResult = await postApiAction(action, data);
        response = apiResult.response;
        result = apiResult.result;
      } catch (error) {
        if (error && error.translationKey) throw error;
        const category = error && error.name === "AbortError" ? "timeout" : "network";
        console.error("Echora API transport failure:", { action, attempt: attempt + 1, category });
        if (retryable && attempt === 0) {
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          continue;
        }
        throw localizedError("error.network");
      }

      if (retryable && response.status >= 500 && attempt === 0) {
        console.error("Echora API returned a transient server error:", { action, status: response.status });
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        continue;
      }
      break;
    }

    if (!response.ok) {
      console.error("Echora API request failed:", { action, status: response.status });
      if (response.status >= 500) {
        throw localizedError("error.unavailable");
      }
      const apiError = new Error(
        isRecord(result) && typeof result.error === "string"
          ? result.error
          : translate("error.generic"),
      );
      apiError.captchaRequired = isRecord(result) && result.captchaRequired === true;
      throw apiError;
    }
    if (!isRecord(result)) {
      console.error("Echora API returned an unexpected response shape:", { action });
      throw localizedError("error.unreadable");
    }

    return result;
  }

  function normalizeThoughtBatch(result) {
    const posts = Array.isArray(result.posts)
      ? result.posts
      : isRecord(result.post)
        ? [result.post]
        : null;
    if (
      !posts ||
      posts.length > 5 ||
      !posts.every((post) =>
        isRecord(post) &&
        typeof post.id === "string" &&
        typeof post.content === "string"
      )
    ) {
      return null;
    }
    return posts;
  }

  function normalizeRetrievedResult(result) {
    if (
      !isRecord(result.post) ||
      typeof result.post.id !== "string" ||
      typeof result.post.content !== "string"
    ) {
      return null;
    }
    const responses = result.responses === undefined ? [] : result.responses;
    if (
      !Array.isArray(responses) ||
      !responses.every((response) =>
        isRecord(response) && typeof response.content === "string"
      )
    ) {
      return null;
    }
    return { post: result.post, responses };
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
            reject(localizedError("error.turnstileLoad"));
          }
        };
        script.onerror = () => reject(localizedError("error.turnstileLoad"));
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
          setStatus(statusElement, "status.verificationComplete");
        },
        "expired-callback"() {
          captcha.token = null;
          setStatus(statusElement, "status.verificationExpired", "error");
        },
        "error-callback"() {
          captcha.token = null;
          setStatus(statusElement, "status.verificationFailed", "error");
        },
      });
    } catch (error) {
      setErrorStatus(statusElement, error);
    }
  }

  function requireCaptchaToken(captcha) {
    if (!config.turnstileSiteKey) {
      throw localizedError("error.turnstileMissing");
    }
    if (!captcha.token) {
      throw localizedError("status.completeVerification");
    }
    return captcha.token;
  }

  async function showCaptchaChallenge(captcha, statusElement) {
    captcha.required = true;
    captcha.container.hidden = false;

    if (!config.turnstileSiteKey) {
      setStatus(statusElement, "status.captchaUnavailable", "error");
      return;
    }

    await renderCaptcha(captcha, statusElement);
    if (captcha.widgetId !== null) {
      setStatus(statusElement, "status.captchaRequired");
    }
  }

  function resetCaptcha(captcha) {
    captcha.token = null;
    if (captcha.widgetId !== null && captcha.widgetId !== undefined
      && window.turnstile && typeof window.turnstile.reset === "function") {
      try {
        window.turnstile.reset(captcha.widgetId);
      } catch {
        // Turnstile may invalidate a consumed widget handle. Cleanup must not
        // replace a successful post or response with a client-side exception.
      }
    }
    captcha.widgetId = null;
  }

  function clearCaptchaChallenge(captcha) {
    captcha.required = false;
    captcha.container.hidden = true;
    resetCaptcha(captcha);
    captcha.container.replaceChildren();
  }

  function setBusy(button, busy, busyTextKey) {
    const label = button.querySelector("[data-i18n]");
    if (!label) {
      throw new Error("A busy button must contain a translated label.");
    }

    if (busy) {
      button.dataset.originalLabelKey = label.dataset.i18n;
      label.dataset.i18n = busyTextKey;
      label.textContent = translate(busyTextKey);
      button.disabled = true;
    } else {
      const originalLabelKey = button.dataset.originalLabelKey;
      if (originalLabelKey) {
        label.dataset.i18n = originalLabelKey;
        label.textContent = translate(originalLabelKey);
        delete button.dataset.originalLabelKey;
      }
      button.disabled = false;
    }
  }

  function bindCharacterCount(textarea, output, maximum) {
    const update = () => {
      const count = Array.from(textarea.value.normalize("NFC")).length;
      const ratio = maximum > 0 ? count / maximum : 0;
      output.textContent = `${count} / ${maximum}`;
      output.dataset.state = count > maximum
        ? "error"
        : ratio >= 0.95
          ? "critical"
          : ratio >= 0.8
            ? "warn"
            : "";
    };
    textarea.addEventListener("input", update);
    update();
  }

  function normalizeUserText(value, maximum, labelKey) {
    const label = translate(labelKey);
    if (disallowedControls.test(value)) {
      throw localizedError("error.control", { label });
    }

    const normalized = value.normalize("NFC").trim();
    const count = Array.from(normalized).length;
    if (count < 1 || count > maximum) {
      throw localizedError("error.length", { label, maximum });
    }
    if (new TextDecoder().decode(new TextEncoder().encode(normalized)) !== normalized) {
      throw localizedError("error.unicode", { label });
    }

    return normalized;
  }

  bindCharacterCount(postContent, postCount, 2000);
  bindCharacterCount(responseContent, responseCount, 1000);
  function updateWritingHint(textarea, hint) {
    const text = textarea.value.trim();
    if (!text) {
      hint.hidden = true;
      setStatus(hint, "");
      return;
    }

    const words = text.toLocaleLowerCase().split(/\s+/);
    const repeatedCharacters = /(.)\1{5,}/u.test(text);
    let repeatedPhrase = false;
    for (let phraseLength = 1; phraseLength <= Math.min(5, Math.floor(words.length / 3)); phraseLength += 1) {
      if (words.length % phraseLength !== 0) {
        continue;
      }
      if (words.every((word, index) => word === words[index % phraseLength])) {
        repeatedPhrase = true;
        break;
      }
    }

    const message = repeatedCharacters || repeatedPhrase
      ? "hint.repetitive"
      : Array.from(text).length <= 14
        ? "hint.addContext"
        : "";
    hint.hidden = !message;
    if (message) {
      hint.dataset.hintType = message === "hint.repetitive" ? "repetitive" : "context";
    } else {
      delete hint.dataset.hintType;
    }
    setStatus(hint, message, message ? "hint" : undefined);
  }

  postContent.addEventListener("input", () => updateWritingHint(postContent, postWritingHint));
  responseContent.addEventListener("input", () => updateWritingHint(responseContent, responseWritingHint));
  responseContent.addEventListener("input", () => {
    if (currentPostId) {
      responseDrafts.set(currentPostId, responseContent.value);
    }
  });

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function deterministicFallbackDate(seed) {
    const input = String(seed || "echora");
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const baseMs = Date.UTC(2026, 11, 1, 0, 0, 0);
    const offsetSeconds = (hash >>> 0) % (26 * 86400);
    return new Date(baseMs + offsetSeconds * 1000);
  }

  function formatTimestamp(value, fallbackSeed) {
    let date = null;
    if (typeof value === "number" && Number.isFinite(value)) {
      date = new Date(value < 1e12 ? value * 1000 : value);
    } else if (typeof value === "string" && value.trim()) {
      const parsed = Date.parse(value);
      if (!Number.isNaN(parsed)) {
        date = new Date(parsed);
      }
    }
    if (!date || Number.isNaN(date.getTime())) {
      date = deterministicFallbackDate(fallbackSeed);
    }

    const day = pad2(date.getDate());
    const month = pad2(date.getMonth() + 1);
    const year = pad2(date.getFullYear() % 100);
    const hours = pad2(date.getHours());
    const minutes = pad2(date.getMinutes());
    const seconds = pad2(date.getSeconds());

    return {
      text: `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`,
      iso: date.toISOString(),
    };
  }

  function applyTimeElement(element, value, fallbackSeed) {
    const formatted = formatTimestamp(value, fallbackSeed);
    element.setAttribute("datetime", formatted.iso);
    element.textContent = formatted.text;
    return element;
  }

  function createTimeElement(value, fallbackSeed) {
    const time = document.createElement("time");
    time.className = "item-timestamp";
    return applyTimeElement(time, value, fallbackSeed);
  }

  function selectThought(post, selectedCard) {
    if (currentPostId) {
      responseDrafts.set(currentPostId, responseContent.value);
    }

    currentPostId = post.id;
    strangerContent.textContent = post.content;
    if (strangerPostTime) {
      applyTimeElement(strangerPostTime, post.created_at, post.id);
    }
    responseContent.value = responseDrafts.get(post.id) || "";
    responseCount.textContent = `${Array.from(responseContent.value.normalize("NFC")).length} / 1000`;
    updateWritingHint(responseContent, responseWritingHint);
    thoughtList.querySelectorAll(".thought-card").forEach((card) => {
      const selected = card.dataset.postId === post.id;
      card.classList.toggle("thought-card-selected", selected);
      const selectButton = card.querySelector("[data-select-thought]");
      selectButton.setAttribute("aria-pressed", String(selected));
      selectButton.setAttribute("aria-expanded", String(selected));
    });
    selectedCard.append(strangerPost);
    strangerPost.hidden = false;
    setStatus(responseStatus, "");
  }

  function renderThoughts(posts) {
    currentPostId = null;
    strangerPost.hidden = true;
    thoughtList.before(strangerPost);
    const cards = posts.map((post) => {
      if (!post || typeof post.id !== "string" || typeof post.content !== "string") {
        throw localizedError("error.unreadable");
      }

      const card = document.createElement("article");
      card.className = "thought-card";
      card.dataset.postId = post.id;
      card.setAttribute("role", "listitem");
      const meta = document.createElement("div");
      meta.className = "thought-card-meta";
      const cardLabel = document.createElement("span");
      cardLabel.className = "thought-card-label";
      cardLabel.dataset.i18n = "discover.unreadLabel";
      cardLabel.textContent = translate("discover.unreadLabel");
      const timestamp = createTimeElement(post.created_at, post.id);
      meta.append(cardLabel, timestamp);
      const content = document.createElement("blockquote");
      content.textContent = post.content;
      const chooseButton = document.createElement("button");
      chooseButton.className = "button button-secondary thought-action";
      chooseButton.type = "button";
      chooseButton.dataset.selectThought = "";
      chooseButton.setAttribute("aria-label", `${translate("discover.respond")} (${post.id.slice(0, 8)})`);
      chooseButton.setAttribute("aria-pressed", String(currentPostId === post.id));
      chooseButton.setAttribute("aria-expanded", "false");
      chooseButton.setAttribute("aria-controls", "stranger-post");
      const label = document.createElement("span");
      label.dataset.i18n = "discover.respond";
      label.textContent = translate("discover.respond");
      chooseButton.append(label);
      chooseButton.addEventListener("click", () => selectThought(post, card));
      card.append(meta, content, chooseButton);
      card.classList.toggle("thought-card-selected", currentPostId === post.id);
      return card;
    });

    thoughtList.replaceChildren(...cards);
    thoughtList.hidden = false;
  }

  const setupNotices = [];
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    setupNotices.push("setup.supabase");
  }
  if (typeof config.apiUrl !== "string" || !config.apiUrl.trim()) {
    setupNotices.push("setup.api");
  }
  if (!config.turnstileSiteKey) {
    setupNotices.push("setup.turnstile");
  }
  if (setupNotices.length > 0) {
    connectionNotice.hidden = false;
    const updateSetupNotice = () => {
      connectionNotice.textContent = setupNotices.map(function (key) {
        return translate(key);
      }).join(" ");
    };
    updateSetupNotice();
    document.addEventListener("echora:languagechange", updateSetupNotice);
  }

  let holdSubmitArmed = false;
  let holdFrameId = null;
  let holdStartTime = 0;
  let holdCompleted = false;
  const HOLD_DURATION_MS = 3000;

  function setHoldProgress(progress) {
    if (!postHoldWrap) {
      return;
    }
    const clamped = Math.max(0, Math.min(1, progress));
    postHoldWrap.style.setProperty("--hold-progress-percent", `${(clamped * 100).toFixed(2)}%`);
  }

  function cancelHold(showHint) {
    if (holdFrameId !== null) {
      window.cancelAnimationFrame(holdFrameId);
      holdFrameId = null;
    }
    if (postHoldWrap) {
      postHoldWrap.classList.remove("is-holding");
    }
    setHoldProgress(0);
    if (!holdCompleted && postHoldCountdown) {
      postHoldCountdown.textContent = "3s";
    }
    if (showHint && !holdCompleted) {
      setStatus(postStatus, "status.holdLonger");
    }
  }

  function startHold(event) {
    if (!postSubmitButton || postSubmitButton.disabled || holdFrameId !== null) {
      return;
    }
    if (event.type === "pointerdown" && event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    if (!postForm.reportValidity()) {
      return;
    }

    setStatus(postStatus, "");
    holdCompleted = false;
    holdStartTime = performance.now();
    if (postHoldCountdown) {
      postHoldCountdown.textContent = "3s";
    }
    if (postHoldWrap) {
      postHoldWrap.classList.add("is-holding");
    }

    if (event.pointerId !== undefined && typeof postSubmitButton.setPointerCapture === "function") {
      try {
        postSubmitButton.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failure on synthetic/non-pointer events.
      }
    }

    const tick = (now) => {
      const elapsed = now - holdStartTime;
      const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(progress);
      const secondsLeft = Math.max(0, Math.ceil((HOLD_DURATION_MS - elapsed) / 1000));
      const countdownText = `${secondsLeft}s`;
      if (postHoldCountdown && postHoldCountdown.textContent !== countdownText) {
        postHoldCountdown.textContent = countdownText;
      }

      if (progress >= 1) {
        holdFrameId = null;
        holdCompleted = true;
        if (postHoldCountdown) {
          postHoldCountdown.textContent = "✓";
        }
        if (postHoldWrap) {
          postHoldWrap.classList.remove("is-holding");
        }
        holdSubmitArmed = true;
        postForm.requestSubmit();
        return;
      }

      holdFrameId = window.requestAnimationFrame(tick);
    };

    holdFrameId = window.requestAnimationFrame(tick);
  }

  if (postSubmitButton) {
    postSubmitButton.addEventListener("pointerdown", startHold);
    postSubmitButton.addEventListener("pointerup", () => cancelHold(true));
    postSubmitButton.addEventListener("pointercancel", () => cancelHold(false));
    postSubmitButton.addEventListener("lostpointercapture", () => cancelHold(false));
    postSubmitButton.addEventListener("contextmenu", (event) => event.preventDefault());
    postSubmitButton.addEventListener("keydown", (event) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        startHold(event);
      }
    });
    postSubmitButton.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") {
        cancelHold(true);
      }
    });
  }

  postForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!holdSubmitArmed) {
      setStatus(postStatus, "status.holdLonger");
      return;
    }
    holdSubmitArmed = false;
    setStatus(postStatus, "");
    postResult.hidden = true;
    const button = postSubmitButton;
    setBusy(button, true, "busy.post");
    let captchaChallengeReturned = false;
    let requestSubmitted = false;

    try {
      const requestData = {
        content: normalizeUserText(postContent.value, 2000, "label.thought"),
        visitorToken: getVisitorToken(),
      };
      if (postCaptcha.required) {
        requestData.captchaToken = requireCaptchaToken(postCaptcha);
      }
      requestSubmitted = true;
      const result = await callApi("create-post", requestData);
      if (typeof result.accessCode !== "string" || typeof result.postId !== "string") {
        throw localizedError("error.unreadable");
      }
      accessCode.textContent = result.accessCode;
      copyCode.classList.remove("is-copied");
      copyCode.dataset.i18n = "compose.copyButton";
      copyCode.textContent = translate("compose.copyButton");
      postResult.hidden = false;
      postForm.reset();
      updateWritingHint(postContent, postWritingHint);
      postCount.textContent = "0 / 2000";
      postCount.dataset.state = "";
      setStatus(postStatus, "status.postSuccess");
    } catch (error) {
      if (error.captchaRequired) {
        captchaChallengeReturned = true;
        await showCaptchaChallenge(postCaptcha, postStatus);
      } else {
        setErrorStatus(postStatus, error);
      }
    } finally {
      if (!captchaChallengeReturned && requestSubmitted) {
        clearCaptchaChallenge(postCaptcha);
      }
      setBusy(button, false);
      setHoldProgress(0);
      if (postHoldCountdown) {
        postHoldCountdown.textContent = "3s";
      }
    }
  });

  copyCode.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(accessCode.textContent);
      copyCode.classList.remove("is-copied");
      void copyCode.offsetWidth;
      copyCode.classList.add("is-copied");
      copyCode.dataset.i18n = "compose.copyDone";
      copyCode.textContent = translate("compose.copyDone");
    } catch {
      setStatus(postStatus, "status.copyUnavailable", "error");
    }
  });

  async function drawThoughts(button, busyTextKey) {
    setStatus(responseStatus, "");
    setBusy(button, true, busyTextKey);
    button.classList.add("is-drawing");
    try {
      const result = await callApi("next-post", {
        visitorToken: getVisitorToken(),
        excludedPostIds: Array.from(seenPostIds).slice(-300),
      });
      const posts = normalizeThoughtBatch(result);
      if (!posts) {
        throw localizedError("error.unreadable");
      }
      if (posts.length === 0) {
        setStatus(
          responseStatus,
          seenPostIds.size > 0 ? "status.noMoreThoughts" : "status.noThoughts",
          "empty",
        );
        return;
      }

      renderThoughts(posts);
      posts.forEach((post) => seenPostIds.add(post.id));
      findPost.hidden = true;
      drawPosts.hidden = false;
      setStatus(responseStatus, "status.batchFound");
    } catch (error) {
      setErrorStatus(responseStatus, error);
    } finally {
      button.classList.remove("is-drawing");
      setBusy(button, false);
    }
  }

  findPost.addEventListener("click", () => drawThoughts(findPost, "busy.find"));
  drawPosts.addEventListener("click", () => drawThoughts(drawPosts, "busy.draw"));

  responseForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentPostId) {
      setStatus(responseStatus, "status.findFirst", "error");
      return;
    }

    const button = responseForm.querySelector('button[type="submit"]');
    const submittedPostId = currentPostId;
    setBusy(button, true, "busy.send");
    setStatus(responseStatus, "");
    thoughtList.querySelectorAll("[data-select-thought]").forEach((chooseButton) => {
      chooseButton.disabled = true;
    });
    let captchaChallengeReturned = false;
    let requestSubmitted = false;

    try {
      const requestData = {
        postId: submittedPostId,
        content: normalizeUserText(responseContent.value, 1000, "label.response"),
        visitorToken: getVisitorToken(),
      };
      if (responseCaptcha.required) {
        requestData.captchaToken = requireCaptchaToken(responseCaptcha);
      }
      requestSubmitted = true;
      await callApi("respond", requestData);
      responseDrafts.delete(submittedPostId);
      strangerPost.hidden = true;
      thoughtList.before(strangerPost);
      thoughtList.querySelectorAll(".thought-card").forEach((card) => {
        if (card.dataset.postId === submittedPostId) {
          card.remove();
        }
      });
      currentPostId = null;
      responseForm.reset();
      responseCount.textContent = "0 / 1000";
      updateWritingHint(responseContent, responseWritingHint);
      setStatus(responseStatus, "status.responseSuccess");
    } catch (error) {
      if (error.captchaRequired) {
        captchaChallengeReturned = true;
        await showCaptchaChallenge(responseCaptcha, responseStatus);
      } else {
        setErrorStatus(responseStatus, error);
      }
    } finally {
      if (!captchaChallengeReturned && requestSubmitted) {
        clearCaptchaChallenge(responseCaptcha);
      }
      thoughtList.querySelectorAll("[data-select-thought]").forEach((chooseButton) => {
        chooseButton.disabled = false;
      });
      setBusy(button, false);
    }
  });

  retrieveForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus(retrieveStatus, "");
    retrievedResult.hidden = true;
    responseList.replaceChildren();
    const button = retrieveForm.querySelector('button[type="submit"]');
    setBusy(button, true, "busy.retrieve");

    try {
      const result = await callApi("retrieve", {
        accessCode: retrieveCode.value.trim(),
        visitorToken: getVisitorToken(),
      });
      const retrieved = normalizeRetrievedResult(result);
      if (!retrieved) {
        throw localizedError("error.unreadable");
      }
      retrievedPost.textContent = retrieved.post.content;
      if (retrievedPostTime) {
        applyTimeElement(retrievedPostTime, retrieved.post.created_at, retrieved.post.id);
      }
      emptyResponses.hidden = retrieved.responses.length !== 0;

      retrieved.responses.forEach((response, index) => {
        const item = document.createElement("li");
        const body = document.createElement("p");
        body.className = "response-body";
        body.textContent = response.content;
        const meta = document.createElement("div");
        meta.className = "response-meta";
        meta.append(createTimeElement(response.created_at, `${retrieved.post.id}:${index}`));
        item.append(body, meta);
        responseList.append(item);
      });

      retrievedResult.hidden = false;
    } catch (error) {
      setErrorStatus(retrieveStatus, error);
    } finally {
      setBusy(button, false);
    }
  });
})();
