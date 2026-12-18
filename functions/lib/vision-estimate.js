// Evaluación del estado del soporte para el presupuestador (A2), vía Groq.
// Primera integración de Groq en este proyecto — el chat del sitio vive aparte, en Vercel.
// Patrón de fetch/auth/reintentos portado de builders-sa/functions/lib/vision.js (ya probado en producción allí).
//
// Nota: la spec original pedía "una llamada por lote de fotos", pero el límite gratuito
// de Groq para este modelo de visión (8000 tokens/minuto) no admite 3-6 fotos a la vez en
// una sola petición (medido en producción: 3 fotos piden ~10800 tokens). Se analiza cada
// foto por separado (mismo patrón ya probado en builders-sa) y se combinan los resultados
// de forma determinista — más peticiones, pero cada una cabe cómodamente en el límite.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// Modelo por defecto (dic-2026). Groq retiró qwen/qwen3.6-27b el 14-09-2026 y el presupuestador
// estuvo tres meses devolviendo la estimación por defecto sin que nadie lo viera. Para cambiar de
// modelo sin tocar código: variable GROQ_VISION_MODEL en Cloudflare Pages.
const VISION_MODEL_DEFAULT = 'qwen/qwen3.8-27b';
function modeloVision(env) { return (env && env.GROQ_VISION_MODEL) || VISION_MODEL_DEFAULT; }

const VALORES = {
  surface_type: ['yeso_liso', 'gotele', 'ladrillo', 'monocapa', 'madera', 'metal', 'otro'],
  issues: ['humedad', 'fisuras', 'desconchados', 'moho', 'eflorescencias', 'grasa', 'pintura_previa_oscura'],
  prep_required: ['alisado', 'sellado', 'imprimacion', 'reparacion_puntual', 'lijado', 'tratamiento_humedad'],
};

const CLAVES_ESPERADAS = [
  'surface_type', 'condition', 'issues', 'prep_required',
  'access_difficulty', 'furniture_protection', 'estimated_coats',
  'confidence', 'notes_for_estimator',
];

const ORDEN_CONDICION = ['excelente', 'bueno', 'regular', 'malo'];
const ORDEN_ACCESO = ['baja', 'media', 'alta'];
const ORDEN_PROTECCION = ['ninguna', 'parcial', 'completa'];

function bytesToBase64(bytes) {
  const CHUNK_SIZE = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK_SIZE));
  }
  return btoa(binary);
}

function buildPrompt(declaredM2) {
  return `Eres un jefe de obra de una empresa de pintura en la Costa Blanca (España).
Analiza esta foto de un proyecto de pintura y devuelve SOLO un objeto JSON válido,
sin markdown, sin explicación, con este esquema exacto:

{
  "surface_type": "yeso_liso" | "gotele" | "ladrillo" | "monocapa" | "madera" | "metal" | "otro",
  "condition": "excelente" | "bueno" | "regular" | "malo",
  "issues": [ "humedad" | "fisuras" | "desconchados" | "moho" | "eflorescencias" | "grasa" | "pintura_previa_oscura" ],
  "prep_required": [ "alisado" | "sellado" | "imprimacion" | "reparacion_puntual" | "lijado" | "tratamiento_humedad" ],
  "access_difficulty": "baja" | "media" | "alta",
  "furniture_protection": "ninguna" | "parcial" | "completa",
  "estimated_coats": 2 | 3,
  "confidence": 0.0-1.0,
  "notes_for_estimator": "una frase, en español, para el jefe de obra",
  "area_plausible": true | false | null
}

Reglas: si la foto no permite juzgar algo, baja "confidence"; no inventes.
Si detectas humedad estructural o riesgo no evaluable por foto, incluye "humedad" en issues
y baja "confidence" por debajo de 0.5.

El cliente ha declarado ${declaredM2} m² de pared a pintar en total para todo el proyecto
(esta es solo una de varias fotos). Para "area_plausible": mira la foto y valora a ojo si esa
superficie total parece razonable para lo que se ve en esta estancia (usa el marco de una
puerta como referencia mental si aparece — una puerta española estándar mide 2,03 m de alto).
No midas en píxeles ni des una cifra: es un juicio visual aproximado. Si no hay ninguna
referencia de escala reconocible en la foto, responde null.`;
}

function cuerpoGroq(env, messages, maxTokens, temperature) {
  const model = modeloVision(env);
  const body = { model, max_completion_tokens: maxTokens, temperature, messages, response_format: { type: 'json_object' } };
  // qwen razona por defecto: sin esto gasta los tokens pensando y el JSON llega vacío o cortado.
  if (model.startsWith('qwen/')) { body.reasoning_effort = 'none'; body.reasoning_format = 'hidden'; }
  return body;
}

async function llamarGroq(env, messages, maxTokens, temperature, reintentos429 = 3) {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cuerpoGroq(env, messages, maxTokens, temperature)),
  });

  if ((res.status === 429 || res.status === 413) && reintentos429 > 0) {
    let detail = '';
    try { detail = await res.text(); } catch { /* ignore */ }
    const m = detail.match(/try again in ([\d.]+)s/i);
    const esperaMs = Math.min(m ? Math.ceil(parseFloat(m[1]) * 1000) + 500 : 8000, 20000);
    await new Promise(resolve => setTimeout(resolve, esperaMs));
    return llamarGroq(env, messages, maxTokens, temperature, reintentos429 - 1);
  }

  if (!res.ok) {
    let detail = '';
    try { detail = (await res.text()).slice(0, 500); } catch { /* ignore */ }
    // Visible con `wrangler pages deployment tail`: un modelo retirado no vuelve a pasar meses sin verse.
    console.error('[groq] error', res.status, modeloVision(env), detail.slice(0, 300));
    return { ok: false, status: res.status, detail };
  }
  const data = await res.json();
  return { ok: true, texto: data.choices?.[0]?.message?.content || '' };
}

function validarAssessment(json) {
  if (!json || typeof json !== 'object') return false;
  return CLAVES_ESPERADAS.every(k => k in json);
}

function estimacionPorDefecto() {
  return {
    surface_type: 'otro',
    condition: 'regular',
    issues: [],
    prep_required: [],
    access_difficulty: 'media',
    furniture_protection: 'ninguna',
    estimated_coats: 2,
    confidence: 0.3,
    notes_for_estimator: 'No se pudo evaluar automáticamente a partir de las fotos; estimación por defecto, requiere revisión antes de la visita técnica.',
    area_plausible: null,
  };
}

async function evaluarFoto(env, foto, declaredM2) {
  const base64 = bytesToBase64(new Uint8Array(foto.bytes));
  const content = [
    { type: 'text', text: buildPrompt(declaredM2) },
    { type: 'image_url', image_url: { url: `data:${foto.mime};base64,${base64}` } },
  ];

  let intento = await llamarGroq(env, [{ role: 'user', content }], 3000, 0.2);
  let parsed = null;
  let valido = false;
  if (intento.ok) {
    try { parsed = JSON.parse(intento.texto); valido = validarAssessment(parsed); } catch { valido = false; }
  }

  if (!valido) {
    intento = await llamarGroq(
      env,
      [
        { role: 'user', content },
        { role: 'assistant', content: intento.ok ? intento.texto : '{}' },
        { role: 'user', content: `Tu respuesta anterior no era un JSON válido con exactamente estas claves: ${CLAVES_ESPERADAS.join(', ')}, area_plausible. Responde de nuevo solo con el JSON correcto.` },
      ],
      3000,
      0.1
    );
    if (intento.ok) {
      try { parsed = JSON.parse(intento.texto); valido = validarAssessment(parsed); } catch { valido = false; }
    }
  }

  if (!valido) return { ...estimacionPorDefecto(), fallo: true };

  const lista = (v, permitidos) => (Array.isArray(v) ? v.filter(x => permitidos.includes(x)) : []);
  const uno = (v, permitidos, defecto) => (permitidos.includes(v) ? v : defecto);
  const conf = typeof parsed.confidence === 'number' ? Math.min(Math.max(parsed.confidence, 0), 1) : 0.3;
  return {
    surface_type: uno(parsed.surface_type, VALORES.surface_type, 'otro'),
    condition: uno(parsed.condition, ORDEN_CONDICION, 'regular'),
    issues: lista(parsed.issues, VALORES.issues),
    prep_required: lista(parsed.prep_required, VALORES.prep_required),
    access_difficulty: uno(parsed.access_difficulty, ORDEN_ACCESO, 'media'),
    furniture_protection: uno(parsed.furniture_protection, ORDEN_PROTECCION, 'ninguna'),
    estimated_coats: parsed.estimated_coats === 3 ? 3 : 2,
    confidence: conf,
    notes_for_estimator: parsed.notes_for_estimator || '',
    area_plausible: parsed.area_plausible ?? null,
  };
}

function peor(lista, orden) {
  var valores = lista.filter(function (v) { return orden.indexOf(v) !== -1; });
  if (!valores.length) return orden[0];
  return valores.reduce(function (a, b) { return orden.indexOf(b) > orden.indexOf(a) ? b : a; });
}

/** Combina las evaluaciones individuales de cada foto en una sola valoración del proyecto. */
function combinar(evaluaciones) {
  const issues = new Set();
  const prep = new Set();
  const notas = [];
  let areaPlausibleVistas = [];

  evaluaciones.forEach(e => {
    e.issues.forEach(i => issues.add(i));
    e.prep_required.forEach(p => prep.add(p));
    if (e.notes_for_estimator) notas.push(e.notes_for_estimator);
    if (e.area_plausible !== null && e.area_plausible !== undefined) areaPlausibleVistas.push(e.area_plausible);
  });

  const areaPlausible = areaPlausibleVistas.length === 0
    ? null
    : areaPlausibleVistas.some(v => v === false) ? false : true;

  return {
    surface_type: (evaluaciones.find(e => e.surface_type !== 'otro') || evaluaciones[0]).surface_type,
    condition: peor(evaluaciones.map(e => e.condition), ORDEN_CONDICION),
    issues: [...issues],
    prep_required: [...prep],
    access_difficulty: peor(evaluaciones.map(e => e.access_difficulty), ORDEN_ACCESO),
    furniture_protection: peor(evaluaciones.map(e => e.furniture_protection), ORDEN_PROTECCION),
    estimated_coats: Math.max(...evaluaciones.map(e => e.estimated_coats || 2)),
    confidence: evaluaciones.reduce((s, e) => s + e.confidence, 0) / evaluaciones.length,
    notes_for_estimator: notas.slice(0, 3).join(' '),
    area_plausible: areaPlausible,
  };
}

/**
 * @param {object} env
 * @param {Array<{bytes: ArrayBuffer, mime: string}>} fotos - 1 a 6 fotos del proyecto
 * @param {number} declaredM2 - m² de pared declarados por el cliente
 */
export async function evaluarProyecto(env, fotos, declaredM2) {
  if (!env.GROQ_API_KEY) return { ok: false, error: 'not_configured' };

  const evaluaciones = [];
  for (const foto of fotos) {
    evaluaciones.push(await evaluarFoto(env, foto, declaredM2));
  }

  // Si el modelo no ha podido leer NINGUNA foto (caída de Groq, modelo retirado…), no lo disfrazamos
  // de «hay que verlo en persona»: se avisa para que la respuesta al cliente sea honesta y accionable.
  const utiles = evaluaciones.filter(e => !e.fallo);
  if (utiles.length === 0) return { ok: false, error: 'vision_failed' };
  return { ok: true, assessment: combinar(utiles), fotosAnalizadas: utiles.length };
}
