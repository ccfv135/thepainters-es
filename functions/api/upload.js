import { stripMetadata } from "./_lib/strip-metadata.js";

const MAX_BYTES = 12 * 1024 * 1024;
const RETENTION_DAYS = 90;
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_SECONDS = 86400;

function detectMime(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47 &&
    bytes[4] === 0x0D && bytes[5] === 0x0A && bytes[6] === 0x1A && bytes[7] === 0x0A
  ) return "image/png";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return "image/webp";
  return null;
}

function getCookie(request, name) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[1]) : null;
}

async function logEvent(env, { sessionToken, leadId, type, payload }) {
  await env.DB.prepare(
    "INSERT INTO events (ts, session_token, lead_id, type, payload_json) VALUES (?, ?, ?, ?, ?)"
  ).bind(new Date().toISOString(), sessionToken, leadId || null, type, JSON.stringify(payload || {})).run();
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let sessionToken = getCookie(request, "tp_session");
  const isNewSession = !sessionToken;
  if (!sessionToken) sessionToken = "sess_" + crypto.randomUUID();

  function respond(status, body) {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (isNewSession) {
      headers.append("Set-Cookie", `tp_session=${sessionToken}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`);
    }
    return new Response(JSON.stringify(body), { status, headers });
  }

  const rlKey = `rl:upload:${sessionToken}`;
  const currentRaw = await env.RATE_LIMIT.get(rlKey);
  const current = currentRaw ? parseInt(currentRaw, 10) : 0;
  if (current >= RATE_LIMIT_MAX) {
    return respond(429, { ok: false, error: "Has alcanzado el límite de subidas por hoy. Inténtalo de nuevo mañana." });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch (e) {
    return respond(400, { ok: false, error: "No se ha podido leer el archivo enviado." });
  }

  const file = formData.get("photo");
  if (!file || typeof file === "string") {
    return respond(400, { ok: false, error: 'Falta la foto (campo "photo").' });
  }
  if (file.size > MAX_BYTES) {
    return respond(400, { ok: false, error: "La foto pesa demasiado (máximo 12 MB)." });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(bytes);
  if (!mime) {
    return respond(400, { ok: false, error: "Formato no admitido. Sube una foto en JPEG, PNG o WebP." });
  }

  let cleaned;
  try {
    cleaned = stripMetadata(bytes, mime);
  } catch (e) {
    return respond(400, { ok: false, error: "La foto parece dañada o corrupta." });
  }

  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
  const photoId = "ph_" + crypto.randomUUID();
  const r2Key = `photos/${photoId}.${ext}`;

  await env.PHOTOS.put(r2Key, cleaned, { httpMetadata: { contentType: mime } });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + RETENTION_DAYS * 86400 * 1000);
  const trainingConsent = formData.get("trainingConsent") === "true" ? 1 : 0;

  await env.DB.prepare(
    "INSERT INTO photos (id, lead_id, r2_key, kind, created_at, expires_at, training_consent) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(photoId, null, r2Key, "original", now.toISOString(), expiresAt.toISOString(), trainingConsent).run();

  await logEvent(env, { sessionToken, type: "photo_uploaded", payload: { photoId, mime, size: cleaned.length } });

  await env.RATE_LIMIT.put(rlKey, String(current + 1), { expirationTtl: RATE_LIMIT_WINDOW_SECONDS });

  return respond(200, { ok: true, photoId });
}
