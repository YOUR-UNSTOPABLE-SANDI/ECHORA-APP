(function () {
  "use strict";

  const toggle = document.querySelector("#theme-toggle");
  if (!toggle) {
    return;
  }

  const storageKey = "echora.theme";
  const savedTheme = localStorage.getItem(storageKey);
  const initialTheme = savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : "light";

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const darkMode = theme === "dark";
    toggle.setAttribute("aria-pressed", String(darkMode));
    toggle.setAttribute(
      "aria-label",
      window.EchoraI18n.t(darkMode ? "theme.toLight" : "theme.toDark"),
    );
  }

  applyTheme(initialTheme);

  toggle.addEventListener("click", function () {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(storageKey, nextTheme);
    applyTheme(nextTheme);
  });
})();
