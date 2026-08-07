(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  /* ---------- Header scroll state ---------- */
  function initHeader() {
    var header = $("[data-header]");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile nav toggle ---------- */
  function initNav() {
    var toggle = $("[data-nav-toggle]");
    var nav = $("[data-nav]");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Smooth anchor scroll (native) ---------- */
  function initSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 84;
      var top = el.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({
        top: top,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-revealed");
        }
      });
    }, 6000);
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (!fineHover) return;
    $$("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.dataset.magneticStrength || "0.3");
      var inner = document.createElement("span");
      inner.className = "magnetic-inner";
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
      el.classList.add("has-magnetic");

      var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) - r.width / 2) * strength;
        ty = ((e.clientY - r.top) - r.height / 2) * strength;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      el.addEventListener("mouseout", function (e) {
        if (el.contains(e.relatedTarget)) return;
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        inner.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
        raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* ---------- Card tilt (subtle) ---------- */
  function initTilt() {
    if (!fineHover) return;
    $$(".has-tilt").forEach(function (card) {
      var rect;
      card.addEventListener("mousemove", function (e) {
        rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-py * 6) + "deg) rotateY(" + (px * 6) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseout", function (e) {
        if (card.contains(e.relatedTarget)) return;
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
      });
    });
  }

  /* ---------- Contact form ---------- */
  var CONTACT_API_URL = "https://thepainters-chat-api.vercel.app/api/contact";

  function track(type, payload) {
    try {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: type, payload: payload || {} }),
      }).catch(function () {});
    } catch (_) { /* la analítica nunca debe romper la interacción del usuario */ }
  }

  function mailtoFallback(form, payload) {
    try {
      var subject = encodeURIComponent("Solicitud de presupuesto — " + (payload.Nombre || ""));
      var bodyLines = [];
      Object.keys(payload).forEach(function (key) {
        bodyLines.push(key.replace(/_/g, " ") + ": " + payload[key]);
      });
      var body = encodeURIComponent(bodyLines.join("\n"));
      window.location.href = "mailto:ccfv135@gmail.com?subject=" + subject + "&body=" + body;
    } catch (_) { /* ignore, still show success state */ }
  }

  function initForm() {
    var form = $("[data-form]");
    if (!form) return;
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var payload = {};
      form.querySelectorAll("[name]").forEach(function (field) {
        payload[field.name] = field.value;
      });

      if (submitBtn) submitBtn.disabled = true;

      fetch(CONTACT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("bad response " + res.status);
          form.classList.add("is-sent");
          form.reset();
          track("form_submit", { method: "resend", ok: true });
        })
        .catch(function () {
          mailtoFallback(form, payload);
          form.classList.add("is-sent");
          track("form_submit", { method: "mailto_fallback", ok: false });
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* ---------- Clics de conversión (WhatsApp, teléfono, Cal.com) ---------- */
  function initConversionTracking() {
    document.addEventListener("click", function (e) {
      var waLink = e.target.closest('a[href^="https://wa.me/"]');
      if (waLink) { track("whatsapp_click", { href: waLink.href }); return; }

      var telLink = e.target.closest('a[href^="tel:"]');
      if (telLink) { track("phone_click", { href: telLink.href }); return; }

      var calLink = e.target.closest("[data-cal-link]");
      if (calLink) { track("calcom_click", {}); return; }
    });
  }

  /* ---------- Move the language switcher next to the hamburger on mobile ---------- */
  function initLangSwitchMobile() {
    var header = $(".header-inner");
    if (!header) return;
    var navToggle = $(".nav-toggle", header);
    var siteNav = $(".site-nav", header);
    if (!navToggle || !siteNav) return;
    var langSwitch = $(".lang-switch", siteNav);
    if (!langSwitch) return;
    var ctaBtn = siteNav.querySelector(".btn");

    var wrap = document.createElement("div");
    wrap.className = "header-mobile-actions";
    header.insertBefore(wrap, navToggle);

    var mq = matchMedia("(max-width: 1180px)");
    function apply(isMobile) {
      if (isMobile) {
        wrap.appendChild(langSwitch);
        wrap.appendChild(navToggle);
      } else {
        if (ctaBtn) siteNav.insertBefore(langSwitch, ctaBtn);
        else siteNav.appendChild(langSwitch);
        header.insertBefore(navToggle, siteNav);
      }
    }
    apply(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", function (e) { apply(e.matches); });
    else if (mq.addListener) mq.addListener(function (e) { apply(e.matches); });
  }

  /* ---------- Remember an explicit manual language choice ---------- */
  function initLangCookie() {
    var links = $$(".lang-menu a");
    if (!links.length) return;
    links.forEach(function (a) {
      a.addEventListener("click", function () {
        var path = a.getAttribute("href") || "/";
        var code = path === "/" ? "es" : (path.match(/^\/([a-z]{2})\//) || [])[1];
        if (!code) return;
        document.cookie = "tp_lang=" + code + "; path=/; max-age=31536000; samesite=lax";
      });
    });
  }

  /* ---------- Hero parallax (subtle, GSAP-gated) ---------- */
  function initHeroParallax() {
    var bg = $(".hero-ph");
    if (!bg) return;
    gsap.to(bg, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 }
    });
  }

  window.__initHeroParallax = function () { safe(initHeroParallax, "initHeroParallax"); };

  function boot() {
    safe(initHeader, "initHeader");
    safe(initNav, "initNav");
    safe(initSmoothAnchors, "initSmoothAnchors");
    safe(initReveals, "initReveals");
    safe(initMagnetic, "initMagnetic");
    safe(initTilt, "initTilt");
    safe(initForm, "initForm");
    safe(initConversionTracking, "initConversionTracking");
    safe(initLangCookie, "initLangCookie");
    safe(initLangSwitchMobile, "initLangSwitchMobile");

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
