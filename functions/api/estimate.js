import pricingConfig from '../../config/pricing.json';
import palette from '../../assets/data/palette.json';
import { calcularPresupuesto, derivarSuperficiePared } from '../lib/pricing.js';
import { evaluarProyecto } from '../lib/vision-estimate.js';

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_SECONDS = 86400;
// 1 foto basta para una estimación (antes 3: en nov-2026 hubo 10 subidas de foto y solo 2 presupuestos terminados).
const MIN_PHOTOS = 1;
const MAX_PHOTOS = 6;

const PROJECT_TYPES = ['interior_home', 'facade', 'community', 'commercial', 'integral', 'other'];
const SURFACE_TYPE_BY_PROJECT = {
  interior_home: 'interior_wall',
  facade: 'facade',
  community: 'interior_wall',
  commercial: 'interior_wall',
  integral: 'interior_wall',
  other: 'interior_wall',
};

function getCookie(request, name) {
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[1]) : null;
}

async function logEvent(env, { sessionToken, leadId, type, payload }) {
  await env.DB.prepare(
    'INSERT INTO events (ts, session_token, lead_id, type, payload_json) VALUES (?, ?, ?, ?, ?)'
  ).bind(new Date().toISOString(), sessionToken, leadId || null, type, JSON.stringify(payload || {})).run();
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function onRequestPost(context) {
  try {
    return await handle(context);
  } catch (e) {
    // Nunca 5xx en este dominio: Cloudflare sustituye el body en thepainters.es (ver simulate.js).
    return jsonResponse({ ok: false, error: 'Error interno. Inténtalo de nuevo.' }, 200);
  }
}

async function handle({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Cuerpo de la petición inválido.' }, 400);
  }

  const { projectType, surfaces, photoIds, postalCode, occupied, colorId } = body;

  if (!PROJECT_TYPES.includes(projectType)) {
    return jsonResponse({ ok: false, error: 'Tipo de proyecto no reconocido.' }, 400);
  }
  if (!surfaces || typeof surfaces !== 'object') {
    return jsonResponse({ ok: false, error: 'Falta la superficie declarada.' }, 400);
  }
  if (!Array.isArray(photoIds) || photoIds.length < MIN_PHOTOS || photoIds.length > MAX_PHOTOS) {
    return jsonResponse({ ok: false, error: `Sube entre ${MIN_PHOTOS} y ${MAX_PHOTOS} fotos.` }, 400);
  }
  if (!postalCode || !/^\d{5}$/.test(String(postalCode))) {
    return jsonResponse({ ok: false, error: 'Código postal no válido.' }, 400);
  }

  let surfaceM2, assumptions;
  try {
    ({ surfaceM2, assumptions } = derivarSuperficiePared(surfaces));
  } catch (e) {
    return jsonResponse({ ok: false, error: 'No se pudo interpretar la superficie declarada.' }, 400);
  }

  if (colorId) {
    const color = palette.colors.find(c => c.id === colorId);
    if (!color) return jsonResponse({ ok: false, error: 'Color no reconocido.' }, 400);
  }

  const sessionToken = getCookie(request, 'tp_session') || 'sess_anon';

  const rlKey = `rl:estimate:${sessionToken}`;
  const currentRaw = await env.RATE_LIMIT.get(rlKey);
  const current = currentRaw ? parseInt(currentRaw, 10) : 0;
  if (current >= RATE_LIMIT_MAX) {
    return jsonResponse({ ok: false, code: 'rate_limit', error: 'Has alcanzado el límite de estimaciones de hoy. Inténtalo mañana o contacta directamente.' }, 429);
  }

  const fotos = [];
  for (const photoId of photoIds) {
    const photoRow = await env.DB.prepare('SELECT r2_key FROM photos WHERE id = ?').bind(photoId).first();
    if (!photoRow) return jsonResponse({ ok: false, error: 'No encontramos una de las fotos. Súbelas de nuevo.' }, 404);
    const photoObj = await env.PHOTOS.get(photoRow.r2_key);
    if (!photoObj) return jsonResponse({ ok: false, error: 'No encontramos una de las fotos. Súbelas de nuevo.' }, 404);
    const mime = photoObj.httpMetadata?.contentType || 'image/jpeg';
    fotos.push({ bytes: await photoObj.arrayBuffer(), mime });
  }

  if (!env.GROQ_API_KEY) {
    return jsonResponse({ ok: false, error: 'El presupuestador no está disponible ahora mismo. Inténtalo en unos minutos.' }, 200);
  }

  let evaluacion;
  try {
    evaluacion = await evaluarProyecto(env, fotos, surfaceM2);
  } catch (e) {
    evaluacion = { ok: false };
  }

  if (!evaluacion.ok) {
    // Fallo del análisis (no del cliente): no consume intento y queda registrado para verlo en D1.
    try {
      await logEvent(env, { sessionToken, type: 'estimate_failed', payload: { projectType, surfaceM2, reason: evaluacion.error || 'exception', photos: photoIds.length } });
    } catch { /* el registro nunca rompe la respuesta */ }
    return jsonResponse({ ok: false, code: 'vision_failed', error: 'El presupuestador no está disponible ahora mismo. Inténtalo en unos minutos.' }, 200);
  }

  await env.RATE_LIMIT.put(rlKey, String(current + 1), { expirationTtl: RATE_LIMIT_WINDOW_SECONDS });

  const surfaceType = SURFACE_TYPE_BY_PROJECT[projectType];
  const resultado = calcularPresupuesto(
    { surfaceType, surfaceM2, occupied: Boolean(occupied), postalCode: String(postalCode) },
    evaluacion.assessment,
    pricingConfig
  );

  const estimateId = 'est_' + crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO estimates (id, lead_id, created_at, pricing_version, input_json, assessment_json, range_min, range_max, confidence, show_price, flags_json)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    estimateId,
    new Date().toISOString(),
    resultado.pricingVersion,
    JSON.stringify(body),
    JSON.stringify(evaluacion.assessment),
    resultado.rangeMin,
    resultado.rangeMax,
    evaluacion.assessment.confidence,
    resultado.showPrice ? 1 : 0,
    JSON.stringify(resultado.flags)
  ).run();

  await logEvent(env, {
    sessionToken,
    type: resultado.showPrice ? 'estimate_shown' : 'estimate_suppressed',
    payload: { estimateId, projectType, surfaceM2, confidence: evaluacion.assessment.confidence, flags: resultado.flags },
  });

  if (!resultado.showPrice) {
    return jsonResponse({
      ok: true,
      estimateId,
      showPrice: false,
      message: 'Con lo que vemos en las fotos, esto necesita que lo veamos en persona antes de dar cualquier cifra. Te ofrecemos una visita técnica gratuita, sin compromiso.',
      assessment: evaluacion.assessment,
      confidence: evaluacion.assessment.confidence,
      surfaceM2,
      nextStep: 'book_visit',
    }, 200);
  }

  return jsonResponse({
    ok: true,
    estimateId,
    showPrice: true,
    rangeMin: resultado.rangeMin,
    rangeMax: resultado.rangeMax,
    vatIncluded: true,
    breakdown: resultado.breakdown,
    assessment: evaluacion.assessment,
    assumptions,
    surfaceM2,
    confidence: evaluacion.assessment.confidence,
    disclaimer: 'Estimación orientativa, no vinculante. El precio final se confirma en la visita técnica gratuita.',
    nextStep: 'book_visit',
  }, 200);
}

export async function onRequestGet() {
  return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405);
}
