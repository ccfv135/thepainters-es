(function () {
  "use strict";

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  function loadStyle(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  }

  function whenNear(selector, callback) {
    var el = document.querySelector(selector);
    if (!el) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          io.disconnect();
          callback();
        }
      });
    }, { rootMargin: "600px 0px" });
    io.observe(el);
  }

  // Hero background parallax (GSAP + ScrollTrigger): a visual flourish, not
  // needed for first paint or interactivity, so it loads on idle instead of
  // blocking the initial JS bundle.
  function loadHeroParallax() {
    Promise.all([
      loadScript("/lib/gsap.min.js"),
      loadScript("/lib/ScrollTrigger.min.js"),
    ]).then(function () {
      try {
        gsap.registerPlugin(ScrollTrigger);
        if (window.__initHeroParallax) window.__initHeroParallax();
      } catch (_) { /* parallax is decorative, safe to skip */ }
    }).catch(function () {});
  }
  if ("requestIdleCallback" in window) {
    requestIdleCallback(loadHeroParallax, { timeout: 3000 });
  } else {
    setTimeout(loadHeroParallax, 1500);
  }

  // Color simulator: only loaded once the section scrolls near view.
  whenNear("[data-color-sim]", function () {
    loadScript("/lib/color-simulator.js?v=20260804a");
  });

  // Price estimator: same pattern.
  whenNear("[data-estimator]", function () {
    loadScript("/lib/estimator.js?v=20260804a");
  });

  // Contact map (Leaflet, ~147KB): by far the heaviest dependency on the page,
  // and only used inside the optional map picker in the contact form.
  whenNear("[data-contact-map]", function () {
    loadStyle("/lib/leaflet.css");
    loadScript("/lib/leaflet.js").then(function () {
      return loadScript("/lib/contact-map.js?v=20260720b");
    });
  });
})();
