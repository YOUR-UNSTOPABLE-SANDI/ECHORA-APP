(function () {
  "use strict";

  const config = window.ECHORA_CONFIG || {};
  const sessionKey = "echora.moderator-session";
  const items = document.querySelector("#moderator-items");
  const feedback = document.querySelector("#moderator-feedback");
  const pageLabel = document.querySelector("#moderator-page-label");
  const previousButton = document.querySelector("#moderator-previous");
  const nextButton = document.querySelector("#moderator-next");
  const signoutButton = document.querySelector("#moderator-signout");
  const sessionLabel = document.querySelector("#moderator-session-countdown");
  const pageSize = 20;
  let kind = "thoughts";
  let offset = 0;
  let itemCount = 0;
  let idleDeadline = Date.now() + 30 * 60 * 1000;
  let idleTimer;
  let refreshTimer;

  function getSessionToken() {
    try {
      return sessionStorage.getItem(sessionKey);
    } catch {
      return null;
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      // The next page load will still be rejected by the server.
    }
  }

  function redirectToSignIn() {
    clearSession();
    window.location.replace("/moderator-login.html");
  }

  if (!getSessionToken()) {
    redirectToSignIn();
    return;
  }

  function setFeedback(message, isError) {
    feedback.textContent = message;
    feedback.dataset.state = isError ? "error" : "";
  }

  async function api(action, data) {
    if (typeof config.apiUrl !== "string" || !config.apiUrl || !config.supabaseAnonKey) {
      throw new Error("The moderation API is not configured.");
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(config.apiUrl, {
        method: "POST",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
          apikey: config.supabaseAnonKey,
        },
        body: JSON.stringify({ action, sessionToken: getSessionToken(), ...data }),
        signal: controller.signal,
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The service returned an unreadable response. Please retry.");
      }
      if (response.status === 401) {
        redirectToSignIn();
        throw new Error("Your session expired. Sign in again.");
      }
      if (!response.ok) {
        throw new Error(result && typeof result.error === "string"
          ? result.error
          : "The moderation request could not be completed.");
      }
      return result;
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("The request timed out. Please retry.");
      }
      if (error instanceof TypeError) {
        throw new Error("The moderation service could not be reached. Check your connection.");
      }
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function appendText(parent, tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    parent.append(element);
    return element;
  }

  function appendTimestamp(parent, value) {
    const time = document.createElement("time");
    time.className = "moderator-item-time";
    const parsed = typeof value === "string" ? new Date(value) : null;
    if (parsed && !Number.isNaN(parsed.getTime())) {
      time.dateTime = parsed.toISOString();
      time.textContent = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(parsed);
    } else {
      time.textContent = "Timestamp unavailable";
    }
    return time;
  }

  function contentLabel() {
    return kind === "thoughts" ? "thought" : kind === "responses" ? "reply" : "review";
  }

  function makeCard(item) {
    const card = document.createElement("article");
    card.className = "moderator-item-card";
    const heading = document.createElement("div");
    heading.className = "moderator-item-heading";
    const headingText = kind === "thoughts"
      ? "Thought"
      : kind === "responses"
        ? "Reply"
        : "Review";
    appendText(heading, "h2", "", headingText);
    const timeValue = kind === "reviews" ? item.published_at || item.created_at : item.created_at;
    heading.append(appendTimestamp(heading, timeValue));
    card.append(heading);

    if (kind === "reviews") {
      const reviewMeta = document.createElement("p");
      reviewMeta.className = "moderator-item-meta";
      const name = typeof item.display_name === "string" && item.display_name.trim()
        ? item.display_name.trim()
        : "Anonymous";
      const stars = Number.isInteger(Number(item.stars)) ? Math.min(5, Math.max(1, Number(item.stars))) : 0;
      reviewMeta.textContent = `${name} · ${stars}/5 stars · ${typeof item.status === "string" ? item.status : "unknown status"}`;
      card.append(reviewMeta);
    }

    if (kind === "responses") {
      appendText(card, "h3", "moderator-parent-label", "Reply to this thought");
      appendText(card, "blockquote", "moderator-parent-content", item.thoughtContent || "Original thought unavailable.");
    }

    appendText(card, "p", "moderator-item-content", item.content);
    const footer = document.createElement("div");
    footer.className = "moderator-item-footer";
    appendText(footer, "code", "moderator-item-id", item.id);
    const removeButton = document.createElement("button");
    removeButton.className = "moderator-delete-button";
    removeButton.type = "button";
    removeButton.textContent = `Delete ${contentLabel()}`;
    removeButton.addEventListener("click", () => deleteItem(item.id, removeButton));
    footer.append(removeButton);
    card.append(footer);
    return card;
  }

  function renderItems(result) {
    items.replaceChildren();
    if (!Array.isArray(result.items)) {
      throw new Error("The moderation service returned an invalid item list.");
    }
    if (result.items.length === 0) {
      appendText(items, "p", "moderator-empty", `No ${kind} found.`);
    } else {
      result.items.forEach((item) => {
        if (!item || typeof item.id !== "string" || typeof item.content !== "string") {
          throw new Error("The moderation service returned a malformed content item.");
        }
        items.append(makeCard(item));
      });
    }

    if (result.counts && typeof result.counts === "object") {
      document.querySelector("#thought-count").textContent = String(result.counts.thoughts ?? 0);
      document.querySelector("#response-count").textContent = String(result.counts.responses ?? 0);
      document.querySelector("#review-count").textContent = String(result.counts.reviews ?? 0);
    }
    itemCount = Number.isInteger(result.count) ? result.count : 0;
    const currentPage = Math.floor(offset / pageSize) + 1;
    const pages = Math.max(1, Math.ceil(itemCount / pageSize));
    pageLabel.textContent = `Page ${currentPage} of ${pages} · ${itemCount} ${kind}`;
    previousButton.disabled = offset === 0;
    nextButton.disabled = offset + pageSize >= itemCount;
    setFeedback("");
  }

  async function loadItems() {
    setFeedback("Loading content…");
    items.setAttribute("aria-busy", "true");
    try {
      const result = await api("moderator-list", { kind, offset, limit: pageSize });
      renderItems(result);
    } catch (error) {
      setFeedback(error.message || "Could not load content.", true);
    } finally {
      items.removeAttribute("aria-busy");
    }
  }

  async function deleteItem(id, button) {
    const label = contentLabel();
    const cascadeWarning = kind === "thoughts" ? " This also permanently deletes every reply to it." : "";
    if (!window.confirm(`Permanently delete this ${label}?${cascadeWarning} This cannot be undone.`)) return;
    button.disabled = true;
    setFeedback(`Deleting ${label}…`);
    try {
      await api("moderator-delete", {
        contentType: label === "thought" ? "thought" : label === "reply" ? "response" : "review",
        id,
      });
      setFeedback(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
      await loadItems();
      if (offset > 0 && offset >= itemCount) {
        offset = Math.max(0, offset - pageSize);
        await loadItems();
      }
    } catch (error) {
      setFeedback(error.message || `Could not delete ${label}.`, true);
      button.disabled = false;
    }
  }

  document.querySelectorAll(".moderator-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      kind = tab.dataset.kind;
      offset = 0;
      document.querySelectorAll(".moderator-tab").forEach((item) => {
        item.setAttribute("aria-selected", String(item === tab));
      });
      document.querySelector("#moderator-items").setAttribute("aria-labelledby", tab.id);
      loadItems();
    });
  });

  previousButton.addEventListener("click", () => {
    offset = Math.max(0, offset - pageSize);
    loadItems();
  });
  nextButton.addEventListener("click", () => {
    if (offset + pageSize < itemCount) {
      offset += pageSize;
      loadItems();
    }
  });
  document.querySelector("#moderator-refresh").addEventListener("click", loadItems);

  async function signOut() {
    signoutButton.disabled = true;
    try {
      await api("moderator-signout", {});
    } catch {
      // The server-side session will expire after inactivity if sign-out cannot reach it.
    } finally {
      clearSession();
      window.location.replace("/moderator-login.html");
    }
  }

  signoutButton.addEventListener("click", signOut);

  function updateIdleDeadline() {
    idleDeadline = Date.now() + 30 * 60 * 1000;
  }

  function expireIdleSession() {
    if (Date.now() >= idleDeadline) {
      signOut();
      return;
    }
    const minutes = Math.ceil((idleDeadline - Date.now()) / 60000);
    sessionLabel.textContent = `Automatic sign-out in ${minutes} min idle`;
    idleTimer = window.setTimeout(expireIdleSession, Math.min(60000, idleDeadline - Date.now()));
  }

  async function refreshSession() {
    if (Date.now() >= idleDeadline) {
      signOut();
      return;
    }
    try {
      await api("moderator-session", {});
    } catch (error) {
      setFeedback(error.message || "Could not refresh the moderator session.", true);
    }
    refreshTimer = window.setTimeout(refreshSession, 5 * 60 * 1000);
  }

  ["pointerdown", "keydown", "touchstart", "scroll"].forEach((eventName) => {
    document.addEventListener(eventName, () => {
      updateIdleDeadline();
      window.clearTimeout(idleTimer);
      expireIdleSession();
    }, { passive: true });
  });

  window.addEventListener("pagehide", () => {
    window.clearTimeout(idleTimer);
    window.clearTimeout(refreshTimer);
  });

  updateIdleDeadline();
  expireIdleSession();
  refreshTimer = window.setTimeout(refreshSession, 5 * 60 * 1000);
  loadItems();
})();
