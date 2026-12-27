(function () {
  "use strict";

  const stage = document.querySelector("#home");
  if (!stage) {
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) {
    return;
  }

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let scrollY = window.scrollY || 0;
  let frameId = null;

  function applyTransforms() {
    frameId = null;

    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;

    const clampedScroll = Math.min(scrollY, 1200);
    stage.style.setProperty("--px", pointerX.toFixed(3));
    stage.style.setProperty("--py", pointerY.toFixed(3));
    stage.style.setProperty("--scroll-y", clampedScroll.toFixed(1) + "px");

    if (Math.abs(targetX - pointerX) > 0.002 || Math.abs(targetY - pointerY) > 0.002) {
      frameId = window.requestAnimationFrame(applyTransforms);
    }
  }

  function scheduleUpdate() {
    if (frameId === null) {
      frameId = window.requestAnimationFrame(applyTransforms);
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      scrollY = window.scrollY || 0;
      scheduleUpdate();
    },
    { passive: true },
  );

  if (window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      function (event) {
        const halfW = window.innerWidth / 2 || 1;
        const halfH = window.innerHeight / 2 || 1;
        targetX = Math.max(-1, Math.min(1, (event.clientX - halfW) / halfW));
        targetY = Math.max(-1, Math.min(1, (event.clientY - halfH) / halfH));
        scheduleUpdate();
      },
      { passive: true },
    );

    document.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      scheduleUpdate();
    });
  }

  applyTransforms();
})();
