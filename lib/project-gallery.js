(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function initProjectGallery() {
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]"));
    var lightbox = document.querySelector("[data-lightbox]");
    if (!cards.length || !lightbox) return;

    var stage = lightbox.querySelector(".lightbox-stage");
    var stageImg = lightbox.querySelector("[data-lightbox-image]");
    var titleEl = lightbox.querySelector("[data-lightbox-title]");
    var descEl = lightbox.querySelector("[data-lightbox-desc]");
    var counterEl = lightbox.querySelector("[data-lightbox-counter]");
    var closeEls = Array.prototype.slice.call(lightbox.querySelectorAll("[data-lightbox-close]"));
    var closeBtn = lightbox.querySelector(".lightbox-close");
    var prevBtn = lightbox.querySelector("[data-lightbox-prev]");
    var nextBtn = lightbox.querySelector("[data-lightbox-next]");
    var focusables = Array.prototype.slice.call(lightbox.querySelectorAll("button"));

    var photos = [];
    var index = 0;
    var lastFocused = null;

    function show() {
      var p = photos[index];
      if (!p) return;
      stageImg.src = p.src;
      stageImg.alt = p.alt;
      counterEl.textContent = (index + 1) + " / " + photos.length;
    }

    function next() { index = (index + 1) % photos.length; show(); }
    function prev() { index = (index - 1 + photos.length) % photos.length; show(); }

    function onKeydown(e) {
      if (e.key === "Escape") { close(); return; }
      if (e.key === "ArrowRight") { next(); return; }
      if (e.key === "ArrowLeft") { prev(); return; }
      if (e.key === "Tab" && focusables.length) {
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    function open(card) {
      var slug = card.dataset.projectCard;
      var tpl = document.querySelector('template[data-project-photos="' + slug + '"]');
      if (!tpl) return;
      photos = Array.prototype.slice.call(tpl.content.querySelectorAll("img")).map(function (img) {
        return { src: img.getAttribute("src"), alt: img.getAttribute("alt") };
      });
      if (!photos.length) return;

      index = 0;
      titleEl.textContent = card.dataset.projectTitle || "";
      descEl.textContent = card.dataset.projectDesc || "";
      lastFocused = document.activeElement;

      show();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.documentElement.classList.add("lightbox-lock");
      document.addEventListener("keydown", onKeydown);
      requestAnimationFrame(function () {
        if (closeBtn) closeBtn.focus();
      });
    }

    function close() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("lightbox-lock");
      document.removeEventListener("keydown", onKeydown);
      stageImg.src = "";
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () { open(card); });
    });
    closeEls.forEach(function (el) { el.addEventListener("click", close); });
    if (prevBtn) prevBtn.addEventListener("click", prev);
    if (nextBtn) nextBtn.addEventListener("click", next);

    if (stage) {
      var touchStartX = null;
      stage.addEventListener("touchstart", function (e) {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (touchStartX === null) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) { dx > 0 ? prev() : next(); }
        touchStartX = null;
      }, { passive: true });
    }
  }

  function boot() { safe(initProjectGallery, "initProjectGallery"); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
