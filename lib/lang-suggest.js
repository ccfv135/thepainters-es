/* Sugerencia de idioma no intrusiva: no redirige, solo ofrece la versión equivalente (enlaces hreflang de la propia página). */
(function () {
  "use strict";

  var KEY = "tp_lang_suggest_dismissed";
  var SUPPORTED = ["es", "en", "fr", "de", "sv", "ru", "uk"];
  var PROMPT = {
    es: "¿Prefieres leer esta página en español?",
    en: "Would you prefer to read this page in English?",
    fr: "Préférez-vous lire cette page en français ?",
    de: "Möchten Sie diese Seite auf Deutsch lesen?",
    sv: "Vill du läsa den här sidan på svenska?",
    ru: "Хотите прочитать эту страницу на русском?",
    uk: "Бажаєте прочитати цю сторінку українською?"
  };
  var GO = { es: "Ir a español", en: "Switch to English", fr: "Passer en français", de: "Auf Deutsch lesen", sv: "Byt till svenska", ru: "Перейти на русский", uk: "Перейти українською" };
  var NO = { es: "No, gracias", en: "No, thanks", fr: "Non merci", de: "Nein, danke", sv: "Nej tack", ru: "Нет, спасибо", uk: "Ні, дякую" };

  function store(get, v) {
    try { return get ? window.localStorage.getItem(KEY) : window.localStorage.setItem(KEY, v); } catch (e) { return null; }
  }

  function init() {
    var pageLang = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    if (store(true)) return;

    // Si ya navega dentro del sitio, la elección de idioma es deliberada: no se le molesta.
    try {
      if (document.referrer && new URL(document.referrer).origin === window.location.origin) return;
    } catch (e) { /* referrer ilegible */ }

    var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]);
    var wanted = null;
    for (var i = 0; i < prefs.length; i++) {
      var code = String(prefs[i]).slice(0, 2).toLowerCase();
      if (SUPPORTED.indexOf(code) !== -1) { wanted = code; break; }
    }
    if (!wanted || wanted === pageLang) return;

    var alt = document.querySelector('link[rel="alternate"][hreflang="' + wanted + '"]');
    if (!alt || !alt.href) return;

    var css = document.createElement("style");
    css.textContent =
      ".lang-suggest{position:fixed;z-index:60;left:16px;bottom:16px;max-width:340px;background:var(--ink,#1b1b1b);color:var(--cream,#faf8f4);" +
      "border-radius:12px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:500 .92rem/1.4 var(--sans,Inter,system-ui,sans-serif)}" +
      ".lang-suggest p{margin:0 0 10px}" +
      ".lang-suggest .ls-row{display:flex;gap:8px;flex-wrap:wrap}" +
      ".lang-suggest a,.lang-suggest button{min-height:44px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;font:600 .85rem var(--sans,Inter,system-ui,sans-serif);cursor:pointer;text-decoration:none}" +
      ".lang-suggest a{background:var(--accent,#8a6a35);color:#fff;border:0}" +
      ".lang-suggest button{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.35)}" +
      "@media (max-width:640px){.lang-suggest{left:12px;right:84px;bottom:76px;max-width:none}}";
    document.head.appendChild(css);

    var box = document.createElement("div");
    box.className = "lang-suggest";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", PROMPT[wanted]);
    var p = document.createElement("p");
    p.textContent = PROMPT[wanted];
    var row = document.createElement("div");
    row.className = "ls-row";
    var go = document.createElement("a");
    go.href = alt.href;
    go.setAttribute("hreflang", wanted);
    go.textContent = GO[wanted];
    var no = document.createElement("button");
    no.type = "button";
    no.textContent = NO[wanted];
    no.addEventListener("click", function () { store(false, "1"); box.remove(); });
    go.addEventListener("click", function () { store(false, "1"); });
    row.appendChild(go);
    row.appendChild(no);
    box.appendChild(p);
    box.appendChild(row);
    document.body.appendChild(box);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
