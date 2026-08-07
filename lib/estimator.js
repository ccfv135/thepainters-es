(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var UPLOAD_API = "/api/upload";
  var ESTIMATE_API = "/api/estimate";
  var PALETTE_URL = "/config/palette.json";
  var MAX_BYTES = 12 * 1024 * 1024;
  var MIN_PHOTOS = 3;
  var MAX_PHOTOS = 6;
  var STEPS = ["tipo", "superficie", "fotos", "cp", "preferencias", "resultado"];

  var PROJECT_TYPES = {
    es: [
      { slug: "interior_home", label: "Interior — vivienda" },
      { slug: "facade", label: "Exterior — fachada" },
      { slug: "community", label: "Comunidad de vecinos" },
      { slug: "commercial", label: "Local comercial" },
      { slug: "integral", label: "Rehabilitación integral" },
      { slug: "other", label: "Otro" },
    ],
    en: [
      { slug: "interior_home", label: "Interior — home" },
      { slug: "facade", label: "Exterior — façade" },
      { slug: "community", label: "Residents' community" },
      { slug: "commercial", label: "Commercial premises" },
      { slug: "integral", label: "Full renovation" },
      { slug: "other", label: "Other" },
    ],
    fr: [
      { slug: "interior_home", label: "Intérieur — logement" },
      { slug: "facade", label: "Extérieur — façade" },
      { slug: "community", label: "Copropriété" },
      { slug: "commercial", label: "Local commercial" },
      { slug: "integral", label: "Rénovation complète" },
      { slug: "other", label: "Autre" },
    ],
    de: [
      { slug: "interior_home", label: "Innen — Wohnhaus" },
      { slug: "facade", label: "Außen — Fassade" },
      { slug: "community", label: "Wohnanlage" },
      { slug: "commercial", label: "Gewerbefläche" },
      { slug: "integral", label: "Komplettsanierung" },
      { slug: "other", label: "Sonstiges" },
    ],
    sv: [
      { slug: "interior_home", label: "Inomhus — bostad" },
      { slug: "facade", label: "Utomhus — fasad" },
      { slug: "community", label: "Bostadsområde" },
      { slug: "commercial", label: "Kommersiell lokal" },
      { slug: "integral", label: "Totalrenovering" },
      { slug: "other", label: "Annat" },
    ],
  };

  var STRINGS = {
    es: {
      stepOf: "Paso {n} de {total}",
      superficiePorSuelo: "Por m² de suelo",
      superficiePorPared: "Ya sé los m² de pared",
      floorPlaceholder: "m² de suelo de la estancia",
      heightPlaceholder: "Altura del techo en m (opcional, 2,60 m por defecto)",
      addRoom: "+ Añadir otra estancia",
      wallPlaceholder: "m² de pared",
      surfaceMissing: "Indica los m² de pared.",
      roomsMissing: "Indica al menos una estancia con sus m².",
      fotosSubiendo: "Subiendo…",
      fotosStatus: "{n} / {max} fotos subidas",
      fotosError: "No se ha podido subir una de las fotos. Inténtalo de nuevo.",
      fotosFileTooBig: "Una foto pesa demasiado (máximo 12 MB).",
      fotosFaltan: "Sube al menos " + MIN_PHOTOS + " fotos para continuar.",
      cpInvalido: "Escribe un código postal válido (5 dígitos).",
      calculando: "Analizando tus fotos y calculando el presupuesto…",
      genericError: "Algo ha ido mal. Inténtalo de nuevo.",
      reservarVisita: "Reservar visita técnica gratuita",
      supresionTitulo: "Necesitamos verlo en persona",
      supresionMensaje: "Con lo que vemos en las fotos, esto necesita que lo veamos en persona antes de dar cualquier cifra. Te ofrecemos una visita técnica gratuita, sin compromiso.",
      vatIncluded: "IVA incluido.",
      disclaimer: "Estimación orientativa, no vinculante. El precio final se confirma en la visita técnica gratuita.",
      supuestosTitulo: "Supuestos:",
      breakdownPintura: "Pintura ({m2} m²)",
      breakdownDesplazamiento: "Desplazamiento",
      assumptionHeight: "Altura de techo estimada en {h} m",
      assumptionShape: "Superficie de pared estimada a partir de los m² de suelo, asumiendo una forma de estancia aproximadamente cuadrada",
      prep: { alisado: "Alisado", sellado: "Sellado", imprimacion: "Imprimación", reparacion_puntual: "Reparación puntual", lijado: "Lijado", tratamiento_humedad: "Tratamiento de humedad" },
    },
    en: {
      stepOf: "Step {n} of {total}",
      superficiePorSuelo: "By floor area",
      superficiePorPared: "I already know the wall area",
      floorPlaceholder: "Floor area of the room (m²)",
      heightPlaceholder: "Ceiling height in m (optional, 2.60 m by default)",
      addRoom: "+ Add another room",
      wallPlaceholder: "Wall area (m²)",
      surfaceMissing: "Enter the wall area.",
      roomsMissing: "Enter at least one room with its floor area.",
      fotosSubiendo: "Uploading…",
      fotosStatus: "{n} / {max} photos uploaded",
      fotosError: "Couldn't upload one of the photos. Please try again.",
      fotosFileTooBig: "A photo is too large (12 MB max).",
      fotosFaltan: "Upload at least " + MIN_PHOTOS + " photos to continue.",
      cpInvalido: "Enter a valid postal code (5 digits).",
      calculando: "Analyzing your photos and calculating the estimate…",
      genericError: "Something went wrong. Please try again.",
      reservarVisita: "Book a free technical visit",
      supresionTitulo: "We need to see it in person",
      supresionMensaje: "Based on what we can see in the photos, we need to see this in person before giving any figure. We offer a free, no-obligation technical visit.",
      vatIncluded: "VAT included.",
      disclaimer: "Estimated, non-binding range. The final price is confirmed at the free technical visit.",
      supuestosTitulo: "Assumptions:",
      breakdownPintura: "Painting ({m2} m²)",
      breakdownDesplazamiento: "Travel",
      assumptionHeight: "Ceiling height estimated at {h} m",
      assumptionShape: "Wall area estimated from the floor area, assuming a roughly square room",
      prep: { alisado: "Wall smoothing", sellado: "Sealing", imprimacion: "Primer", reparacion_puntual: "Spot repairs", lijado: "Sanding", tratamiento_humedad: "Damp treatment" },
    },
    fr: {
      stepOf: "Étape {n} sur {total}",
      superficiePorSuelo: "Par m² au sol",
      superficiePorPared: "Je connais déjà les m² de mur",
      floorPlaceholder: "m² au sol de la pièce",
      heightPlaceholder: "Hauteur sous plafond en m (facultatif, 2,60 m par défaut)",
      addRoom: "+ Ajouter une autre pièce",
      wallPlaceholder: "m² de mur",
      surfaceMissing: "Indiquez les m² de mur.",
      roomsMissing: "Indiquez au moins une pièce avec ses m².",
      fotosSubiendo: "Envoi en cours…",
      fotosStatus: "{n} / {max} photos envoyées",
      fotosError: "Impossible d'envoyer une des photos. Réessayez.",
      fotosFileTooBig: "Une photo est trop lourde (12 Mo maximum).",
      fotosFaltan: "Envoyez au moins " + MIN_PHOTOS + " photos pour continuer.",
      cpInvalido: "Indiquez un code postal valide (5 chiffres).",
      calculando: "Analyse de vos photos et calcul du devis…",
      genericError: "Une erreur est survenue. Réessayez.",
      reservarVisita: "Réserver une visite technique gratuite",
      supresionTitulo: "Nous devons le voir en personne",
      supresionMensaje: "D'après ce que montrent les photos, nous devons voir cela en personne avant de donner un chiffre. Nous vous proposons une visite technique gratuite, sans engagement.",
      vatIncluded: "TVA incluse.",
      disclaimer: "Estimation indicative, non contractuelle. Le prix final est confirmé lors de la visite technique gratuite.",
      supuestosTitulo: "Hypothèses :",
      breakdownPintura: "Peinture ({m2} m²)",
      breakdownDesplazamiento: "Déplacement",
      assumptionHeight: "Hauteur sous plafond estimée à {h} m",
      assumptionShape: "Surface de mur estimée à partir des m² au sol, en supposant une pièce à peu près carrée",
      prep: { alisado: "Lissage des murs", sellado: "Scellement", imprimacion: "Sous-couche", reparacion_puntual: "Réparations ponctuelles", lijado: "Ponçage", tratamiento_humedad: "Traitement de l'humidité" },
    },
    de: {
      stepOf: "Schritt {n} von {total}",
      superficiePorSuelo: "Nach Bodenfläche",
      superficiePorPared: "Ich kenne bereits die Wandfläche",
      floorPlaceholder: "Bodenfläche des Raums (m²)",
      heightPlaceholder: "Deckenhöhe in m (optional, standardmäßig 2,60 m)",
      addRoom: "+ Weiteren Raum hinzufügen",
      wallPlaceholder: "Wandfläche (m²)",
      surfaceMissing: "Gib die Wandfläche an.",
      roomsMissing: "Gib mindestens einen Raum mit seiner Fläche an.",
      fotosSubiendo: "Wird hochgeladen…",
      fotosStatus: "{n} / {max} Fotos hochgeladen",
      fotosError: "Ein Foto konnte nicht hochgeladen werden. Bitte erneut versuchen.",
      fotosFileTooBig: "Ein Foto ist zu groß (max. 12 MB).",
      fotosFaltan: "Lade mindestens " + MIN_PHOTOS + " Fotos hoch, um fortzufahren.",
      cpInvalido: "Gib eine gültige Postleitzahl ein (5 Ziffern).",
      calculando: "Deine Fotos werden analysiert und der Kostenvoranschlag berechnet…",
      genericError: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      reservarVisita: "Kostenlosen Vor-Ort-Termin buchen",
      supresionTitulo: "Wir müssen es uns vor Ort ansehen",
      supresionMensaje: "Nach dem, was wir auf den Fotos sehen, müssen wir uns das persönlich ansehen, bevor wir eine Zahl nennen können. Wir bieten dir einen kostenlosen, unverbindlichen Vor-Ort-Termin an.",
      vatIncluded: "Inklusive MwSt.",
      disclaimer: "Unverbindliche Preisspanne. Der Endpreis wird beim kostenlosen Vor-Ort-Termin bestätigt.",
      supuestosTitulo: "Annahmen:",
      breakdownPintura: "Anstrich ({m2} m²)",
      breakdownDesplazamiento: "Anfahrt",
      assumptionHeight: "Deckenhöhe geschätzt auf {h} m",
      assumptionShape: "Wandfläche geschätzt aus der Bodenfläche, unter der Annahme eines annähernd quadratischen Raums",
      prep: { alisado: "Wandglättung", sellado: "Versiegelung", imprimacion: "Grundierung", reparacion_puntual: "Punktuelle Ausbesserungen", lijado: "Schleifen", tratamiento_humedad: "Feuchtigkeitsbehandlung" },
    },
    sv: {
      stepOf: "Steg {n} av {total}",
      superficiePorSuelo: "Efter golvyta",
      superficiePorPared: "Jag vet redan väggytan",
      floorPlaceholder: "Rummets golvyta (m²)",
      heightPlaceholder: "Takhöjd i m (valfritt, 2,60 m som standard)",
      addRoom: "+ Lägg till ett rum till",
      wallPlaceholder: "Väggyta (m²)",
      surfaceMissing: "Ange väggytan.",
      roomsMissing: "Ange minst ett rum med dess yta.",
      fotosSubiendo: "Laddar upp…",
      fotosStatus: "{n} / {max} foton uppladdade",
      fotosError: "Det gick inte att ladda upp ett av fotona. Försök igen.",
      fotosFileTooBig: "Ett foto är för stort (max 12 MB).",
      fotosFaltan: "Ladda upp minst " + MIN_PHOTOS + " foton för att fortsätta.",
      cpInvalido: "Ange ett giltigt postnummer (5 siffror).",
      calculando: "Analyserar dina foton och beräknar prisuppskattningen…",
      genericError: "Något gick fel. Försök igen.",
      reservarVisita: "Boka ett kostnadsfritt platsbesök",
      supresionTitulo: "Vi behöver se det på plats",
      supresionMensaje: "Utifrån vad vi ser på fotona behöver vi se detta på plats innan vi kan ge en siffra. Vi erbjuder ett kostnadsfritt platsbesök utan förpliktelser.",
      vatIncluded: "Moms ingår.",
      disclaimer: "Ungefärligt, icke-bindande prisintervall. Slutpriset bekräftas vid det kostnadsfria platsbesöket.",
      supuestosTitulo: "Antaganden:",
      breakdownPintura: "Målning ({m2} m²)",
      breakdownDesplazamiento: "Resekostnad",
      assumptionHeight: "Takhöjd uppskattad till {h} m",
      assumptionShape: "Väggyta uppskattad från golvytan, under antagandet att rummet är ungefär kvadratiskt",
      prep: { alisado: "Väggutjämning", sellado: "Försegling", imprimacion: "Grundfärg", reparacion_puntual: "Punktreparationer", lijado: "Slipning", tratamiento_humedad: "Fuktbehandling" },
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

  function fmt(template, values) {
    return template.replace(/\{(\w+)\}/g, function (m, k) { return values[k] != null ? values[k] : m; });
  }

  function euros(value) {
    return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
  }

  function translateBreakdownLabel(t, label) {
    var pinturaMatch = /^Pintura \(([\d.,]+) m²\)$/.exec(label);
    if (pinturaMatch) return fmt(t.breakdownPintura, { m2: pinturaMatch[1] });
    if (label === "Desplazamiento") return t.breakdownDesplazamiento;
    return t.prep[label] || label;
  }

  function translateAssumption(t, text) {
    var alturaMatch = /^Altura de techo estimada en ([\d.,]+) m$/.exec(text);
    if (alturaMatch) return fmt(t.assumptionHeight, { h: alturaMatch[1] });
    if (text.indexOf("Superficie de pared estimada") === 0) return t.assumptionShape;
    return text;
  }

  function initEstimator() {
    var root = $("[data-estimator]");
    if (!root) return;

    var lang = resolveLang();
    var t = STRINGS[lang];
    var projectTypes = PROJECT_TYPES[lang];

    var panels = {};
    STEPS.forEach(function (step) { panels[step] = $('[data-est-panel="' + step + '"]', root); });
    var progressEl = $("[data-est-progress]", root);
    var errorEl = $("[data-est-error]", root);

    var projectOptions = $("[data-est-project-options]", root);
    var roomsWrap = $("[data-est-rooms]", root);
    var wallWrap = $("[data-est-wall]", root);
    var roomsList = $("[data-est-rooms-list]", root);
    var addRoomBtn = $("[data-est-add-room]", root);
    var wallInput = $("[data-est-wall-m2]", root);
    var surfaceModeBtns = $$("[data-est-surface-mode]", root);

    var photosInput = $("[data-est-photos-input]", root);
    var photosPreview = $("[data-est-photos-preview]", root);
    var photosStatus = $("[data-est-photos-status]", root);
    var photosNextBtn = $("[data-est-photos-next]", root);

    var postalInput = $("[data-est-postal]", root);
    var occupiedInput = $("[data-est-occupied]", root);
    var colorPalette = $("[data-est-color-palette]", root);
    var resultEl = $("[data-est-result]", root);

    if (!projectOptions || !roomsList || !photosInput || !postalInput || !resultEl) return;

    if (addRoomBtn) addRoomBtn.textContent = t.addRoom;
    if (wallInput) wallInput.placeholder = t.wallPlaceholder;
    if (postalInput) postalInput.placeholder = postalInput.placeholder || "";
    $$("[data-est-surface-mode]", root).forEach(function (btn) {
      var mode = btn.getAttribute("data-est-surface-mode");
      btn.textContent = mode === "wall" ? t.superficiePorPared : t.superficiePorSuelo;
    });

    var state = {
      stepIndex: 0,
      projectType: null,
      surfaceMode: "rooms",
      rooms: [],
      wallM2: null,
      photoIds: [],
      postalCode: "",
      occupied: false,
      colorId: null,
      busy: false,
    };

    function setError(text) {
      if (!errorEl) return;
      errorEl.textContent = text || "";
      errorEl.hidden = !text;
    }

    function goToStep(index) {
      state.stepIndex = index;
      STEPS.forEach(function (step, i) {
        if (panels[step]) panels[step].hidden = i !== index;
      });
      if (progressEl) {
        progressEl.textContent = fmt(t.stepOf, { n: index + 1, total: STEPS.length });
      }
      setError("");
    }

    // --- Paso 1: tipo de proyecto ---
    projectTypes.forEach(function (pt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "est-option";
      btn.textContent = pt.label;
      btn.addEventListener("click", function () {
        state.projectType = pt.slug;
        $$(".est-option", projectOptions).forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        goToStep(1);
      });
      projectOptions.appendChild(btn);
    });

    // --- Paso 2: superficie ---
    function addRoomRow() {
      var row = document.createElement("div");
      row.className = "est-room-row";
      row.innerHTML =
        '<input type="number" min="1" step="0.5" class="est-room-floor" placeholder="' + t.floorPlaceholder + '">' +
        '<input type="number" min="1" step="0.1" class="est-room-height" placeholder="' + t.heightPlaceholder + '">';
      roomsList.appendChild(row);
    }
    addRoomRow();
    if (addRoomBtn) addRoomBtn.addEventListener("click", addRoomRow);

    surfaceModeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.surfaceMode = btn.getAttribute("data-est-surface-mode");
        surfaceModeBtns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        if (roomsWrap) roomsWrap.hidden = state.surfaceMode !== "rooms";
        if (wallWrap) wallWrap.hidden = state.surfaceMode !== "wall";
      });
    });

    var surfaceNextBtn = $('[data-est-next="fotos"]', panels.superficie);
    if (surfaceNextBtn) {
      surfaceNextBtn.addEventListener("click", function () {
        if (state.surfaceMode === "wall") {
          var wallM2 = parseFloat(wallInput.value);
          if (!(wallM2 > 0)) { setError(t.surfaceMissing); return; }
          state.wallM2 = wallM2;
          state.rooms = [];
        } else {
          var rows = $$(".est-room-row", roomsList);
          var rooms = [];
          for (var i = 0; i < rows.length; i++) {
            var floorM2 = parseFloat($(".est-room-floor", rows[i]).value);
            var height = parseFloat($(".est-room-height", rows[i]).value);
            if (floorM2 > 0) rooms.push({ floorM2: floorM2, height: height > 0 ? height : undefined });
          }
          if (rooms.length === 0) { setError(t.roomsMissing); return; }
          state.rooms = rooms;
          state.wallM2 = null;
        }
        goToStep(2);
      });
    }

    // --- Paso 3: fotos ---
    function renderPhotosStatus() {
      photosStatus.textContent = fmt(t.fotosStatus, { n: state.photoIds.length, max: MAX_PHOTOS });
      if (photosNextBtn) photosNextBtn.disabled = state.photoIds.length < MIN_PHOTOS;
    }
    renderPhotosStatus();

    function uploadPhoto(file) {
      if (file.size > MAX_BYTES) { setError(t.fotosFileTooBig); return Promise.resolve(); }
      var formData = new FormData();
      formData.append("photo", file);
      return fetch(UPLOAD_API, { method: "POST", body: formData })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data.ok) throw new Error(t.fotosError);
          state.photoIds.push(data.photoId);
          var thumb = document.createElement("img");
          thumb.src = URL.createObjectURL(file);
          thumb.className = "est-photo-thumb";
          photosPreview.appendChild(thumb);
        })
        .catch(function () { setError(t.fotosError); });
    }

    photosInput.addEventListener("change", function () {
      var files = Array.prototype.slice.call(photosInput.files || []);
      var espacio = MAX_PHOTOS - state.photoIds.length;
      files = files.slice(0, Math.max(espacio, 0));
      if (files.length === 0) return;
      setError("");
      photosStatus.textContent = t.fotosSubiendo;
      var chain = Promise.resolve();
      files.forEach(function (file) {
        chain = chain.then(function () { return uploadPhoto(file); });
      });
      chain.then(renderPhotosStatus);
      photosInput.value = "";
    });

    if (photosNextBtn) {
      photosNextBtn.addEventListener("click", function () {
        if (state.photoIds.length < MIN_PHOTOS) { setError(t.fotosFaltan); return; }
        goToStep(3);
      });
    }

    // --- Paso 4: código postal ---
    var cpNextBtn = $('[data-est-next="preferencias"]', panels.cp);
    if (cpNextBtn) {
      cpNextBtn.addEventListener("click", function () {
        var value = (postalInput.value || "").trim();
        if (!/^\d{5}$/.test(value)) { setError(t.cpInvalido); return; }
        state.postalCode = value;
        goToStep(4);
      });
    }

    // --- Paso 5: preferencias + envío ---
    if (colorPalette) {
      fetch(PALETTE_URL)
        .then(function (res) { return res.json(); })
        .then(function (data) {
          (data.colors || []).slice(0, 12).forEach(function (c) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "est-color-swatch";
            btn.style.setProperty("--swatch-color", c.hex);
            btn.title = c.brand + " · " + c.name;
            btn.addEventListener("click", function () {
              state.colorId = state.colorId === c.id ? null : c.id;
              $$(".est-color-swatch", colorPalette).forEach(function (b) { b.classList.toggle("is-active", b === btn && state.colorId === c.id); });
            });
            colorPalette.appendChild(btn);
          });
        })
        .catch(function () { /* la paleta es opcional en este paso, no bloquea el flujo */ });
    }

    var submitBtn = $("[data-est-submit]", panels.preferencias);
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        if (state.busy) return;
        state.occupied = !!(occupiedInput && occupiedInput.checked);
        submitEstimate();
      });
    }

    function renderResult(data) {
      track("estimator_complete", { showPrice: !!data.showPrice, confidence: data.confidence });
      if (!data.showPrice) {
        resultEl.innerHTML =
          '<h3>' + t.supresionTitulo + '</h3>' +
          '<p>' + t.supresionMensaje + '</p>' +
          '<a href="https://cal.com/christian-fajardo-hpgodv" target="_blank" rel="noopener" class="btn btn-primary btn-lg" data-cal-link="christian-fajardo-hpgodv" data-cal-config=\'{"layout":"month_view"}\'>' + t.reservarVisita + '</a>';
        return;
      }
      var breakdown = data.breakdown.map(function (b) {
        return '<li>' + translateBreakdownLabel(t, b.label) + ': ' + euros(b.min) + (b.max !== b.min ? ' – ' + euros(b.max) : '') + '</li>';
      }).join("");
      var assumptions = (data.assumptions || []).map(function (a) { return '<li>' + translateAssumption(t, a) + '</li>'; }).join("");
      resultEl.innerHTML =
        '<div class="est-result-range">' + euros(data.rangeMin) + ' – ' + euros(data.rangeMax) + '</div>' +
        '<p class="est-result-note">' + t.vatIncluded + ' ' + t.disclaimer + '</p>' +
        '<ul class="est-breakdown">' + breakdown + '</ul>' +
        (assumptions ? '<p class="est-result-note">' + t.supuestosTitulo + '</p><ul class="est-breakdown">' + assumptions + '</ul>' : '') +
        '<a href="https://cal.com/christian-fajardo-hpgodv" target="_blank" rel="noopener" class="btn btn-primary btn-lg" data-cal-link="christian-fajardo-hpgodv" data-cal-config=\'{"layout":"month_view"}\'>' + t.reservarVisita + '</a>';
    }

    function submitEstimate() {
      state.busy = true;
      root.classList.add("is-busy");
      setError("");
      resultEl.innerHTML = '<p class="est-status">' + t.calculando + '</p>';
      goToStep(5);

      var surfaces = state.surfaceMode === "wall" ? { wallM2: state.wallM2 } : { rooms: state.rooms };
      var payload = {
        projectType: state.projectType,
        surfaces: surfaces,
        photoIds: state.photoIds,
        postalCode: state.postalCode,
        occupied: state.occupied,
        colorId: state.colorId || undefined,
      };

      fetch(ESTIMATE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          state.busy = false;
          root.classList.remove("is-busy");
          if (!data.ok) {
            resultEl.innerHTML = "";
            goToStep(4);
            setError(t.genericError);
            return;
          }
          renderResult(data);
        })
        .catch(function () {
          state.busy = false;
          root.classList.remove("is-busy");
          resultEl.innerHTML = "";
          goToStep(4);
          setError(t.genericError);
        });
    }

    var restartBtn = $("[data-est-restart]", root);
    if (restartBtn) {
      restartBtn.addEventListener("click", function () {
        state = {
          stepIndex: 0, projectType: null, surfaceMode: "rooms", rooms: [], wallM2: null,
          photoIds: [], postalCode: "", occupied: false, colorId: null, busy: false,
        };
        photosPreview.innerHTML = "";
        photosInput.value = "";
        postalInput.value = "";
        if (occupiedInput) occupiedInput.checked = false;
        roomsList.innerHTML = "";
        addRoomRow();
        $$(".est-option", projectOptions).forEach(function (b) { b.classList.remove("is-active"); });
        $$(".est-color-swatch", colorPalette || root).forEach(function (b) { b.classList.remove("is-active"); });
        renderPhotosStatus();
        goToStep(0);
      });
    }

    goToStep(0);
  }

  function boot() {
    safe(initEstimator, "initEstimator");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
