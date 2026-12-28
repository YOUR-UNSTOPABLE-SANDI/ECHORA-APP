(function () {
  "use strict";

  const menu = document.querySelector("#site-menu");
  const openButton = document.querySelector("#menu-toggle");
  const closeButton = document.querySelector("#menu-close");
  const feedback = document.querySelector("#menu-feedback");
  const heroComposeButton = document.querySelector("#hero-compose-button");
  const heroActionDropdown = document.querySelector("#hero-action-dropdown");
  const heroActionToggle = document.querySelector("#hero-action-toggle");
  const heroActionMenu = document.querySelector("#hero-action-menu");
  const heroActionMenuItems = Array.from(heroActionMenu.querySelectorAll("[data-hero-action-target]"));
  const demo = document.querySelector("#demo-dialog");
  const demoOpenButton = document.querySelector("#demo-open");
  const demoCloseButton = document.querySelector("#demo-close");
  const actionNavigations = Array.from(document.querySelectorAll(".action-navigation"));
  const actionTargets = Array.from(actionNavigations[0].querySelectorAll("[data-action-target]")).map(function (button) {
    return button.dataset.actionTarget;
  });
  const actionButtons = actionNavigations.reduce(function (buttons, navigation) {
    return buttons.concat(Array.from(navigation.querySelectorAll("[data-action-target]")));
  }, []);
  const actionPanels = actionTargets.map(function (targetId) {
    return document.getElementById(targetId);
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const transitionDuration = reducedMotion.matches ? 0 : 280;
  let closeTimer;
  let heroActionMenuCloseTimer;

  const menuMessages = {
    faq: "drawer.info.faq",
    guide: "drawer.info.guide",
    contact: "drawer.info.contact",
    moderator: "drawer.info.moderator",
  };

  function updateActiveNavigation(hash) {
    document.querySelectorAll('.drawer-link[href^="#"]').forEach(function (link) {
      const active = link.hash === hash;
      link.classList.toggle("drawer-link-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function showAction(targetId, shouldScroll) {
    const selectedIndex = actionTargets.indexOf(targetId);
    if (selectedIndex < 0) {
      return false;
    }

    actionPanels.forEach(function (panel, index) {
      panel.hidden = index !== selectedIndex;
    });
    actionButtons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        String(actionTargets.indexOf(button.dataset.actionTarget) === selectedIndex),
      );
    });
    actionNavigations.forEach(function (navigation) {
      navigation.dataset.activeIndex = String(selectedIndex);
      navigation.style.setProperty("--indicator-position", `${selectedIndex * 100}%`);
    });
    window.history.replaceState(null, "", `#${targetId}`);
    updateActiveNavigation(`#${targetId}`);

    if (shouldScroll !== false) {
      window.requestAnimationFrame(function () {
        const panel = actionPanels[selectedIndex];
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "center",
        });
      });
    }
    return true;
  }

  function previewAction(navigation, index) {
    const buttons = Array.from(navigation.querySelectorAll("[data-action-target]"));
    if (index >= 0) {
      navigation.dataset.hoverIndex = String(index);
      buttons.forEach(function (button, buttonIndex) {
        if (buttonIndex === index) {
          button.dataset.preview = "true";
        } else {
          delete button.dataset.preview;
        }
      });
      navigation.style.setProperty("--indicator-position", `${index * 100}%`);
      return;
    }

    delete navigation.dataset.hoverIndex;
    buttons.forEach(function (button) {
      delete button.dataset.preview;
    });
    const activeIndex = Number(navigation.dataset.activeIndex);
    if (activeIndex >= 0) {
      navigation.style.setProperty("--indicator-position", `${activeIndex * 100}%`);
    } else {
      navigation.style.removeProperty("--indicator-position");
    }
  }

  function clearAction(shouldScroll) {
    actionPanels.forEach(function (panel) {
      panel.hidden = true;
    });
    actionButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", "false");
    });
    actionNavigations.forEach(function (navigation) {
      navigation.dataset.activeIndex = "-1";
      navigation.style.removeProperty("--indicator-position");
      delete navigation.dataset.hoverIndex;
      navigation.querySelectorAll("[data-preview]").forEach(function (button) {
        delete button.dataset.preview;
      });
    });
    window.history.replaceState(null, "", "#home");
    updateActiveNavigation("#home");

    if (shouldScroll !== false) {
      document.querySelector("#home").scrollIntoView({
        behavior: reducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }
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

  function openHeroActionMenu(focusIndex) {
    window.clearTimeout(heroActionMenuCloseTimer);
    heroActionMenu.hidden = false;
    heroActionMenu.removeAttribute("inert");
    heroActionToggle.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(function () {
      if (heroActionMenu.hidden || heroActionToggle.getAttribute("aria-expanded") !== "true") {
        return;
      }
      heroActionMenu.dataset.open = "true";
      const item = heroActionMenuItems[focusIndex] || heroActionMenuItems[0];
      item.focus();
    });
  }

  function closeHeroActionMenu(restoreFocus) {
    if (heroActionMenu.hidden || heroActionToggle.getAttribute("aria-expanded") !== "true") {
      return;
    }

    heroActionToggle.setAttribute("aria-expanded", "false");
    heroActionMenu.dataset.open = "false";
    heroActionMenu.setAttribute("inert", "");
    if (restoreFocus) {
      heroActionToggle.focus();
    }
    window.clearTimeout(heroActionMenuCloseTimer);
    heroActionMenuCloseTimer = window.setTimeout(function () {
      heroActionMenu.hidden = true;
      delete heroActionMenu.dataset.open;
    }, reducedMotion.matches ? 0 : 180);
  }

  openButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", function () {
    closeMenu(true);
  });
  heroComposeButton.addEventListener("click", function () {
    closeHeroActionMenu(false);
    showAction(heroComposeButton.dataset.actionTarget, true);
  });
  heroActionToggle.addEventListener("click", function () {
    if (heroActionToggle.getAttribute("aria-expanded") === "true") {
      closeHeroActionMenu(true);
    } else {
      openHeroActionMenu(0);
    }
  });
  heroActionToggle.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openHeroActionMenu(event.key === "ArrowUp" ? heroActionMenuItems.length - 1 : 0);
    }
  });
  heroActionMenuItems.forEach(function (item) {
    item.addEventListener("click", function () {
      closeHeroActionMenu(false);
      showAction(item.dataset.heroActionTarget, true);
    });
  });
  heroActionMenu.addEventListener("keydown", function (event) {
    const currentIndex = heroActionMenuItems.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      closeHeroActionMenu(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (currentIndex + direction + heroActionMenuItems.length) % heroActionMenuItems.length;
      heroActionMenuItems[nextIndex].focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      heroActionMenuItems[event.key === "Home" ? 0 : heroActionMenuItems.length - 1].focus();
    } else if (event.key === "Tab") {
      event.preventDefault();
      closeHeroActionMenu(false);
      (event.shiftKey ? heroComposeButton : demoOpenButton).focus();
    }
  });
  heroActionDropdown.addEventListener("focusout", function (event) {
    if (!heroActionDropdown.contains(event.relatedTarget)) {
      closeHeroActionMenu(false);
    }
  });
  heroActionDropdown.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && heroActionToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      closeHeroActionMenu(true);
    }
  });
  document.addEventListener("pointerdown", function (event) {
    if (!heroActionDropdown.contains(event.target)) {
      closeHeroActionMenu(false);
    }
  });
  demoOpenButton.addEventListener("click", function () {
    demo.showModal();
  });
  demoCloseButton.addEventListener("click", function () {
    demo.close();
    demoOpenButton.focus();
  });
  demo.addEventListener("click", function (event) {
    if (event.target === demo) {
      demo.close();
      demoOpenButton.focus();
    }
  });

  actionNavigations.forEach(function (navigation) {
    const buttons = Array.from(navigation.querySelectorAll("[data-action-target]"));
    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () {
        showAction(button.dataset.actionTarget, true);
      });
      button.addEventListener("pointerenter", function (event) {
        if (event.pointerType !== "touch") {
          previewAction(navigation, index);
        }
      });
      button.addEventListener("focus", function () {
        previewAction(navigation, index);
      });
    });
    navigation.addEventListener("pointerleave", function () {
      previewAction(navigation, -1);
    });
    navigation.addEventListener("focusout", function (event) {
      if (!navigation.contains(event.relatedTarget)) {
        previewAction(navigation, -1);
      }
    });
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
        if (destination === "#home") {
          clearAction(true);
          return;
        }
        showAction(target.id, true);
      }, transitionDuration);
    });
  });

  menu.querySelectorAll('a[href$=".html"], a[href^="index.html#"]').forEach(function (link) {
    link.addEventListener("click", function () {
      closeMenu(false);
    });
  });

  window.addEventListener("hashchange", function () {
    const targetId = window.location.hash.slice(1);
    if (targetId === "home" || !targetId) {
      clearAction(false);
    } else if (!showAction(targetId, false)) {
      updateActiveNavigation(window.location.hash);
    }
  });
  const initialTarget = window.location.hash.slice(1);
  if (initialTarget && initialTarget !== "home") {
    showAction(initialTarget, false);
  } else {
    updateActiveNavigation("#home");
  }

  menu.querySelectorAll("[data-menu-info]").forEach(function (button) {
    button.addEventListener("click", function () {
      const infoType = button.dataset.menuInfo;
      if (infoType === "faq" || infoType === "guide") {
        closeMenu(false);
        window.setTimeout(function () {
          const guideSection = document.querySelector("#guide");
          if (guideSection) {
            guideSection.scrollIntoView({
              behavior: reducedMotion.matches ? "auto" : "smooth",
              block: "start",
            });
          }
        }, transitionDuration);
        return;
      }
      if ((infoType === "contact" || infoType === "moderator") && window.EchoraLegal) {
        closeMenu(false);
        window.setTimeout(function () {
          window.EchoraLegal.openPolicy(infoType === "moderator" ? "safety" : "terms");
        }, transitionDuration);
        return;
      }
      const messageKey = menuMessages[infoType];
      feedback.dataset.i18n = messageKey;
      feedback.textContent = window.EchoraI18n.t(messageKey);
      feedback.hidden = false;
    });
  });

  window.EchoraNav = {
    showAction: showAction,
    clearAction: clearAction,
  };
})();
