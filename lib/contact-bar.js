/* Barra de contacto fija en móvil: Llamar · WhatsApp · Presupuesto. Reutiliza los enlaces tel: y wa.me de la propia página
   (así un cambio de número se hace en un único sitio) y los clics se registran con el rastreo de conversiones de main.js. */
(function () {
  "use strict";

  var LABELS = {
    es: ["Llamar", "WhatsApp", "Presupuesto"],
    en: ["Call", "WhatsApp", "Quote"],
    fr: ["Appeler", "WhatsApp", "Devis"],
    de: ["Anrufen", "WhatsApp", "Angebot"],
    sv: ["Ring", "WhatsApp", "Offert"],
    ru: ["Позвонить", "WhatsApp", "Смета"],
    uk: ["Зателефонувати", "WhatsApp", "Кошторис"]
  };
  var ICONS = {
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>'
  };

  function item(href, label, icon, extraClass, external) {
    var a = document.createElement("a");
    a.href = href;
    if (extraClass) a.className = extraClass;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    a.setAttribute("aria-label", label);
    a.innerHTML = icon + "<span>" + label + "</span>";
    return a;
  }

  function init() {
    if (document.querySelector(".contact-bar")) return;
    var tel = document.querySelector('a[href^="tel:"]');
    var wa = document.querySelector('a[href^="https://wa.me/"]');
    if (!tel || !wa) return;

    var lang = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    var t = LABELS[lang] || LABELS.es;
    var cta = document.querySelector(".site-nav a.btn-primary");
    var quote = document.getElementById("contacto") ? "#contacto" : (cta && cta.getAttribute("href")) || "/contacto/";

    var bar = document.createElement("nav");
    bar.className = "contact-bar";
    bar.setAttribute("aria-label", t[0] + " / " + t[1] + " / " + t[2]);
    bar.appendChild(item(tel.getAttribute("href"), t[0], ICONS.call, "", false));
    bar.appendChild(item(wa.getAttribute("href"), t[1], ICONS.chat, "", true));
    bar.appendChild(item(quote, t[2], ICONS.quote, "cb-primary", false));
    document.body.appendChild(bar);
    document.body.classList.add("has-contact-bar");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
