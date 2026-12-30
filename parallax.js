(function () {
  "use strict";

  const stage = document.querySelector("#home");
  const scrollCue = document.querySelector(".scroll-cue");
  if (!stage) {
    return;
  }

  function updateScrollCue() {
    if (!scrollCue) {
      return;
    }
    scrollCue.classList.toggle("is-scrolled", (window.scrollY || 0) > 40);
  }

  // The scene is deliberately static. Content scrolls over the fixed artwork;
  // no pointer or scroll handler changes the backdrop position.
  stage.style.setProperty("--px", "0");
  stage.style.setProperty("--py", "0");
  stage.style.setProperty("--scroll-y", "0px");
  updateScrollCue();
  window.addEventListener("scroll", updateScrollCue, { passive: true });
})();
