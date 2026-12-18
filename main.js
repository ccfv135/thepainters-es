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

  /* ---------- Menú móvil «carta de colores» ----------
     Se construye a partir de los enlaces reales de .site-nav (que sigue en el HTML para
     escritorio, buscadores y navegadores sin JS): un cambio de menú se hace en un solo sitio. */
  var MNAV_T = {
    es: { menu: "Menú", close: "Cerrar menú", kicker: "Carta de colores", call: "Llamar", note: "Presupuesto sin compromiso · Respuesta en 24 h laborables" },
    en: { menu: "Menu", close: "Close menu", kicker: "Colour chart", call: "Call", note: "No-obligation quote · Reply within 24 working hours" },
    fr: { menu: "Menu", close: "Fermer le menu", kicker: "Nuancier", call: "Appeler", note: "Devis sans engagement · Réponse sous 24 h ouvrées" },
    de: { menu: "Menü", close: "Menü schließen", kicker: "Farbkarte", call: "Anrufen", note: "Unverbindliches Angebot · Antwort innerhalb von 24 Std. (werktags)" },
    sv: { menu: "Meny", close: "Stäng menyn", kicker: "Färgkarta", call: "Ring", note: "Offert utan förpliktelser · Svar inom 24 timmar (vardagar)" },
    ru: { menu: "Меню", close: "Закрыть меню", kicker: "Палитра", call: "Позвонить", note: "Смета без обязательств · Ответ в течение 24 часов в рабочие дни" },
    uk: { menu: "Меню", close: "Закрити меню", kicker: "Палітра", call: "Зателефонувати", note: "Кошторис без зобов'язань · Відповідь протягом 24 годин у робочі дні" }
  };
  /* tono de la muestra + icono, por posición en el menú: servicios, zonas, proyectos, precios, simulador, presupuesto, blog */
  var MNAV_SW = [
    { c: "#EFE8D8", ink: "#3a3222", d: '<path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L11 15.8 8.2 13z"/><path d="M8.2 13c-2.3 0-4 1.6-4 3.8 0 1.4-.9 2.5-2.2 3 1.2.8 2.6 1.2 4 1.2 2.8 0 5-2.2 5-5z"/>' },
    { c: "#DCC6A0", ink: "#3a2c12", d: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>' },
    { c: "#C9764E", ink: "#fff8f2", d: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>' },
    { c: "#93A06E", ink: "#18200a", d: '<path d="M17.5 6.5a6.5 6.5 0 1 0 0 11"/><path d="M4 10.5h9M4 13.5h8"/>' },
    { c: "#5E93B3", ink: "#061a26", d: '<path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>' },
    { c: "#C9A765", ink: "#2a1e06", d: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>' },
    { c: "#3A4F80", ink: "#f2f5ff", d: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/>' }
  ];
  var IC_CALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
  function waIcon() { var s = document.querySelector('.floating-item-whatsapp svg'); return s ? s.outerHTML : ''; }
  var IC_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pageLang() { return (document.documentElement.lang || "es").slice(0, 2).toLowerCase(); }

  function initNav() {
    var toggle = $("[data-nav-toggle]");
    var nav = $("[data-nav]");
    if (!toggle || !nav) return;
    var t = MNAV_T[pageLang()] || MNAV_T.es;

    var links = $$("a", nav).filter(function (a) {
      return !a.closest(".lang-switch") && !a.classList.contains("btn") && !a.classList.contains("nav-phone");
    });
    var cta = nav.querySelector("a.btn");
    var phone = nav.querySelector("a.nav-phone") || $('a[href^="tel:"]');
    var wa = $('a[href^="https://wa.me/"]');
    var logo = $(".site-header .logo");
    var logoImg = logo && logo.querySelector("img");
    var here = location.pathname.replace(/index\.html$/, "");
    var langLinks = $$(".lang-menu a");
    var langNow = ($(".lang-switch summary") || {}).textContent || "";

    var html = '<div class="mnav-top">' +
      '<a class="mnav-logo" href="' + esc(langLinks.length ? (pageLang() === "es" ? "/" : "/" + pageLang() + "/") : "/") + '">' +
        (logoImg ? '<img src="' + esc(logoImg.getAttribute("src")) + '" alt="" width="55" height="32">' : "") + 'The<span>Painters</span></a>' +
      '<button type="button" class="mnav-close" data-mnav-close aria-label="' + esc(t.close) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
      '</div>' +
      '<p class="mnav-kicker">' + esc(t.kicker) + '</p>' +
      '<nav class="mnav-list" aria-label="' + esc(t.menu) + '">';
    links.forEach(function (a, i) {
      var sw = MNAV_SW[i % MNAV_SW.length];
      var href = a.getAttribute("href");
      html += '<a class="mnav-item" href="' + esc(href) + '" style="--i:' + i + ';--sw:' + sw.c + ';--sw-ink:' + sw.ink + '"' + (href === here ? ' aria-current="page"' : "") + '>' +
        '<span class="mnav-num">' + (i < 9 ? "0" : "") + (i + 1) + '</span>' +
        '<span class="mnav-label">' + esc(a.textContent.trim()) + '</span>' +
        '<span class="mnav-sw" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + sw.d + '</svg></span>' +
        '</a>';
    });
    html += '</nav>';
    if (langLinks.length) {
      html += '<div class="mnav-langs">';
      langLinks.forEach(function (a) {
        var path = a.getAttribute("href") || "/";
        // Las páginas en español no llevan prefijo (/, /servicios/, /blog/…): todo lo que no empiece por otro idioma es ES.
        var code = (path.match(/^\/(en|fr|de|sv|ru|uk)(\/|$)/) || [])[1] || "es";
        html += '<a href="' + esc(path) + '" data-mnav-lang="' + esc(code) + '" lang="' + esc(code) + '" aria-label="' + esc(a.textContent.trim()) + '"' +
          (code.toUpperCase() === langNow.trim().toUpperCase() ? ' aria-current="true"' : "") + '>' + esc(code.toUpperCase()) + '</a>';
      });
      html += '</div>';
    }
    html += '<div class="mnav-actions">';
    if (phone) html += '<a class="mnav-act" href="' + esc(phone.getAttribute("href")) + '">' + IC_CALL + '<span>' + esc(t.call) + '</span></a>';
    if (wa) html += '<a class="mnav-act mnav-act-wa" href="' + esc(wa.getAttribute("href")) + '" target="_blank" rel="noopener">' + waIcon() + '<span>WhatsApp</span></a>';
    if (cta) html += '<a class="mnav-act mnav-act-main" href="' + esc(cta.getAttribute("href")) + '"><span>' + esc(cta.textContent.trim()) + '</span>' + IC_ARROW + '</a>';
    html += '</div><p class="mnav-note">' + esc(t.note) + '</p>';

    var el = document.createElement("div");
    el.className = "mnav";
    el.id = "mnav";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", t.menu);
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    document.body.appendChild(el);
    toggle.setAttribute("aria-controls", "mnav");
    var closeBtn = el.querySelector("[data-mnav-close]");
    var root = document.documentElement;

    function isOpen() { return el.classList.contains("is-open"); }
    function open() {
      var r = toggle.getBoundingClientRect();
      el.style.setProperty("--mx", (r.left + r.width / 2) + "px");
      el.style.setProperty("--my", (r.top + r.height / 2) + "px");
      el.scrollTop = 0;
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
      root.classList.add("mnav-open");
      toggle.setAttribute("aria-expanded", "true");
      setTimeout(function () { try { closeBtn.focus({ preventScroll: true }); } catch (_) {} }, 60);
      track("menu_open", {});
    }
    function close(refocus) {
      if (!isOpen()) return;
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      root.classList.remove("mnav-open");
      toggle.setAttribute("aria-expanded", "false");
      if (refocus) { try { toggle.focus({ preventScroll: true }); } catch (_) {} }
    }
    toggle.addEventListener("click", function () { if (isOpen()) close(true); else open(); });
    closeBtn.addEventListener("click", function () { close(true); });
    el.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      var code = a.getAttribute("data-mnav-lang");
      if (code) document.cookie = "tp_lang=" + code + "; path=/; max-age=31536000; samesite=lax";
      close(false);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    var mq = matchMedia("(min-width: 1181px)");
    var onMq = function (e) { if (e.matches) close(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
    // al volver con el botón «atrás» (bfcache) el menú no debe quedarse abierto
    window.addEventListener("pageshow", function (e) { if (e.persisted) close(false); });
  }

  /* ---------- Cristal líquido: reflejo que sigue al puntero y brillo al tocar ---------- */
  /* En móvil, mientras se escribe en un formulario, el botón flotante y la barra inferior
     se apartan para no tapar los campos ni el teclado. */
  function initKeyboardRoom() {
    if (!window.matchMedia || !window.matchMedia("(pointer: coarse)").matches) return;
    var root = document.documentElement;
    var FIELD = "input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=button]):not([type=submit]), textarea, select";
    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches(FIELD)) return;
      if (el.closest && el.closest(".chat-window, .mnav")) return;
      root.classList.add("kb-open");
    });
    document.addEventListener("focusout", function () {
      setTimeout(function () {
        var a = document.activeElement;
        if (!a || !a.matches || !a.matches(FIELD)) root.classList.remove("kb-open");
      }, 120);
    });
  }

  function initGlass() {
    var CARDS = ".service-card, .testimonial-card, .project-card, .lg";
    function light(c, x, y) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--gx", Math.round(x - r.left) + "px");
      c.style.setProperty("--gy", Math.round(y - r.top) + "px");
    }

    if (fineHover) {
      document.addEventListener("pointermove", function (e) {
        var c = e.target.closest && e.target.closest(CARDS);
        if (c) light(c, e.clientX, e.clientY);
      }, { passive: true });
    } else {
      // Táctil: el reflejo sigue al dedo y la tarjeta se «enciende» mientras se toca
      var lit = null, offTimer = 0, pending = null, raf = 0;
      var on = function (c) {
        clearTimeout(offTimer);
        if (lit && lit !== c) lit.classList.remove("is-lit");
        lit = c; c.classList.add("is-lit");
      };
      var off = function () {
        var c = lit;
        if (!c) return;
        clearTimeout(offTimer);
        offTimer = setTimeout(function () { c.classList.remove("is-lit"); if (lit === c) lit = null; }, 700);
      };
      var track = function () {
        raf = 0;
        if (!pending) return;
        var el = document.elementFromPoint(pending.x, pending.y);
        var c = el && el.closest && el.closest(CARDS);
        if (c) { light(c, pending.x, pending.y); on(c); } else off();
      };
      var touch = function (e) {
        var t = e.touches && e.touches[0];
        if (!t) return;
        pending = { x: t.clientX, y: t.clientY };
        if (!raf) raf = requestAnimationFrame(track);
      };
      document.addEventListener("touchstart", touch, { passive: true });
      document.addEventListener("touchmove", touch, { passive: true });
      document.addEventListener("touchend", off, { passive: true });
      document.addEventListener("touchcancel", off, { passive: true });

      // Al desplazar, la luz recorre las tarjetas visibles (como un cristal que se mueve bajo un foco)
      if ("IntersectionObserver" in window) {
        var visible = [], sraf = 0;
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            var k = visible.indexOf(en.target);
            if (en.isIntersecting && k < 0) visible.push(en.target);
            else if (!en.isIntersecting && k >= 0) visible.splice(k, 1);
          });
          sweep();
        }, { rootMargin: "40px" });
        $$(CARDS).forEach(function (c) { io.observe(c); });
        var sweep = function () {
          sraf = 0;
          var vh = window.innerHeight || 1;
          for (var i = 0; i < visible.length; i++) {
            var c = visible[i];
            if (c === lit) continue;
            var r = c.getBoundingClientRect();
            var p = Math.max(0, Math.min(1, (r.top + r.height / 2) / vh));
            c.style.setProperty("--gx", Math.round(12 + 76 * p) + "%");
            c.style.setProperty("--gy", Math.round(112 - 124 * p) + "%");
          }
        };
        window.addEventListener("scroll", function () { if (!sraf) sraf = requestAnimationFrame(sweep); }, { passive: true });
      }
    }

    document.addEventListener("pointerdown", function (e) {
      var b = e.target.closest && e.target.closest(".btn, .dock-tile, .dock-act, .mnav-act, .est-option");
      if (!b) return;
      var r = b.getBoundingClientRect();
      var s = document.createElement("span");
      s.className = "lg-tap";
      s.style.setProperty("--rx", (e.clientX - r.left) + "px");
      s.style.setProperty("--ry", (e.clientY - r.top) + "px");
      b.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1200);
    }, { passive: true });
  }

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
      window.location.href = "mailto:info@thepainters.es?subject=" + subject + "&body=" + body;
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
    safe(initGlass, "initGlass");
    safe(initKeyboardRoom, "initKeyboardRoom");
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
