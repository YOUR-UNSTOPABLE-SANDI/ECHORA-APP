(function () {
  "use strict";
  const menu = document.querySelector("#site-menu");
  const open = document.querySelector("#menu-toggle");
  const close = document.querySelector("#menu-close");
  open.addEventListener("click", function () { menu.showModal(); open.setAttribute("aria-expanded", "true"); close.focus(); });
  function closeMenu(restore) { if (menu.open) menu.close(); open.setAttribute("aria-expanded", "false"); if (restore) open.focus(); }
  close.addEventListener("click", function () { closeMenu(true); });
  menu.addEventListener("cancel", function (event) { event.preventDefault(); closeMenu(true); });
  menu.addEventListener("click", function (event) { if (event.target === menu) closeMenu(true); });
  const questions = Array.from(document.querySelectorAll(".faq-item"));
  questions.forEach(function (item) { item.addEventListener("toggle", function () { if (!item.open) return; questions.forEach(function (other) { if (other !== item) other.open = false; }); }); });
})();
