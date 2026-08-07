(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function initFloatingMenu() {
    var root = $("[data-floating-menu]");
    var toggle = $("[data-floating-menu-toggle]");
    if (!root || !toggle) return;

    function setOpen(open) {
      root.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function () {
      setOpen(!root.classList.contains("is-open"));
    });

    document.addEventListener("click", function (e) {
      if (root.classList.contains("is-open") && !root.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  function boot() {
    safe(initFloatingMenu, "initFloatingMenu");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
