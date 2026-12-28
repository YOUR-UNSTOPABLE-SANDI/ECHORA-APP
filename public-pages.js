(function () {
  "use strict";

  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  const filterButtons = Array.from(document.querySelectorAll("[data-faq-filter]"));

  function syncAccordion(item) {
    const summary = item.querySelector("summary");
    if (summary) {
      summary.setAttribute("aria-expanded", String(item.open));
    }
  }

  faqItems.forEach(function (item) {
    syncAccordion(item);
    item.addEventListener("toggle", function () {
      syncAccordion(item);
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      }
    });
  });

  function applyFilter(filter) {
    faqItems.forEach(function (item) {
      item.hidden = filter !== "all" && item.dataset.faqCategory !== filter;
    });
    filterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.faqFilter === filter));
    });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.dataset.faqFilter);
    });
  });

  const initialHash = window.location.hash.slice(1);
  const initialItem = document.getElementById(initialHash);
  if (initialItem && initialItem.matches(".faq-item")) {
    initialItem.open = true;
    window.requestAnimationFrame(function () {
      initialItem.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  document.addEventListener("echora:languagechange", function () {
    document.querySelectorAll("meta[data-i18n-content]").forEach(function (meta) {
      meta.setAttribute("content", window.EchoraI18n.t(meta.dataset.i18nContent));
    });
  });
})();
