(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function initBeforeAfter() {
    var sliders = document.querySelectorAll("[data-ba-slider]");
    sliders.forEach(function (slider) {
      var range = slider.querySelector("[data-ba-range]");
      var beforeWrap = slider.querySelector("[data-ba-before-wrap]");
      var handle = slider.querySelector("[data-ba-handle]");
      if (!range || !beforeWrap || !handle) return;

      function update(value) {
        beforeWrap.style.clipPath = "inset(0 " + (100 - value) + "% 0 0)";
        handle.style.left = value + "%";
      }

      range.addEventListener("input", function () {
        update(Number(range.value));
      });
      update(Number(range.value));
    });
  }

  function boot() {
    safe(initBeforeAfter, "initBeforeAfter");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
