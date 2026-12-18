(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var UPLOAD_API = "/api/upload";
  var SIMULATE_API = "/api/simulate";
  var PALETTE_URL = "/assets/data/palette.json";
  var MAX_BYTES = 12 * 1024 * 1024;

  var STRINGS = {
    es: {
      family: { blancos: "Blancos", neutros: "Neutros", tierras: "Tierras", verdes: "Verdes", azules: "Azules" },
      loadPaletteError: "No se ha podido cargar la paleta de colores. Recarga la página.",
      fileTooBig: "La foto pesa demasiado (máximo 12 MB).",
      uploading: "Subiendo tu foto…",
      chooseColor: "Elige un color para ver el resultado.",
      uploadError: "No se ha podido subir la foto. Inténtalo de nuevo.",
      generating: "Generando la simulación…",
      lowConfidence: "No hemos podido identificar la pared con suficiente confianza. Prueba con otra foto, más frontal y con mejor luz.",
      ready: "Listo.",
      readyCached: "Listo (al instante gracias a la caché).",
      simulateError: "No se ha podido generar la simulación. Inténtalo de nuevo.",
      serviceUnavailable: "El simulador no está disponible ahora mismo. Inténtalo en unos minutos.",
    },
    en: {
      family: { blancos: "Whites", neutros: "Neutrals", tierras: "Earth tones", verdes: "Greens", azules: "Blues" },
      loadPaletteError: "Couldn't load the color palette. Please reload the page.",
      fileTooBig: "The photo is too large (12 MB max).",
      uploading: "Uploading your photo…",
      chooseColor: "Choose a color to see the result.",
      uploadError: "Couldn't upload the photo. Please try again.",
      generating: "Generating the simulation…",
      lowConfidence: "We couldn't identify the wall with enough confidence. Try another photo, more front-facing and with better light.",
      ready: "Done.",
      readyCached: "Done (instant, thanks to the cache).",
      simulateError: "Couldn't generate the simulation. Please try again.",
      serviceUnavailable: "The simulator isn't available right now. Please try again in a few minutes.",
    },
    fr: {
      family: { blancos: "Blancs", neutros: "Neutres", tierras: "Tons terreux", verdes: "Verts", azules: "Bleus" },
      loadPaletteError: "Impossible de charger la palette de couleurs. Rechargez la page.",
      fileTooBig: "La photo est trop lourde (12 Mo maximum).",
      uploading: "Envoi de votre photo…",
      chooseColor: "Choisissez une couleur pour voir le résultat.",
      uploadError: "Impossible d'envoyer la photo. Réessayez.",
      generating: "Génération de la simulation…",
      lowConfidence: "Nous n'avons pas pu identifier le mur avec assez de certitude. Essayez une autre photo, plus frontale et mieux éclairée.",
      ready: "Terminé.",
      readyCached: "Terminé (instantané grâce au cache).",
      simulateError: "Impossible de générer la simulation. Réessayez.",
      serviceUnavailable: "Le simulateur n'est pas disponible pour le moment. Réessayez dans quelques minutes.",
    },
    de: {
      family: { blancos: "Weißtöne", neutros: "Neutraltöne", tierras: "Erdtöne", verdes: "Grüntöne", azules: "Blautöne" },
      loadPaletteError: "Die Farbpalette konnte nicht geladen werden. Bitte Seite neu laden.",
      fileTooBig: "Das Foto ist zu groß (max. 12 MB).",
      uploading: "Foto wird hochgeladen…",
      chooseColor: "Wähle eine Farbe, um das Ergebnis zu sehen.",
      uploadError: "Foto konnte nicht hochgeladen werden. Bitte erneut versuchen.",
      generating: "Simulation wird erstellt…",
      lowConfidence: "Wir konnten die Wand nicht mit ausreichender Sicherheit erkennen. Versuche es mit einem anderen Foto, frontaler und bei besserem Licht.",
      ready: "Fertig.",
      readyCached: "Fertig (sofort dank Zwischenspeicher).",
      simulateError: "Simulation konnte nicht erstellt werden. Bitte erneut versuchen.",
      serviceUnavailable: "Der Simulator ist gerade nicht verfügbar. Bitte versuche es in ein paar Minuten erneut.",
    },
    sv: {
      family: { blancos: "Vita", neutros: "Neutrala", tierras: "Jordtoner", verdes: "Gröna", azules: "Blåa" },
      loadPaletteError: "Kunde inte läsa in färgpaletten. Ladda om sidan.",
      fileTooBig: "Fotot är för stort (max 12 MB).",
      uploading: "Laddar upp ditt foto…",
      chooseColor: "Välj en färg för att se resultatet.",
      uploadError: "Det gick inte att ladda upp fotot. Försök igen.",
      generating: "Skapar simuleringen…",
      lowConfidence: "Vi kunde inte identifiera väggen med tillräcklig säkerhet. Prova ett annat foto, mer rakt framifrån och med bättre ljus.",
      ready: "Klart.",
      readyCached: "Klart (direkt tack vare cachen).",
      simulateError: "Det gick inte att skapa simuleringen. Försök igen.",
      serviceUnavailable: "Simulatorn är inte tillgänglig just nu. Försök igen om några minuter.",
    },
  };

  /* --- dic-2026: ruso y ucraniano (antes caían al español) y textos de la llamada a la acción --- */
  STRINGS.ru = {
    family: { blancos: "Белые", neutros: "Нейтральные", tierras: "Землистые", verdes: "Зелёные", azules: "Синие" },
    loadPaletteError: "Не удалось загрузить палитру. Обновите страницу.",
    fileTooBig: "Фото слишком большое (максимум 12 МБ).",
    uploading: "Загружаем ваше фото…",
    chooseColor: "Выберите цвет, чтобы увидеть результат.",
    uploadError: "Не удалось загрузить фото. Попробуйте ещё раз.",
    generating: "Создаём симуляцию…",
    lowConfidence: "Нам не удалось уверенно определить стену. Попробуйте другое фото — более фронтальное и при лучшем освещении.",
    ready: "Готово.",
    readyCached: "Готово (мгновенно, из кэша).",
    simulateError: "Не удалось создать симуляцию. Попробуйте ещё раз.",
    serviceUnavailable: "Симулятор сейчас недоступен. Попробуйте через несколько минут.",
  };
  STRINGS.uk = {
    family: { blancos: "Білі", neutros: "Нейтральні", tierras: "Земляні", verdes: "Зелені", azules: "Сині" },
    loadPaletteError: "Не вдалося завантажити палітру. Оновіть сторінку.",
    fileTooBig: "Фото завелике (максимум 12 МБ).",
    uploading: "Завантажуємо ваше фото…",
    chooseColor: "Виберіть колір, щоб побачити результат.",
    uploadError: "Не вдалося завантажити фото. Спробуйте ще раз.",
    generating: "Створюємо симуляцію…",
    lowConfidence: "Нам не вдалося впевнено визначити стіну. Спробуйте інше фото — більш фронтальне та з кращим освітленням.",
    ready: "Готово.",
    readyCached: "Готово (миттєво, з кешу).",
    simulateError: "Не вдалося створити симуляцію. Спробуйте ще раз.",
    serviceUnavailable: "Симулятор зараз недоступний. Спробуйте за кілька хвилин.",
  };
  var EXTRA = {
    es: { tagBefore: "Antes", tagAfter: "Después", slow: "La primera simulación puede tardar hasta un minuto.", limit: "Has alcanzado el límite de simulaciones de hoy. Vuelve mañana o pídenos presupuesto por WhatsApp.", chosen: "Color elegido", ctaWa: "Pedir presupuesto con este color", ctaEst: "Calcular precio orientativo", waMsg: "Hola, he probado el color {color} en el simulador de thepainters.es y me gustaría un presupuesto." },
    en: { tagBefore: "Before", tagAfter: "After", slow: "The first simulation can take up to a minute.", limit: "You've reached today's simulation limit. Come back tomorrow or ask us for a quote on WhatsApp.", chosen: "Chosen colour", ctaWa: "Get a quote with this colour", ctaEst: "Get a guide price", waMsg: "Hi, I tried the colour {color} in the thepainters.es simulator and I'd like a quote." },
    fr: { tagBefore: "Avant", tagAfter: "Après", slow: "La première simulation peut prendre jusqu'à une minute.", limit: "Vous avez atteint la limite de simulations pour aujourd'hui. Revenez demain ou demandez-nous un devis par WhatsApp.", chosen: "Couleur choisie", ctaWa: "Demander un devis avec cette couleur", ctaEst: "Obtenir un prix indicatif", waMsg: "Bonjour, j'ai essayé la couleur {color} dans le simulateur de thepainters.es et j'aimerais un devis." },
    de: { tagBefore: "Vorher", tagAfter: "Nachher", slow: "Die erste Simulation kann bis zu einer Minute dauern.", limit: "Du hast das heutige Limit an Simulationen erreicht. Komm morgen wieder oder frag uns per WhatsApp nach einem Angebot.", chosen: "Gewählte Farbe", ctaWa: "Angebot mit dieser Farbe anfragen", ctaEst: "Richtpreis berechnen", waMsg: "Hallo, ich habe die Farbe {color} im Simulator von thepainters.es ausprobiert und hätte gern ein Angebot." },
    sv: { tagBefore: "Före", tagAfter: "Efter", slow: "Den första simuleringen kan ta upp till en minut.", limit: "Du har nått dagens gräns för simuleringar. Kom tillbaka i morgon eller be oss om en offert via WhatsApp.", chosen: "Vald färg", ctaWa: "Begär offert med den här färgen", ctaEst: "Få en prisuppskattning", waMsg: "Hej, jag har testat färgen {color} i simulatorn på thepainters.es och vill gärna ha en offert." },
    ru: { tagBefore: "До", tagAfter: "После", slow: "Первая симуляция может занять до минуты.", limit: "Вы достигли лимита симуляций на сегодня. Возвращайтесь завтра или запросите смету в WhatsApp.", chosen: "Выбранный цвет", ctaWa: "Запросить смету с этим цветом", ctaEst: "Рассчитать ориентировочную цену", waMsg: "Здравствуйте, я примерил цвет {color} в симуляторе на thepainters.es и хотел бы получить смету." },
    uk: { tagBefore: "До", tagAfter: "Після", slow: "Перша симуляція може тривати до хвилини.", limit: "Ви досягли ліміту симуляцій на сьогодні. Повертайтеся завтра або запитайте кошторис у WhatsApp.", chosen: "Обраний колір", ctaWa: "Запитати кошторис із цим кольором", ctaEst: "Розрахувати орієнтовну ціну", waMsg: "Вітаю, я приміряв колір {color} у симуляторі на thepainters.es і хотів би отримати кошторис." },
  };

  function resolveLang() {
    var code = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();
    return STRINGS[code] ? code : "es";
  }

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function track(type, payload) {
    try {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: type, payload: payload || {} }),
      }).catch(function () {});
    } catch (_) { /* la analítica nunca debe romper la interacción del usuario */ }
  }

  function initColorSimulator() {
    var root = $("[data-color-sim]");
    if (!root) return;

    var lang = resolveLang();
    var t = {};
    Object.keys(STRINGS[lang]).forEach(function (k) { t[k] = STRINGS[lang][k]; });
    Object.keys(EXTRA[lang] || EXTRA.es).forEach(function (k) { t[k] = (EXTRA[lang] || EXTRA.es)[k]; });

    var dropzone = $("[data-sim-dropzone]", root);
    var fileInput = $("[data-sim-file-input]", root);
    var uploadWrap = $("[data-sim-upload]", root);
    var workspace = $("[data-sim-workspace]", root);
    var resultImg = $("[data-sim-result-img]", root);
    var originalImg = $("[data-sim-original-img]", root);
    var statusEl = $("[data-sim-status]", root);
    var errorEl = $("[data-sim-error]", root);
    var paletteEl = $("[data-sim-palette]", root);
    var surfaceButtons = root.querySelectorAll("[data-sim-surface]");
    var changePhotoBtn = $("[data-sim-change-photo]", root);

    if (!dropzone || !fileInput || !workspace || !resultImg || !originalImg || !paletteEl) return;

    var state = {
      photoId: null,
      surface: "interior_wall",
      colors: [],
      selectedColorId: null,
      busy: false,
    };

    // El servicio de simulación se duerme si nadie lo usa: se le despierta al entrar en la página,
    // así el arranque en frío ocurre mientras el usuario elige la foto y no cuando espera el resultado.
    try { fetch(SIMULATE_API + "?warm=1").catch(function () {}); } catch (_) {}

    /* llamada a la acción tras una simulación correcta */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a")).filter(function (a) {
      return !a.closest(".lang-switch") && !a.classList.contains("btn") && !a.classList.contains("nav-phone");
    });
    var estHref = navLinks[5] && navLinks[5].getAttribute("href");
    var waA = document.querySelector('a[href^="https://wa.me/"]');
    var waBase = waA ? waA.getAttribute("href").split("?")[0] : "https://wa.me/34623043921";
    var waSvg = document.querySelector(".floating-item-whatsapp svg");
    var ctaEl = document.createElement("div");
    ctaEl.className = "sim-result-cta";
    ctaEl.hidden = true;
    if (statusEl && statusEl.parentNode) statusEl.parentNode.appendChild(ctaEl);
    // --- Comparador antes / después: se arrastra con el dedo o el ratón (y con el teclado) ---
    var baMove = function () {};
    (function initComparator() {
      var ba = $("[data-ba-slider]", root);
      if (!ba) return;
      var wrap = $("[data-ba-before-wrap]", ba), handle = $("[data-ba-handle]", ba), range = $("[data-ba-range]", ba);
      if (!wrap || !handle) return;
      var tags = [["ba-tag ba-tag-before", t.tagBefore], ["ba-tag ba-tag-after", t.tagAfter]];
      tags.forEach(function (tg) { var el = document.createElement("span"); el.className = tg[0]; el.textContent = tg[1]; ba.appendChild(el); });
      function set(v) {
        v = Math.max(0, Math.min(100, v));
        wrap.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
        handle.style.left = v + "%";
        if (range) range.value = String(Math.round(v));
      }
      function fromEvent(e) { var r = ba.getBoundingClientRect(); return ((e.clientX - r.left) / (r.width || 1)) * 100; }
      var dragging = false;
      ba.addEventListener("pointerdown", function (e) {
        dragging = true; ba.classList.remove("is-auto"); ba.classList.add("is-dragging");
        try { ba.setPointerCapture(e.pointerId); } catch (_) {}
        set(fromEvent(e));
      });
      ba.addEventListener("pointermove", function (e) { if (dragging) set(fromEvent(e)); });
      var end = function () { dragging = false; ba.classList.remove("is-dragging"); };
      ba.addEventListener("pointerup", end);
      ba.addEventListener("pointercancel", end);
      if (range) range.addEventListener("input", function () { ba.classList.remove("is-auto"); set(Number(range.value)); });
      set(50);
      // el marco toma la proporción real de la foto (una foto vertical ya no se recorta)
      var orig = $("[data-sim-original-img]", ba);
      var fit = function () {
        if (!orig || !orig.naturalWidth || !orig.naturalHeight) return;
        var ratio = Math.max(0.72, Math.min(1.9, orig.naturalWidth / orig.naturalHeight));
        ba.style.aspectRatio = String(ratio);
        set(50);
      };
      if (orig) { orig.addEventListener("load", fit); if (orig.complete) fit(); }
      // tras cada resultado, la línea hace un barrido para enseñar el cambio
      baMove = function () {
        if (dragging) return;
        ba.classList.remove("is-auto");
        set(88);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          ba.classList.add("is-auto"); set(38);
          setTimeout(function () { ba.classList.remove("is-auto"); }, 1000);
        }); });
      };
    })();

    function showCta() {
      var c = null;
      for (var i = 0; i < state.colors.length; i++) if (state.colors[i].id === state.selectedColorId) c = state.colors[i];
      if (!c) { ctaEl.hidden = true; return; }
      var name = c.brand + " · " + c.name;
      ctaEl.innerHTML = "";
      var head = document.createElement("div");
      head.className = "sim-color-name";
      var dot = document.createElement("i");
      dot.style.background = c.hex;
      var txt = document.createElement("span");
      var sm = document.createElement("small");
      sm.textContent = t.chosen;
      txt.appendChild(sm);
      txt.appendChild(document.createTextNode(name));
      head.appendChild(dot);
      head.appendChild(txt);
      var row = document.createElement("div");
      row.className = "est-cta-row";
      var wa = document.createElement("a");
      wa.className = "btn btn-wa";
      wa.target = "_blank";
      wa.rel = "noopener";
      wa.href = waBase + "?text=" + encodeURIComponent(t.waMsg.replace("{color}", name));
      wa.innerHTML = (waSvg ? waSvg.outerHTML : "") + "<span></span>";
      wa.querySelector("span").textContent = t.ctaWa;
      row.appendChild(wa);
      if (estHref) {
        var est = document.createElement("a");
        est.className = "btn btn-ghost";
        est.href = estHref;
        est.textContent = t.ctaEst;
        row.appendChild(est);
      }
      ctaEl.appendChild(head);
      ctaEl.appendChild(row);
      ctaEl.hidden = false;
    }

    fetch(PALETTE_URL)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        state.colors = data.colors || [];
        renderPalette();
      })
      .catch(function () {
        setError(t.loadPaletteError);
      });

    function setStatus(text) {
      if (statusEl) statusEl.textContent = text || "";
    }

    function setError(text) {
      if (!errorEl) return;
      errorEl.textContent = text || "";
      errorEl.hidden = !text;
    }

    function setBusy(busy) {
      state.busy = busy;
      root.classList.toggle("is-busy", busy);
    }

    function renderPalette() {
      var byFamily = {};
      state.colors
        .filter(function (c) { return c.surfaces.indexOf(state.surface) !== -1; })
        .forEach(function (c) {
          var family = c.family || "otros";
          (byFamily[family] = byFamily[family] || []).push(c);
        });

      paletteEl.innerHTML = "";
      Object.keys(byFamily).forEach(function (family) {
        var group = document.createElement("div");
        group.className = "sim-palette-group";

        var title = document.createElement("p");
        title.className = "sim-palette-family";
        title.textContent = t.family[family] || family;
        group.appendChild(title);

        var row = document.createElement("div");
        row.className = "sim-swatch-row";
        byFamily[family].slice(0, 12).forEach(function (c) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sim-swatch" + (c.id === state.selectedColorId ? " is-active" : "");
          btn.style.setProperty("--swatch-color", c.hex);
          btn.setAttribute("aria-label", c.brand + " " + c.name);
          btn.title = c.brand + " · " + c.name;
          btn.addEventListener("click", function () { selectColor(c.id); });
          row.appendChild(btn);
        });
        group.appendChild(row);
        paletteEl.appendChild(group);
      });
    }

    function handleFile(file) {
      if (!file) return;
      if (file.size > MAX_BYTES) {
        setError(t.fileTooBig);
        return;
      }
      setError("");
      setBusy(true);
      setStatus(t.uploading);

      var objectUrl = URL.createObjectURL(file);
      originalImg.src = objectUrl;
      resultImg.src = objectUrl;

      var formData = new FormData();
      formData.append("photo", file);

      fetch(UPLOAD_API, { method: "POST", body: formData })
        .then(function (res) { return res.json().then(function (data) { return { res: res, data: data }; }); })
        .then(function (result) {
          if (!result.res.ok || !result.data.ok) {
            throw new Error(t.uploadError);
          }
          state.photoId = result.data.photoId;
          uploadWrap.hidden = true;
          workspace.hidden = false;
          setStatus(t.chooseColor);
          setBusy(false);
        })
        .catch(function () {
          setError(t.uploadError);
          setBusy(false);
        });
    }

    function selectColor(colorId) {
      if (state.busy || !state.photoId) return;
      state.selectedColorId = colorId;
      renderPalette();
      runSimulation();
    }

    function runSimulation() {
      if (!state.photoId || !state.selectedColorId) return;
      setBusy(true);
      setError("");
      setStatus(t.generating);
      ctaEl.hidden = true;
      var slowTimer = setTimeout(function () { if (state.busy) setStatus(t.generating + " " + t.slow); }, 6000);
      fetch(SIMULATE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: state.photoId, colorId: state.selectedColorId, surface: state.surface }),
      })
        .then(function (res) { return res.json().then(function (data) { data.__status = res.status; return data; }); })
        .then(function (data) {
          clearTimeout(slowTimer);
          if (!data.ok) throw new Error(data.__status === 429 ? t.limit : t.serviceUnavailable);
          if (!data.resultUrl) {
            setStatus("");
            setError(t.lowConfidence); showCta();
            setBusy(false);
            return;
          }
          resultImg.src = data.resultUrl;
          if (resultImg.decode) resultImg.decode().then(baMove, baMove); else baMove();
          setStatus(data.cached ? t.readyCached : t.ready);
          setBusy(false);
          showCta();
          track("simulator_complete", { surface: state.surface, cached: !!data.cached });
        })
        .catch(function (err) {
          clearTimeout(slowTimer);
          setStatus("");
          setError(err.message || t.simulateError);
          setBusy(false);
        });
    }

    dropzone.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      handleFile(fileInput.files && fileInput.files[0]);
    });
    dropzone.addEventListener("dragover", function (e) {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", function () {
      dropzone.classList.remove("is-dragover");
    });
    dropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      handleFile(file);
    });

    surfaceButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.busy) return;
        state.surface = btn.getAttribute("data-sim-surface");
        surfaceButtons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        state.selectedColorId = null;
        renderPalette();
        setStatus(t.chooseColor);
      });
    });

    if (changePhotoBtn) {
      changePhotoBtn.addEventListener("click", function () {
        state.photoId = null;
        state.selectedColorId = null;
        fileInput.value = "";
        workspace.hidden = true;
        uploadWrap.hidden = false;
        setError("");
        setStatus("");
      });
    }
  }

  function boot() {
    safe(initColorSimulator, "initColorSimulator");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
