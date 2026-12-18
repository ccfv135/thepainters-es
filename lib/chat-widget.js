/* Asistente de ThePainters. La conversación la atiende /api/chat (Vercel + Groq); aquí solo va la interfaz:
   respuestas rápidas, formato básico, accesos a WhatsApp y al presupuestador, y la conversación se
   conserva al cambiar de página (sessionStorage, se borra al cerrar la pestaña). */
(function () {
  "use strict";

  if (window.__tpChat) return;

  // Primero el asistente del propio dominio (Cloudflare); si falla, el endpoint anterior (Vercel).
  var CHAT_API_URLS = ["/api/chat", "https://thepainters-chat-api.vercel.app/api/chat"];
  var STORE_KEY = "tp_chat_v1";
  var MAX_SENT = 14;

  var T = {
    es: { status: "Asistente con IA · responde al momento", chips: ["Quiero un presupuesto", "¿Cuánto cuesta pintar un piso?", "Pintar una fachada", "Tengo humedades"], est: "Presupuesto con fotos", call: "Llamar", error: "No hemos podido conectar con el asistente. Escríbenos por WhatsApp o llama al 623 043 921." },
    en: { status: "AI assistant · replies instantly", chips: ["I'd like a quote", "How much to paint a flat?", "Painting a façade", "I have damp problems"], est: "Photo estimate", call: "Call", error: "We couldn't reach the assistant. Message us on WhatsApp or call +34 623 043 921." },
    fr: { status: "Assistant IA · réponse immédiate", chips: ["Je voudrais un devis", "Combien coûte la peinture d'un appartement ?", "Peindre une façade", "J'ai de l'humidité"], est: "Devis avec photos", call: "Appeler", error: "Impossible de joindre l'assistant. Écrivez-nous sur WhatsApp ou appelez le +34 623 043 921." },
    de: { status: "KI-Assistent · antwortet sofort", chips: ["Ich möchte ein Angebot", "Was kostet es, eine Wohnung zu streichen?", "Fassade streichen", "Ich habe Feuchtigkeit"], est: "Angebot per Foto", call: "Anrufen", error: "Der Assistent ist gerade nicht erreichbar. Schreiben Sie uns per WhatsApp oder rufen Sie an: +34 623 043 921." },
    sv: { status: "AI-assistent · svarar direkt", chips: ["Jag vill ha en offert", "Vad kostar det att måla en lägenhet?", "Måla en fasad", "Jag har fuktproblem"], est: "Offert med foton", call: "Ring", error: "Vi kunde inte nå assistenten. Skriv till oss på WhatsApp eller ring +34 623 043 921." },
    ru: { status: "ИИ-ассистент · отвечает сразу", chips: ["Хочу смету", "Сколько стоит покрасить квартиру?", "Покраска фасада", "У меня сырость"], est: "Смета по фото", call: "Позвонить", error: "Не удалось связаться с ассистентом. Напишите нам в WhatsApp или позвоните: +34 623 043 921." },
    uk: { status: "ШІ-асистент · відповідає одразу", chips: ["Хочу кошторис", "Скільки коштує пофарбувати квартиру?", "Фарбування фасаду", "У мене вологість"], est: "Кошторис за фото", call: "Зателефонувати", error: "Не вдалося зв'язатися з асистентом. Напишіть нам у WhatsApp або зателефонуйте: +34 623 043 921." }
  };

  var BRUSH = '<svg class="tp-brush" viewBox="0 0 40 60" aria-hidden="true">' +
    '<path fill="#B4722E" fill-rule="evenodd" d="M5 28V27.2C5 25.8 6 25 7.6 24.6C12.8 23.3 15.6 21 15 16.2C14.4 11.6 13.2 7.2 15.2 3.2C16.3 1.5 18 .5 20 .5C22 .5 23.7 1.5 24.8 3.2C26.8 7.2 25.6 11.6 25 16.2C24.4 21 27.2 23.3 32.4 24.6C34 25 35 25.8 35 27.2V28ZM21.9 7.2a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 0 1 3.8 0Z"/>' +
    '<path fill="#F3E7D0" stroke="#E2D3B4" stroke-width=".4" d="M5 29.5h30v3.6H5zM5 34.6h30v3.6H5z"/>' +
    '<path fill="#EB6A1E" d="M25 39.2H35V52C35 57 32 59.7 27 59.7H19.5C23 58 25 54 25 49.5Z"/>' +
    '<path fill="#2FA23A" d="M15 39.2H25V50C25 55 21.5 58.8 15.5 59.6C12.5 60 10 59.6 10 59.6C13.5 57.5 15 53.5 15 49Z"/>' +
    '<path fill="#0F5F8C" d="M5 39.2H15V50C15 55 12 58.5 6.5 59.5C3 60 .5 59.5 .5 59.5C4 57 5 52 5 47Z"/>' +
    '</svg>';

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };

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
  /* Formato mínimo y seguro: primero se escapa todo, después negritas, enlaces https y el teléfono. */
  function render(text) {
    var h = esc(text);
    h = h.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|\n)\s*[-*•]\s+/g, "$1• ");
    h = h.replace(/(^|\n)#{1,4}\s+/g, "$1");
    h = h.replace(/\bhttps:\/\/[^\s<)]+[^\s<).,;:!?]/g, function (u) { return '<a href="' + u + '"' + (/^https:\/\/(www\.)?thepainters\.es\//.test(u) ? "" : ' target="_blank" rel="noopener"') + ">" + u.replace(/^https:\/\/(www\.)?/, "") + "</a>"; });
    h = h.replace(/(\+34\s?)?623[\s.]?043[\s.]?921/g, function (m) { return '<a href="tel:+34623043921">' + m + "</a>"; });
    return h;
  }

  function initChatWidget() {
    var widget = $("[data-chat-widget]");
    var toggle = $("[data-chat-toggle]");
    var closeBtn = $("[data-chat-close]");
    var form = $("[data-chat-form]");
    var input = $("[data-chat-input]");
    var messagesEl = $("[data-chat-messages]");
    if (!widget || !form || !input || !messagesEl) return;

    var dock = widget.closest("[data-floating-menu]");
    var lang = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    var t = T[lang] || T.es;
    var history = [];
    var sending = false;
    var openedOnce = false;
    var chipsEl = null;

    try {
      var saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]");
      if (Array.isArray(saved)) history = saved.filter(function (m) { return m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string"; }).slice(-30);
    } catch (_) { history = []; }
    function persist() {
      try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-30))); } catch (_) {}
    }

    /* cabecera: avatar + estado */
    var header = $(".chat-header", widget);
    if (header && !$(".chat-avatar", header)) {
      var av = document.createElement("span");
      av.className = "chat-avatar";
      av.setAttribute("aria-hidden", "true");
      av.innerHTML = "<span>" + BRUSH + "</span>";
      header.insertBefore(av, header.firstChild);
      var title = header.querySelector(":scope > span:not(.chat-avatar)");
      if (title) { var sm = document.createElement("small"); sm.textContent = t.status; title.appendChild(sm); }
    }

    /* accesos directos sobre el campo de texto */
    var wa = $(".floating-item-whatsapp") || $('a[href^="https://wa.me/"]');
    var tel = $('a[href^="tel:"]');
    var navLinks = $$(".site-nav a").filter(function (a) { return !a.closest(".lang-switch") && !a.classList.contains("btn") && !a.classList.contains("nav-phone"); });
    var estHref = navLinks[5] && navLinks[5].getAttribute("href");
    var ctas = document.createElement("div");
    ctas.className = "chat-ctas";
    var html = "";
    if (wa) html += '<a class="chat-cta chat-cta-wa" data-cta="whatsapp" href="' + esc(wa.getAttribute("href")) + '" target="_blank" rel="noopener">' + (wa.querySelector("svg") ? wa.querySelector("svg").outerHTML : "") + "WhatsApp</a>";
    if (estHref && location.pathname !== estHref) html += '<a class="chat-cta chat-cta-main" data-cta="estimate" href="' + esc(estHref) + '">' + esc(t.est) + "</a>";
    ctas.innerHTML = html;
    form.parentNode.insertBefore(ctas, form);
    ctas.addEventListener("click", function (e) {
      var a = e.target.closest("[data-cta]");
      if (a) track("chat_cta", { k: a.getAttribute("data-cta") });
    });

    function scrollToBottom() { messagesEl.scrollTop = messagesEl.scrollHeight; }
    function addBubble(role, text) {
      var div = document.createElement("div");
      div.className = "chat-msg chat-msg-" + role;
      if (role === "assistant") div.innerHTML = render(text); else div.textContent = text;
      messagesEl.appendChild(div);
      scrollToBottom();
      return div;
    }
    function removeChips() {
      if (chipsEl && chipsEl.parentNode) chipsEl.parentNode.removeChild(chipsEl);
      chipsEl = null;
    }

    if (history.length) {
      history.forEach(function (m) { addBubble(m.role, m.content); });
    } else {
      chipsEl = document.createElement("div");
      chipsEl.className = "chat-chips";
      t.chips.forEach(function (label) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chat-chip";
        b.textContent = label;
        b.addEventListener("click", function () { send(label); });
        chipsEl.appendChild(b);
      });
      messagesEl.appendChild(chipsEl);
    }

    function isOpen() { return widget.classList.contains("is-open"); }
    function setOpen(open) {
      widget.classList.toggle("is-open", open);
      if (dock) { dock.classList.toggle("chat-open", open); if (open) dock.classList.remove("is-open"); }
      if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        if (!openedOnce) { openedOnce = true; track("chat_open", {}); }
        scrollToBottom();
        // en móvil no se abre el teclado al abrir: taparía las respuestas rápidas
        if (matchMedia("(hover: hover) and (pointer: fine)").matches) setTimeout(function () { input.focus(); }, 250);
      }
    }
    if (toggle) toggle.addEventListener("click", function () { setOpen(!isOpen()); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });

    function fail(bubble) {
      bubble.classList.remove("is-typing");
      bubble.className = "chat-msg chat-msg-error";
      bubble.textContent = t.error;
      sending = false;
    }

    function send(text) {
      if (sending) return;
      text = (text || "").trim();
      if (!text) return;
      removeChips();
      addBubble("user", text);
      history.push({ role: "user", content: text });
      persist();
      track("chat_message", { n: history.filter(function (m) { return m.role === "user"; }).length });

      var bubble = addBubble("assistant", "");
      bubble.classList.add("is-typing");
      bubble.innerHTML = '<span class="chat-dots"><i></i><i></i><i></i></span>';
      sending = true;

      var payload = JSON.stringify({ messages: history.slice(-MAX_SENT), lang: lang });

      function attempt(i) {
        var ctrl = typeof AbortController === "function" ? new AbortController() : null;
        var got = false;
        var timer = setTimeout(function () { if (!got && ctrl) ctrl.abort(); }, 30000);
        function next() {
          clearTimeout(timer);
          if (i + 1 < CHAT_API_URLS.length) attempt(i + 1); else fail(bubble);
        }
        fetch(CHAT_API_URLS[i], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: ctrl ? ctrl.signal : undefined
        })
          .then(function (res) {
            if (!res.ok || !res.body) throw new Error("bad response " + res.status);
            var reader = res.body.getReader();
            var decoder = new TextDecoder();
            var full = "";
            function pump() {
              return reader.read().then(function (result) {
                if (result.done) {
                  if (!full.trim()) { next(); return; }
                  clearTimeout(timer);
                  bubble.classList.remove("is-typing");
                  history.push({ role: "assistant", content: full });
                  persist();
                  sending = false;
                  return;
                }
                got = true;
                full += decoder.decode(result.value, { stream: true });
                if (full.trim()) {
                  bubble.classList.remove("is-typing");
                  bubble.innerHTML = render(full);
                  scrollToBottom();
                }
                return pump();
              });
            }
            return pump();
          })
          .catch(next);
      }
      attempt(0);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = input.value;
      if (sending || !text.trim()) return;
      input.value = "";
      send(text);
    });

    window.__tpChat = {
      open: function () { setOpen(true); },
      close: function () { setOpen(false); },
      isOpen: isOpen
    };
  }

  function boot() {
    safe(initChatWidget, "initChatWidget");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
