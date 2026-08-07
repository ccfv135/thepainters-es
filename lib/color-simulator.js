(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var UPLOAD_API = "/api/upload";
  var SIMULATE_API = "/api/simulate";
  var PALETTE_URL = "/config/palette.json";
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

    var t = STRINGS[resolveLang()];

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

      fetch(SIMULATE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: state.photoId, colorId: state.selectedColorId, surface: state.surface }),
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data.ok) throw new Error(t.serviceUnavailable);
          if (!data.resultUrl) {
            setStatus("");
            setError(t.lowConfidence);
            setBusy(false);
            return;
          }
          resultImg.src = data.resultUrl;
          setStatus(data.cached ? t.readyCached : t.ready);
          setBusy(false);
          track("simulator_complete", { surface: state.surface, cached: !!data.cached });
        })
        .catch(function (err) {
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
