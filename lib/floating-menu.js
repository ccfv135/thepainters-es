/* Botón flotante «orbe» + panel de cristal.
   Reutiliza el marcado que ya hay en cada página (enlaces de WhatsApp y teléfono, chat) y los enlaces
   del menú para llegar al presupuestador y al simulador en el idioma de la página. */
(function () {
  "use strict";

  var SELF_V = (function () {
    var s = document.currentScript && document.currentScript.getAttribute("src");
    var m = s && s.match(/\?v=([\w.-]+)/);
    return m ? m[1] : "";
  })();

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

  var T = {
    es: { title: "¿Hablamos?", status: "Respuesta en 24 h", wa: "Escríbenos ahora", call: "Llamar", chat: ["Asistente", "Dudas al momento"], est: ["Presupuesto con fotos", "Orientativo en 1 minuto"], sim: ["Simulador", "El color en tu pared"], ai: "IA", nudge: "<b>Presupuesto</b> en 1 min" },
    en: { title: "Let's talk", status: "Reply within 24 h", wa: "Message us now", call: "Call", chat: ["Assistant", "Instant answers"], est: ["Photo estimate", "Guide price in 1 minute"], sim: ["Simulator", "Colour on your wall"], ai: "AI", nudge: "<b>Estimate</b> in 1 min" },
    fr: { title: "On en parle ?", status: "Réponse sous 24 h", wa: "Écrivez-nous", call: "Appeler", chat: ["Assistant", "Réponse immédiate"], est: ["Devis avec photos", "Estimation en 1 minute"], sim: ["Simulateur", "Couleur sur votre mur"], ai: "IA", nudge: "<b>Devis</b> en 1 min" },
    de: { title: "Sprechen wir?", status: "Antwort in 24 Std.", wa: "Jetzt schreiben", call: "Anrufen", chat: ["Assistent", "Sofort Antworten"], est: ["Angebot per Foto", "Richtpreis in 1 Minute"], sim: ["Farbsimulator", "Farbe an Ihrer Wand"], ai: "KI", nudge: "<b>Richtpreis</b> in 1 Min." },
    sv: { title: "Ska vi prata?", status: "Svar inom 24 h", wa: "Skriv till oss", call: "Ring", chat: ["Assistent", "Svar direkt"], est: ["Offert med foton", "Prisuppskattning på 1 minut"], sim: ["Färgsimulator", "Färg på din vägg"], ai: "AI", nudge: "<b>Prisuppskattning</b> på 1 min" },
    ru: { title: "Обсудим?", status: "Ответ за 24 ч", wa: "Напишите нам", call: "Позвонить", chat: ["Ассистент", "Ответы сразу"], est: ["Смета по фото", "Ориентир за 1 минуту"], sim: ["Симулятор", "Цвет на вашей стене"], ai: "ИИ", nudge: "<b>Смета</b> за 1 мин" },
    uk: { title: "Поговоримо?", status: "Відповідь за 24 год", wa: "Напишіть нам", call: "Зателефонувати", chat: ["Асистент", "Відповіді одразу"], est: ["Кошторис за фото", "Орієнтир за 1 хвилину"], sim: ["Симулятор", "Колір на вашій стіні"], ai: "ШІ", nudge: "<b>Кошторис</b> за 1 хв" }
  };

  var SVG = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var BRUSH = '<svg class="tp-brush" viewBox="0 0 40 60" aria-hidden="true">' +
    '<path fill="#B4722E" fill-rule="evenodd" d="M5 28V27.2C5 25.8 6 25 7.6 24.6C12.8 23.3 15.6 21 15 16.2C14.4 11.6 13.2 7.2 15.2 3.2C16.3 1.5 18 .5 20 .5C22 .5 23.7 1.5 24.8 3.2C26.8 7.2 25.6 11.6 25 16.2C24.4 21 27.2 23.3 32.4 24.6C34 25 35 25.8 35 27.2V28ZM21.9 7.2a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 0 1 3.8 0Z"/>' +
    '<path fill="#F3E7D0" stroke="#E2D3B4" stroke-width=".4" d="M5 29.5h30v3.6H5zM5 34.6h30v3.6H5z"/>' +
    '<path fill="#EB6A1E" d="M25 39.2H35V52C35 57 32 59.7 27 59.7H19.5C23 58 25 54 25 49.5Z"/>' +
    '<path fill="#2FA23A" d="M15 39.2H25V50C25 55 21.5 58.8 15.5 59.6C12.5 60 10 59.6 10 59.6C13.5 57.5 15 53.5 15 49Z"/>' +
    '<path fill="#0F5F8C" d="M5 39.2H15V50C15 55 12 58.5 6.5 59.5C3 60 .5 59.5 .5 59.5C4 57 5 52 5 47Z"/>' +
    '</svg>';
  var IC = {
    call: SVG('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'),
    chat: SVG('<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.4-4.6A7.5 7.5 0 1 1 20 11.5z"/><path d="M12.5 8l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor" stroke="none"/>'),
    cam: SVG('<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'),
    drop: SVG('<path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>')
  };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function track(type, payload) {
    try {
      fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, payload: payload || {} }) }).catch(function () {});
    } catch (_) { /* la analítica nunca debe romper la interacción */ }
  }

  function initFloatingMenu() {
    var root = $("[data-floating-menu]");
    var toggle = $("[data-floating-menu-toggle]");
    if (!root || !toggle) return;

    var lang = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    var t = T[lang] || T.es;

    var wa = $(".floating-item-whatsapp", root) || $('a[href^="https://wa.me/"]');
    var tel = $(".floating-item-call", root) || $('a[href^="tel:"]');
    var waSvg = wa && wa.querySelector("svg") ? wa.querySelector("svg").outerHTML : IC.chat;
    var navLinks = $$(".site-nav a").filter(function (a) {
      return !a.closest(".lang-switch") && !a.classList.contains("btn") && !a.classList.contains("nav-phone");
    });
    // orden fijo del menú en los 7 idiomas: servicios, zonas, proyectos, precios, simulador, presupuesto online, (blog)
    var simHref = navLinks[4] && navLinks[4].getAttribute("href");
    var estHref = navLinks[5] && navLinks[5].getAttribute("href");
    var hasChat = !!$("[data-chat-widget]", root);
    var telText = "";
    var navPhone = $(".site-nav a.nav-phone");
    if (navPhone) telText = navPhone.textContent.trim();

    var tiles = [];
    if (estHref) tiles.push('<a class="dock-tile dock-tile-wide dock-tile-main" data-dock="estimate" href="' + esc(estHref) + '"><span class="dock-ic">' + IC.cam + '</span><span><b>' + esc(t.est[0]) + '</b><small>' + esc(t.est[1]) + '</small></span><span class="dock-tag">' + esc(t.ai) + '</span></a>');
    var pair = [];
    if (hasChat) pair.push('<button type="button" class="dock-tile" data-dock="chat"><span class="dock-ic">' + IC.chat + '</span><b>' + esc(t.chat[0]) + '</b><small>' + esc(t.chat[1]) + '</small></button>');
    if (simHref) pair.push('<a class="dock-tile" data-dock="simulator" href="' + esc(simHref) + '"><span class="dock-ic">' + IC.drop + '</span><b>' + esc(t.sim[0]) + '</b><small>' + esc(t.sim[1]) + '</small></a>');
    // simetría: si solo hay una baldosa pequeña, ocupa todo el ancho
    if (pair.length === 1) pair[0] = pair[0].replace('class="dock-tile"', 'class="dock-tile dock-tile-wide"').replace('</span><b>', '</span><span><b>').replace('</small>', '</small></span>');
    tiles = tiles.concat(pair);
    // Llamar y WhatsApp abajo, al alcance del pulgar
    var acts = "";
    if (tel) acts += '<a class="dock-act" data-dock="call" href="' + esc(tel.getAttribute("href")) + '"' + (telText ? ' aria-label="' + esc(t.call + " " + telText) + '"' : "") + '>' + IC.call + '<span>' + esc(t.call) + '</span></a>';
    if (wa) acts += '<a class="dock-act dock-act-wa" data-dock="whatsapp" href="' + esc(wa.getAttribute("href")) + '" target="_blank" rel="noopener">' + waSvg + '<span>WhatsApp</span></a>';

    var panel = document.createElement("div");
    panel.className = "dock-panel";
    panel.id = "dock-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", t.title);
    panel.innerHTML = '<div class="dock-head"><strong>' + esc(t.title) + '</strong><span>' + esc(t.status) + '</span></div><div class="dock-grid">' +
      tiles.map(function (h, i) { return h.replace('class="dock-tile', 'style="--i:' + i + '" class="dock-tile'); }).join("") + "</div>" + (acts ? '<div class="dock-actions">' + acts + "</div>" : "");
    root.insertBefore(panel, toggle);
    toggle.setAttribute("aria-controls", "dock-panel");

    // la brocha del logotipo (el anillo de colores es CSS)
    var plus = $(".icon-plus", toggle);
    if (plus && plus.parentNode) plus.parentNode.removeChild(plus);
    var deco = document.createElement("span");
    deco.className = "fab-brush";
    deco.innerHTML = BRUSH;
    toggle.insertBefore(deco, toggle.firstChild);

    var opened = false;
    function setOpen(open) {
      root.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !opened) { opened = true; track("dock_open", {}); }
      if (open) hideNudge();
    }
    function chatApi() { return window.__tpChat; }
    function openChat() {
      setOpen(false);
      if (chatApi()) { chatApi().open(); return; }
      // páginas sin el script del chat (legales, 404): se carga al pedirlo
      var s = document.createElement("script");
      s.src = "/lib/chat-widget.js" + (SELF_V ? "?v=" + SELF_V : "");
      s.onload = function () { if (chatApi()) chatApi().open(); };
      document.head.appendChild(s);
    }

    toggle.addEventListener("click", function () {
      if (chatApi() && chatApi().isOpen()) { chatApi().close(); return; }
      setOpen(!root.classList.contains("is-open"));
    });
    panel.addEventListener("click", function (e) {
      var tile = e.target.closest("[data-dock]");
      if (!tile) return;
      var k = tile.getAttribute("data-dock");
      track("dock_click", { k: k });
      if (k === "chat") openChat(); else setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (root.classList.contains("is-open") && !root.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (chatApi() && chatApi().isOpen()) chatApi().close();
    });

    /* Aviso discreto, una vez por sesión: enseña que hay presupuesto al momento */
    var nudge = null, nudgeTimer = null;
    function hideNudge() {
      clearTimeout(nudgeTimer);
      if (nudge) { nudge.classList.remove("is-in"); var n = nudge; nudge = null; setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 600); }
    }
    var seen = false;
    try { seen = sessionStorage.getItem("tp_nudge") === "1"; } catch (_) { seen = true; }
    if (!seen && estHref && location.pathname !== estHref) {
      nudgeTimer = setTimeout(function () {
        if (root.classList.contains("is-open") || root.classList.contains("chat-open") || document.documentElement.classList.contains("mnav-open")) return;
        try { sessionStorage.setItem("tp_nudge", "1"); } catch (_) {}
        nudge = document.createElement("button");
        nudge.type = "button";
        nudge.className = "dock-nudge";
        nudge.innerHTML = t.nudge;
        nudge.addEventListener("click", function () { setOpen(true); });
        root.appendChild(nudge);
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (nudge) nudge.classList.add("is-in"); }); });
        nudgeTimer = setTimeout(hideNudge, 9000);
      }, 7000);
    }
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
