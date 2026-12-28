(function () {
  "use strict";

  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  const filterButtons = Array.from(document.querySelectorAll("[data-faq-filter]"));
  const previousButton = document.querySelector("#faq-previous");
  const nextButton = document.querySelector("#faq-next");
  const setStatus = document.querySelector("#faq-set-status");
  const faqList = document.querySelector("#faq-list");
  let activeFilter = "all";
  let pageGroups = [];
  let pageIndex = 0;

  function syncAccordion(item) {
    const summary = item.querySelector("summary");
    if (summary) summary.setAttribute("aria-expanded", String(item.open));
  }

  faqItems.forEach(function (item) {
    syncAccordion(item);
    item.addEventListener("toggle", function () {
      syncAccordion(item);
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  function filteredItems() {
    return faqItems.filter(function (item) {
      return activeFilter === "all" || item.dataset.faqCategory === activeFilter;
    });
  }

  function makeGroups(items) {
    const groups = [];
    for (let index = 0; index < items.length; index += 4) groups.push(items.slice(index, index + 4));
    return groups;
  }

  function sameGroup(first, second) {
    return first && second && first.map((item) => item.id).join(",") === second.map((item) => item.id).join(",");
  }

  function shuffledGroups(groups) {
    const result = groups.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function transitionPage(nextGroup) {
    faqList.classList.remove("faq-page-enter");
    faqList.classList.add("faq-page-exit");
    window.setTimeout(function () {
      faqItems.forEach(function (item) {
        item.hidden = !nextGroup.includes(item);
        item.open = false;
        syncAccordion(item);
      });
      faqList.classList.remove("faq-page-exit");
      faqList.classList.add("faq-page-enter");
      window.setTimeout(function () { faqList.classList.remove("faq-page-enter"); }, 260);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150);
  }

  function updatePager() {
    const total = pageGroups.length || 1;
    if (setStatus) setStatus.textContent = window.EchoraI18n.t("faq.setLabel", { current: pageIndex + 1, total });
    if (previousButton) previousButton.disabled = total < 2;
    if (nextButton) nextButton.disabled = total < 2;
  }

  function renderPage() {
    const group = pageGroups[pageIndex] || [];
    transitionPage(group);
    updatePager();
  }

  function resetPages() {
    pageGroups = makeGroups(filteredItems());
    pageIndex = 0;
    renderPage();
  }

  function movePage(direction) {
    if (pageGroups.length < 2) return;
    const current = pageGroups[pageIndex];
    let nextIndex = pageIndex + direction;
    if (nextIndex >= 0 && nextIndex < pageGroups.length) {
      pageIndex = nextIndex;
      renderPage();
      return;
    }
    pageGroups = shuffledGroups(pageGroups);
    if (sameGroup(pageGroups[0], current)) pageGroups.push(pageGroups.shift());
    pageIndex = direction > 0 ? 0 : pageGroups.length - 1;
    renderPage();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.faqFilter;
      filterButtons.forEach(function (other) {
        other.setAttribute("aria-selected", String(other === button));
      });
      resetPages();
    });
  });
  if (previousButton) previousButton.addEventListener("click", function () { movePage(-1); });
  if (nextButton) nextButton.addEventListener("click", function () { movePage(1); });

  resetPages();

  const initialItem = document.getElementById(window.location.hash.slice(1));
  if (initialItem && initialItem.matches(".faq-item")) {
    activeFilter = initialItem.dataset.faqCategory;
    filterButtons.forEach(function (button) {
      button.setAttribute("aria-selected", String(button.dataset.faqFilter === activeFilter));
    });
    pageGroups = makeGroups(filteredItems());
    pageIndex = Math.max(0, pageGroups.findIndex(function (group) { return group.includes(initialItem); }));
    renderPage();
    initialItem.open = true;
    window.requestAnimationFrame(function () { initialItem.scrollIntoView({ behavior: "smooth", block: "center" }); });
  }

  document.addEventListener("echora:languagechange", function () {
    document.querySelectorAll("meta[data-i18n-content]").forEach(function (meta) {
      meta.setAttribute("content", window.EchoraI18n.t(meta.dataset.i18nContent));
    });
    updatePager();
  });
})();
