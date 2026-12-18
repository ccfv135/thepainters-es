(function () {
  "use strict";

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var UPLOAD_API = "/api/upload";
  var ESTIMATE_API = "/api/estimate";
  var PALETTE_URL = "/assets/data/palette.json";
  var MAX_BYTES = 12 * 1024 * 1024;
  var MIN_PHOTOS = 1;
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

  /* --- dic-2026: ruso y ucraniano (antes caían al español) --- */
  PROJECT_TYPES.ru = [
    { slug: "interior_home", label: "Интерьер — жильё" },
    { slug: "facade", label: "Экстерьер — фасад" },
    { slug: "community", label: "Жилой комплекс" },
    { slug: "commercial", label: "Коммерческое помещение" },
    { slug: "integral", label: "Комплексный ремонт" },
    { slug: "other", label: "Другое" },
  ];
  PROJECT_TYPES.uk = [
    { slug: "interior_home", label: "Інтер'єр — житло" },
    { slug: "facade", label: "Екстер'єр — фасад" },
    { slug: "community", label: "Житловий комплекс" },
    { slug: "commercial", label: "Комерційне приміщення" },
    { slug: "integral", label: "Комплексний ремонт" },
    { slug: "other", label: "Інше" },
  ];
  STRINGS.ru = {
    stepOf: "Шаг {n} из {total}",
    superficiePorSuelo: "По площади пола",
    superficiePorPared: "Я знаю площадь стен",
    floorPlaceholder: "Площадь пола комнаты (м²)",
    heightPlaceholder: "Высота потолка в м (необязательно, по умолчанию 2,60 м)",
    addRoom: "+ Добавить ещё комнату",
    wallPlaceholder: "Площадь стен (м²)",
    surfaceMissing: "Укажите площадь стен.",
    roomsMissing: "Укажите хотя бы одну комнату и её площадь.",
    fotosSubiendo: "Загрузка…",
    fotosStatus: "Загружено фото: {n} из {max}",
    fotosError: "Не удалось загрузить одно из фото. Попробуйте ещё раз.",
    fotosFileTooBig: "Фото слишком большое (максимум 12 МБ).",
    cpInvalido: "Введите корректный почтовый индекс (5 цифр).",
    calculando: "Анализируем ваши фото и рассчитываем смету…",
    genericError: "Что-то пошло не так. Попробуйте ещё раз.",
    reservarVisita: "Записаться на бесплатный технический выезд",
    supresionTitulo: "Нам нужно увидеть это лично",
    supresionMensaje: "Судя по фото, прежде чем называть цифру, нам нужно осмотреть объект лично. Предлагаем бесплатный технический выезд без обязательств.",
    vatIncluded: "НДС включён.",
    disclaimer: "Ориентировочная, необязывающая оценка. Окончательная цена подтверждается на бесплатном техническом выезде.",
    supuestosTitulo: "Допущения:",
    breakdownPintura: "Покраска ({m2} м²)",
    breakdownDesplazamiento: "Выезд",
    assumptionHeight: "Высота потолка принята равной {h} м",
    assumptionShape: "Площадь стен рассчитана по площади пола, исходя из примерно квадратной комнаты",
    prep: { alisado: "Выравнивание стен", sellado: "Герметизация", imprimacion: "Грунтовка", reparacion_puntual: "Точечный ремонт", lijado: "Шлифовка", tratamiento_humedad: "Обработка от сырости" },
  };
  STRINGS.uk = {
    stepOf: "Крок {n} з {total}",
    superficiePorSuelo: "За площею підлоги",
    superficiePorPared: "Я знаю площу стін",
    floorPlaceholder: "Площа підлоги кімнати (м²)",
    heightPlaceholder: "Висота стелі в м (необов'язково, типово 2,60 м)",
    addRoom: "+ Додати ще кімнату",
    wallPlaceholder: "Площа стін (м²)",
    surfaceMissing: "Вкажіть площу стін.",
    roomsMissing: "Вкажіть принаймні одну кімнату та її площу.",
    fotosSubiendo: "Завантаження…",
    fotosStatus: "Завантажено фото: {n} з {max}",
    fotosError: "Не вдалося завантажити одне з фото. Спробуйте ще раз.",
    fotosFileTooBig: "Фото завелике (максимум 12 МБ).",
    cpInvalido: "Введіть правильний поштовий індекс (5 цифр).",
    calculando: "Аналізуємо ваші фото та розраховуємо кошторис…",
    genericError: "Щось пішло не так. Спробуйте ще раз.",
    reservarVisita: "Записатися на безкоштовний технічний виїзд",
    supresionTitulo: "Нам потрібно побачити це особисто",
    supresionMensaje: "З огляду на фото, перш ніж називати цифру, нам потрібно оглянути об'єкт особисто. Пропонуємо безкоштовний технічний виїзд без зобов'язань.",
    vatIncluded: "ПДВ включено.",
    disclaimer: "Орієнтовна, необов'язкова оцінка. Остаточну ціну підтверджуємо під час безкоштовного технічного виїзду.",
    supuestosTitulo: "Припущення:",
    breakdownPintura: "Фарбування ({m2} м²)",
    breakdownDesplazamiento: "Виїзд",
    assumptionHeight: "Висоту стелі прийнято {h} м",
    assumptionShape: "Площу стін розраховано за площею підлоги, виходячи з приблизно квадратної кімнати",
    prep: { alisado: "Вирівнювання стін", sellado: "Герметизація", imprimacion: "Ґрунтування", reparacion_puntual: "Точковий ремонт", lijado: "Шліфування", tratamiento_humedad: "Обробка від вологи" },
  };

  /* --- dic-2026: textos del asistente mejorado (se suman a STRINGS) --- */
  var EXTRA = {
    es: {
      back: "Atrás", fotosTitulo: "Sube de 1 a 6 fotos",
      fotosAyuda: "Con una basta. Con 3 o más (vista general, desperfectos de cerca, techo) el cálculo es más fino.",
      dropTitle: "Hacer una foto o elegir de la galería", dropHint: "JPG, PNG o WebP · máx. 12 MB por foto",
      fotosFaltan: "Sube al menos una foto para continuar.", calculandoSub: "Suele tardar unos segundos.",
      resultKicker: "Tu estimación orientativa", seenTitle: "Lo que hemos visto en tus fotos", coats: "{n} manos",
      surface: { yeso_liso: "Yeso liso", gotele: "Gotelé", ladrillo: "Ladrillo", monocapa: "Monocapa", madera: "Madera", metal: "Metal" },
      cond: { excelente: "Estado excelente", bueno: "Buen estado", regular: "Estado regular", malo: "Mal estado" },
      issues: { humedad: "Humedad", fisuras: "Fisuras", desconchados: "Desconchados", moho: "Moho", eflorescencias: "Eflorescencias (salitre)", grasa: "Grasa", pintura_previa_oscura: "Color previo oscuro" },
      waCta: "Enviar por WhatsApp y concretar",
      waMsg: "Hola, he usado el presupuestador online de thepainters.es (ref. {ref}). Proyecto: {tipo}, {m2} m² de pared, CP {cp}. Estimación orientativa: {rango}. Me gustaría concretar una visita.",
      waMsgVisit: "Hola, he usado el presupuestador online de thepainters.es (ref. {ref}). Proyecto: {tipo}, {m2} m² de pared, CP {cp}. Me indica que hay que verlo en persona. Me gustaría concertar la visita técnica gratuita.",
      visionFailed: "Ahora mismo no podemos analizar las fotos. No has gastado ningún intento: prueba en unos minutos o envíanos las fotos por WhatsApp y te respondemos nosotros.",
      rateLimit: "Has alcanzado el límite de estimaciones de hoy. Escríbenos por WhatsApp y te lo calculamos nosotros.",
      waFallback: "Enviar las fotos por WhatsApp", waFallbackMsg: "Hola, quiero un presupuesto de pintura. Proyecto: {tipo}, {m2} m² de pared, CP {cp}. Os envío las fotos por aquí.",
    },
    en: {
      back: "Back", fotosTitulo: "Upload 1 to 6 photos",
      fotosAyuda: "One is enough. With 3 or more (overall view, close-ups of any damage, ceiling) the estimate is more accurate.",
      dropTitle: "Take a photo or choose from your gallery", dropHint: "JPG, PNG or WebP · max 12 MB each",
      fotosFaltan: "Upload at least one photo to continue.", calculandoSub: "It usually takes a few seconds.",
      resultKicker: "Your guide estimate", seenTitle: "What we saw in your photos", coats: "{n} coats",
      surface: { yeso_liso: "Smooth plaster", gotele: "Textured finish (gotelé)", ladrillo: "Brick", monocapa: "Render (monocapa)", madera: "Wood", metal: "Metal" },
      cond: { excelente: "Excellent condition", bueno: "Good condition", regular: "Fair condition", malo: "Poor condition" },
      issues: { humedad: "Damp", fisuras: "Cracks", desconchados: "Flaking paint", moho: "Mould", eflorescencias: "Efflorescence (salt)", grasa: "Grease", pintura_previa_oscura: "Dark existing colour" },
      waCta: "Send on WhatsApp and book",
      waMsg: "Hi, I used the online estimator on thepainters.es (ref. {ref}). Project: {tipo}, {m2} m² of wall, postcode {cp}. Guide estimate: {rango}. I'd like to arrange a visit.",
      waMsgVisit: "Hi, I used the online estimator on thepainters.es (ref. {ref}). Project: {tipo}, {m2} m² of wall, postcode {cp}. It says it needs to be seen in person. I'd like to book the free technical visit.",
      visionFailed: "We can't analyse the photos right now. No attempt was used: try again in a few minutes or send us the photos on WhatsApp and we'll reply ourselves.",
      rateLimit: "You've reached today's estimate limit. Message us on WhatsApp and we'll work it out for you.",
      waFallback: "Send the photos on WhatsApp", waFallbackMsg: "Hi, I'd like a painting quote. Project: {tipo}, {m2} m² of wall, postcode {cp}. I'll send the photos here.",
    },
    fr: {
      back: "Retour", fotosTitulo: "Envoyez de 1 à 6 photos",
      fotosAyuda: "Une seule suffit. Avec 3 ou plus (vue d'ensemble, défauts de près, plafond), l'estimation est plus précise.",
      dropTitle: "Prendre une photo ou choisir dans la galerie", dropHint: "JPG, PNG ou WebP · 12 Mo max. par photo",
      fotosFaltan: "Envoyez au moins une photo pour continuer.", calculandoSub: "Cela prend généralement quelques secondes.",
      resultKicker: "Votre estimation indicative", seenTitle: "Ce que nous avons vu sur vos photos", coats: "{n} couches",
      surface: { yeso_liso: "Plâtre lisse", gotele: "Crépi intérieur (gotelé)", ladrillo: "Brique", monocapa: "Enduit monocouche", madera: "Bois", metal: "Métal" },
      cond: { excelente: "État excellent", bueno: "Bon état", regular: "État moyen", malo: "Mauvais état" },
      issues: { humedad: "Humidité", fisuras: "Fissures", desconchados: "Peinture écaillée", moho: "Moisissure", eflorescencias: "Efflorescences (salpêtre)", grasa: "Graisse", pintura_previa_oscura: "Couleur actuelle foncée" },
      waCta: "Envoyer par WhatsApp et planifier",
      waMsg: "Bonjour, j'ai utilisé l'estimateur en ligne de thepainters.es (réf. {ref}). Projet : {tipo}, {m2} m² de mur, code postal {cp}. Estimation indicative : {rango}. J'aimerais convenir d'une visite.",
      waMsgVisit: "Bonjour, j'ai utilisé l'estimateur en ligne de thepainters.es (réf. {ref}). Projet : {tipo}, {m2} m² de mur, code postal {cp}. Il indique qu'il faut le voir sur place. J'aimerais réserver la visite technique gratuite.",
      visionFailed: "Nous ne pouvons pas analyser les photos pour le moment. Aucun essai n'a été décompté : réessayez dans quelques minutes ou envoyez-nous les photos par WhatsApp et nous vous répondrons.",
      rateLimit: "Vous avez atteint la limite d'estimations pour aujourd'hui. Écrivez-nous sur WhatsApp et nous ferons le calcul pour vous.",
      waFallback: "Envoyer les photos par WhatsApp", waFallbackMsg: "Bonjour, je souhaite un devis de peinture. Projet : {tipo}, {m2} m² de mur, code postal {cp}. Je vous envoie les photos ici.",
    },
    de: {
      back: "Zurück", fotosTitulo: "Lade 1 bis 6 Fotos hoch",
      fotosAyuda: "Eines genügt. Mit 3 oder mehr (Gesamtansicht, Schäden aus der Nähe, Decke) wird die Schätzung genauer.",
      dropTitle: "Foto aufnehmen oder aus der Galerie wählen", dropHint: "JPG, PNG oder WebP · max. 12 MB pro Foto",
      fotosFaltan: "Lade mindestens ein Foto hoch, um fortzufahren.", calculandoSub: "Das dauert in der Regel nur wenige Sekunden.",
      resultKicker: "Deine unverbindliche Schätzung", seenTitle: "Das haben wir auf deinen Fotos gesehen", coats: "{n} Anstriche",
      surface: { yeso_liso: "Glatter Putz", gotele: "Strukturputz (Gotelé)", ladrillo: "Ziegel", monocapa: "Einlagenputz (Monocapa)", madera: "Holz", metal: "Metall" },
      cond: { excelente: "Ausgezeichneter Zustand", bueno: "Guter Zustand", regular: "Mittlerer Zustand", malo: "Schlechter Zustand" },
      issues: { humedad: "Feuchtigkeit", fisuras: "Risse", desconchados: "Abblätternde Farbe", moho: "Schimmel", eflorescencias: "Ausblühungen (Salz)", grasa: "Fett", pintura_previa_oscura: "Dunkler Altanstrich" },
      waCta: "Per WhatsApp senden und Termin vereinbaren",
      waMsg: "Hallo, ich habe den Online-Kostenvoranschlag auf thepainters.es genutzt (Ref. {ref}). Projekt: {tipo}, {m2} m² Wandfläche, PLZ {cp}. Unverbindliche Schätzung: {rango}. Ich möchte gern einen Termin vereinbaren.",
      waMsgVisit: "Hallo, ich habe den Online-Kostenvoranschlag auf thepainters.es genutzt (Ref. {ref}). Projekt: {tipo}, {m2} m² Wandfläche, PLZ {cp}. Laut Tool muss es vor Ort angesehen werden. Ich möchte den kostenlosen Vor-Ort-Termin vereinbaren.",
      visionFailed: "Wir können die Fotos gerade nicht auswerten. Es wurde kein Versuch verbraucht: Probiere es in ein paar Minuten erneut oder schick uns die Fotos per WhatsApp, dann antworten wir persönlich.",
      rateLimit: "Du hast das heutige Limit an Schätzungen erreicht. Schreib uns per WhatsApp und wir rechnen es für dich aus.",
      waFallback: "Fotos per WhatsApp senden", waFallbackMsg: "Hallo, ich möchte ein Malerangebot. Projekt: {tipo}, {m2} m² Wandfläche, PLZ {cp}. Die Fotos schicke ich hier.",
    },
    sv: {
      back: "Tillbaka", fotosTitulo: "Ladda upp 1 till 6 foton",
      fotosAyuda: "Ett räcker. Med 3 eller fler (översikt, närbilder på skador, tak) blir uppskattningen mer exakt.",
      dropTitle: "Ta ett foto eller välj från galleriet", dropHint: "JPG, PNG eller WebP · max 12 MB per foto",
      fotosFaltan: "Ladda upp minst ett foto för att fortsätta.", calculandoSub: "Det tar oftast bara några sekunder.",
      resultKicker: "Din ungefärliga prisuppskattning", seenTitle: "Det här såg vi på dina foton", coats: "{n} strykningar",
      surface: { yeso_liso: "Slät puts", gotele: "Strukturputs (gotelé)", ladrillo: "Tegel", monocapa: "Enskiktsputs (monocapa)", madera: "Trä", metal: "Metall" },
      cond: { excelente: "Utmärkt skick", bueno: "Gott skick", regular: "Medelgott skick", malo: "Dåligt skick" },
      issues: { humedad: "Fukt", fisuras: "Sprickor", desconchados: "Flagnande färg", moho: "Mögel", eflorescencias: "Saltutfällningar", grasa: "Fett", pintura_previa_oscura: "Mörk befintlig färg" },
      waCta: "Skicka via WhatsApp och boka",
      waMsg: "Hej, jag har använt prisuppskattningen online på thepainters.es (ref. {ref}). Projekt: {tipo}, {m2} m² väggyta, postnummer {cp}. Ungefärlig uppskattning: {rango}. Jag vill gärna boka ett besök.",
      waMsgVisit: "Hej, jag har använt prisuppskattningen online på thepainters.es (ref. {ref}). Projekt: {tipo}, {m2} m² väggyta, postnummer {cp}. Verktyget säger att det behöver ses på plats. Jag vill gärna boka det kostnadsfria platsbesöket.",
      visionFailed: "Vi kan inte analysera fotona just nu. Inget försök har förbrukats: försök igen om några minuter eller skicka fotona via WhatsApp så svarar vi själva.",
      rateLimit: "Du har nått dagens gräns för uppskattningar. Skriv till oss på WhatsApp så räknar vi åt dig.",
      waFallback: "Skicka fotona via WhatsApp", waFallbackMsg: "Hej, jag vill ha en offert på målning. Projekt: {tipo}, {m2} m² väggyta, postnummer {cp}. Jag skickar fotona här.",
    },
    ru: {
      back: "Назад", fotosTitulo: "Загрузите от 1 до 6 фото",
      fotosAyuda: "Достаточно одного. С 3 и более (общий вид, дефекты крупным планом, потолок) оценка точнее.",
      dropTitle: "Сделать фото или выбрать из галереи", dropHint: "JPG, PNG или WebP · до 12 МБ на фото",
      fotosFaltan: "Загрузите хотя бы одно фото, чтобы продолжить.", calculandoSub: "Обычно это занимает несколько секунд.",
      resultKicker: "Ваша ориентировочная оценка", seenTitle: "Что мы увидели на ваших фото", coats: "Слоёв: {n}",
      surface: { yeso_liso: "Гладкая штукатурка", gotele: "Фактурная штукатурка (gotelé)", ladrillo: "Кирпич", monocapa: "Однослойная штукатурка (monocapa)", madera: "Дерево", metal: "Металл" },
      cond: { excelente: "Отличное состояние", bueno: "Хорошее состояние", regular: "Среднее состояние", malo: "Плохое состояние" },
      issues: { humedad: "Сырость", fisuras: "Трещины", desconchados: "Отслоение краски", moho: "Плесень", eflorescencias: "Высолы", grasa: "Жир", pintura_previa_oscura: "Тёмный прежний цвет" },
      waCta: "Отправить в WhatsApp и договориться",
      waMsg: "Здравствуйте, я воспользовался онлайн-расчётом на thepainters.es (№ {ref}). Проект: {tipo}, {m2} м² стен, индекс {cp}. Ориентировочная оценка: {rango}. Хочу договориться о выезде.",
      waMsgVisit: "Здравствуйте, я воспользовался онлайн-расчётом на thepainters.es (№ {ref}). Проект: {tipo}, {m2} м² стен, индекс {cp}. Инструмент показывает, что нужен личный осмотр. Хочу записаться на бесплатный технический выезд.",
      visionFailed: "Сейчас мы не можем проанализировать фото. Попытка не израсходована: попробуйте через несколько минут или отправьте фото в WhatsApp — мы ответим сами.",
      rateLimit: "Вы достигли лимита оценок на сегодня. Напишите нам в WhatsApp, и мы посчитаем сами.",
      waFallback: "Отправить фото в WhatsApp", waFallbackMsg: "Здравствуйте, мне нужна смета на покраску. Проект: {tipo}, {m2} м² стен, индекс {cp}. Фото отправлю сюда.",
    },
    uk: {
      back: "Назад", fotosTitulo: "Завантажте від 1 до 6 фото",
      fotosAyuda: "Достатньо одного. З 3 і більше (загальний вигляд, дефекти зблизька, стеля) оцінка точніша.",
      dropTitle: "Зробити фото або вибрати з галереї", dropHint: "JPG, PNG або WebP · до 12 МБ на фото",
      fotosFaltan: "Завантажте принаймні одне фото, щоб продовжити.", calculandoSub: "Зазвичай це займає кілька секунд.",
      resultKicker: "Ваша орієнтовна оцінка", seenTitle: "Що ми побачили на ваших фото", coats: "Шарів: {n}",
      surface: { yeso_liso: "Гладка штукатурка", gotele: "Фактурна штукатурка (gotelé)", ladrillo: "Цегла", monocapa: "Одношарова штукатурка (monocapa)", madera: "Дерево", metal: "Метал" },
      cond: { excelente: "Відмінний стан", bueno: "Добрий стан", regular: "Середній стан", malo: "Поганий стан" },
      issues: { humedad: "Вологість", fisuras: "Тріщини", desconchados: "Відшарування фарби", moho: "Пліснява", eflorescencias: "Висоли", grasa: "Жир", pintura_previa_oscura: "Темний попередній колір" },
      waCta: "Надіслати у WhatsApp і домовитися",
      waMsg: "Вітаю, я скористався онлайн-розрахунком на thepainters.es (№ {ref}). Проєкт: {tipo}, {m2} м² стін, індекс {cp}. Орієнтовна оцінка: {rango}. Хочу домовитися про виїзд.",
      waMsgVisit: "Вітаю, я скористався онлайн-розрахунком на thepainters.es (№ {ref}). Проєкт: {tipo}, {m2} м² стін, індекс {cp}. Інструмент показує, що потрібен особистий огляд. Хочу записатися на безкоштовний технічний виїзд.",
      visionFailed: "Зараз ми не можемо проаналізувати фото. Спробу не витрачено: спробуйте за кілька хвилин або надішліть фото у WhatsApp — ми відповімо самі.",
      rateLimit: "Ви досягли ліміту оцінок на сьогодні. Напишіть нам у WhatsApp, і ми порахуємо самі.",
      waFallback: "Надіслати фото у WhatsApp", waFallbackMsg: "Вітаю, мені потрібен кошторис на фарбування. Проєкт: {tipo}, {m2} м² стін, індекс {cp}. Фото надішлю сюди.",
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
    var t = {};
    Object.keys(STRINGS[lang]).forEach(function (k) { t[k] = STRINGS[lang][k]; });
    var extra = EXTRA[lang] || EXTRA.es;
    Object.keys(extra).forEach(function (k) { t[k] = extra[k]; });
    var projectTypes = PROJECT_TYPES[lang] || PROJECT_TYPES.es;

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
    surfaceModeBtns.forEach(function (btn) {
      var mode = btn.getAttribute("data-est-surface-mode");
      btn.textContent = mode === "wall" ? t.superficiePorPared : t.superficiePorSuelo;
    });

    /* cabecera del asistente: barra de pasos + «Atrás» */
    var bar = document.createElement("div");
    bar.className = "est-bar";
    bar.setAttribute("aria-hidden", "true");
    STEPS.forEach(function () { bar.appendChild(document.createElement("i")); });
    var head = document.createElement("div");
    head.className = "est-head";
    var backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "est-back";
    backBtn.innerHTML = '<span aria-hidden="true">←</span> ' + t.back;
    backBtn.hidden = true;
    if (progressEl && progressEl.parentNode) {
      progressEl.parentNode.insertBefore(bar, progressEl);
      progressEl.parentNode.insertBefore(head, progressEl);
      head.appendChild(progressEl);
      head.appendChild(backBtn);
    }

    /* paso de fotos: zona grande para tocar, texto actualizado (1 a 6 fotos) */
    if (panels.fotos) {
      var h3 = $("h3", panels.fotos);
      if (h3) h3.textContent = t.fotosTitulo;
      var help = $(".est-help", panels.fotos);
      if (help) help.textContent = t.fotosAyuda;
      var drop = document.createElement("label");
      drop.className = "est-drop";
      drop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg><b></b><small></small>';
      $("b", drop).textContent = t.dropTitle;
      $("small", drop).textContent = t.dropHint;
      photosInput.parentNode.insertBefore(drop, photosInput);
      drop.appendChild(photosInput);
      photosInput.setAttribute("aria-label", t.dropTitle);
    }

    var waBase = (function () {
      var a = $('a[href^="https://wa.me/"]');
      return a ? a.getAttribute("href").split("?")[0] : "https://wa.me/34623043921";
    })();
    var waIcon = (function () {
      var s = $(".floating-item-whatsapp svg");
      return s ? s.outerHTML : "";
    })();

    function freshState() {
      return {
        stepIndex: 0, projectType: null, surfaceMode: "rooms", rooms: [], wallM2: null,
        photoIds: [], postalCode: "", occupied: false, colorId: null, busy: false,
      };
    }
    var state = freshState();
    var furthest = 0;

    function setError(text) {
      if (!errorEl) return;
      errorEl.textContent = text || "";
      errorEl.hidden = !text;
    }

    function goToStep(index, silent) {
      state.stepIndex = index;
      STEPS.forEach(function (step, i) {
        if (panels[step]) panels[step].hidden = i !== index;
      });
      if (progressEl) progressEl.textContent = fmt(t.stepOf, { n: index + 1, total: STEPS.length });
      $$("i", bar).forEach(function (seg, i) { seg.classList.toggle("is-done", i <= index); });
      backBtn.hidden = index === 0 || index === STEPS.length - 1;
      setError("");
      if (!silent && index > furthest) { furthest = index; track("estimator_step", { step: STEPS[index] }); }
    }
    backBtn.addEventListener("click", function () {
      if (state.busy || state.stepIndex === 0) return;
      goToStep(state.stepIndex - 1, true);
    });

    function tipoLabel() {
      for (var i = 0; i < projectTypes.length; i++) if (projectTypes[i].slug === state.projectType) return projectTypes[i].label;
      return "";
    }
    function wallM2Declared() {
      if (state.surfaceMode === "wall" && state.wallM2 > 0) return state.wallM2;
      var total = 0;
      state.rooms.forEach(function (r) { total += 4 * Math.sqrt(r.floorM2) * (r.height > 0 ? r.height : 2.6); });
      return Math.round(total);
    }
    function waLink(template, values) {
      return waBase + "?text=" + encodeURIComponent(fmt(template, values));
    }
    function waButton(href, label, kind) {
      return '<a href="' + href + '" target="_blank" rel="noopener" class="btn btn-wa btn-lg" data-est-wa="' + kind + '">' + waIcon + '<span>' + label + '</span></a>';
    }
    function calButton() {
      return '<a href="https://cal.com/christian-fajardo-hpgodv" target="_blank" rel="noopener" class="btn btn-primary btn-lg" data-cal-link="christian-fajardo-hpgodv" data-cal-config=\'{"layout":"month_view"}\'>' + t.reservarVisita + '</a>';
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
        '<input type="number" inputmode="decimal" min="1" step="0.5" class="est-room-floor" placeholder="' + t.floorPlaceholder + '" aria-label="' + t.floorPlaceholder + '">' +
        '<input type="number" inputmode="decimal" min="1" step="0.1" class="est-room-height" placeholder="' + t.heightPlaceholder + '" aria-label="' + t.heightPlaceholder + '">';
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
          thumb.alt = "";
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
      if (photosNextBtn) photosNextBtn.disabled = true;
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
    function submitCp() {
      var value = (postalInput.value || "").trim();
      if (!/^\d{5}$/.test(value)) { setError(t.cpInvalido); return; }
      state.postalCode = value;
      goToStep(4);
    }
    if (cpNextBtn) cpNextBtn.addEventListener("click", submitCp);
    postalInput.setAttribute("autocomplete", "postal-code");
    postalInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submitCp(); } });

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
            btn.setAttribute("aria-label", c.brand + " " + c.name);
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

    function seenBlock(a) {
      if (!a) return "";
      var tags = [];
      if (a.surface_type && t.surface[a.surface_type]) tags.push('<span class="est-tag">' + t.surface[a.surface_type] + '</span>');
      if (a.condition && t.cond[a.condition]) tags.push('<span class="est-tag' + (a.condition === "malo" ? " est-tag-warn" : (a.condition === "excelente" || a.condition === "bueno") ? " est-tag-ok" : "") + '">' + t.cond[a.condition] + '</span>');
      (a.issues || []).forEach(function (i) { if (t.issues[i]) tags.push('<span class="est-tag est-tag-warn">' + t.issues[i] + '</span>'); });
      (a.prep_required || []).forEach(function (p) { if (t.prep[p]) tags.push('<span class="est-tag">' + t.prep[p] + '</span>'); });
      if (a.estimated_coats) tags.push('<span class="est-tag">' + fmt(t.coats, { n: a.estimated_coats }) + '</span>');
      if (!tags.length) return "";
      return '<div class="est-seen"><h4>' + t.seenTitle + '</h4><div class="est-tags">' + tags.join("") + '</div></div>';
    }

    function bindResultTracking() {
      $$("[data-est-wa]", resultEl).forEach(function (a) {
        a.addEventListener("click", function () { track("estimator_whatsapp", { kind: a.getAttribute("data-est-wa") }); });
      });
    }

    function renderResult(data) {
      track("estimator_complete", { showPrice: !!data.showPrice, confidence: data.confidence });
      var ref = String(data.estimateId || "").replace(/^est_/, "").slice(0, 8).toUpperCase();
      var base = { ref: ref, tipo: tipoLabel(), m2: data.surfaceM2 || wallM2Declared(), cp: state.postalCode };
      if (!data.showPrice) {
        resultEl.innerHTML =
          '<h3>' + t.supresionTitulo + '</h3>' +
          '<p>' + t.supresionMensaje + '</p>' +
          seenBlock(data.assessment) +
          '<div class="est-cta-row">' + waButton(waLink(t.waMsgVisit, base), t.waCta, "visit") + calButton() + '</div>';
        bindResultTracking();
        return;
      }
      var rango = euros(data.rangeMin) + ' – ' + euros(data.rangeMax);
      base.rango = rango;
      var breakdown = data.breakdown.map(function (b) {
        return '<li>' + translateBreakdownLabel(t, b.label) + ': ' + euros(b.min) + (b.max !== b.min ? ' – ' + euros(b.max) : '') + '</li>';
      }).join("");
      var assumptions = (data.assumptions || []).map(function (a) { return '<li>' + translateAssumption(t, a) + '</li>'; }).join("");
      resultEl.innerHTML =
        '<p class="est-result-kicker">' + t.resultKicker + '</p>' +
        '<div class="est-result-range">' + rango + '</div>' +
        '<p class="est-result-note">' + t.vatIncluded + ' ' + t.disclaimer + '</p>' +
        '<div class="est-cta-row">' + waButton(waLink(t.waMsg, base), t.waCta, "price") + calButton() + '</div>' +
        seenBlock(data.assessment) +
        '<ul class="est-breakdown">' + breakdown + '</ul>' +
        (assumptions ? '<p class="est-result-note">' + t.supuestosTitulo + '</p><ul class="est-breakdown">' + assumptions + '</ul>' : '');
      bindResultTracking();
    }

    /* El análisis no ha funcionado o se ha agotado el cupo: en vez de devolver al usuario al paso
       anterior con un error genérico, se le da una salida que sí cierra: enviar las fotos por WhatsApp. */
    function renderFallback(message) {
      resultEl.innerHTML =
        '<p>' + message + '</p>' +
        '<div class="est-cta-row">' +
        waButton(waLink(t.waFallbackMsg, { tipo: tipoLabel(), m2: wallM2Declared(), cp: state.postalCode }), t.waFallback, "fallback") +
        calButton() + '</div>';
      bindResultTracking();
    }

    function submitEstimate() {
      state.busy = true;
      root.classList.add("is-busy");
      setError("");
      resultEl.innerHTML = '<div class="est-loading" role="status"><span class="est-spinner"></span><p>' + t.calculando + '</p><small>' + t.calculandoSub + '</small></div>';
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
      function done() { state.busy = false; root.classList.remove("is-busy"); }

      fetch(ESTIMATE_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          done();
          if (data.ok) { renderResult(data); return; }
          if (data.code === "rate_limit") { renderFallback(t.rateLimit); return; }
          if (data.code === "vision_failed") { renderFallback(t.visionFailed); return; }
          resultEl.innerHTML = "";
          goToStep(4, true);
          setError(t.genericError);
        })
        .catch(function () {
          done();
          resultEl.innerHTML = "";
          goToStep(4, true);
          setError(t.genericError);
        });
    }

    var restartBtn = $("[data-est-restart]", root);
    if (restartBtn) {
      restartBtn.addEventListener("click", function () {
        state = freshState();
        photosPreview.innerHTML = "";
        photosInput.value = "";
        postalInput.value = "";
        if (occupiedInput) occupiedInput.checked = false;
        roomsList.innerHTML = "";
        addRoomRow();
        $$(".est-option", projectOptions).forEach(function (b) { b.classList.remove("is-active"); });
        $$(".est-color-swatch", colorPalette || root).forEach(function (b) { b.classList.remove("is-active"); });
        renderPhotosStatus();
        goToStep(0, true);
      });
    }

    goToStep(0, true);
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
