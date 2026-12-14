(function () {
  "use strict";

  const menu = document.querySelector("#site-menu");
  const openButton = document.querySelector("#menu-toggle");
  const closeButton = document.querySelector("#menu-close");
  const feedback = document.querySelector("#menu-feedback");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const transitionDuration = reducedMotion.matches ? 0 : 280;
  let closeTimer;

  const menuMessages = {
    faq: "The FAQ section is not set up yet. This menu item is ready to connect when its page is added.",
    guide: "The Guide-book is not set up yet. This menu item is ready to connect when its content is added.",
    contact: "The Contact section is not set up yet. A contact destination can be added here later.",
    moderator: "Moderator tools are not available here. This menu item can be connected when a secure moderator area is ready.",
  };

  function updateActiveNavigation(hash) {
    document.querySelectorAll('.nav-link[href^="#"], .drawer-link[href^="#"]').forEach(function (link) {
      const active = link.hash === hash;
      link.classList.toggle("nav-link-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function openMenu() {
    window.clearTimeout(closeTimer);
    if (menu.open) {
      return;
    }

    feedback.hidden = true;
    feedback.textContent = "";
    menu.showModal();
    openButton.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () {
      menu.dataset.open = "true";
      closeButton.focus();
    });
  }

  function finishClose(restoreFocus) {
    if (menu.open) {
      menu.close();
    }
    delete menu.dataset.open;
    openButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      openButton.focus();
    }
  }

  function closeMenu(restoreFocus) {
    if (!menu.open) {
      return;
    }

    menu.dataset.open = "false";
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      finishClose(restoreFocus);
    }, transitionDuration);
  }

  openButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", function () {
    closeMenu(true);
  });

  menu.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeMenu(true);
  });

  menu.addEventListener("click", function (event) {
    if (event.target === menu) {
      closeMenu(true);
    }
  });

  menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      const target = document.querySelector(link.hash);
      if (!target) {
        return;
      }

      event.preventDefault();
      const destination = link.hash;
      closeMenu(false);
      window.setTimeout(function () {
        window.history.replaceState(null, "", destination);
        updateActiveNavigation(destination);
        target.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
      }, transitionDuration);
    });
  });

  window.addEventListener("hashchange", function () {
    updateActiveNavigation(window.location.hash || "#home");
  });
  updateActiveNavigation(window.location.hash || "#home");

  menu.querySelectorAll("[data-menu-info]").forEach(function (button) {
    button.addEventListener("click", function () {
      feedback.textContent = menuMessages[button.dataset.menuInfo];
      feedback.hidden = false;
    });
  });
})();
