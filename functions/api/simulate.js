import palette from "../../assets/data/palette.json";

const RATE_LIMIT_MAX = 6;
const RATE_LIMIT_WINDOW_SECONDS = 86400;

function getCookie(request, name) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function logEvent(env, { sessionToken, leadId, type, payload }) {
  await env.DB.prepare(
    "INSERT INTO events (ts, session_token, lead_id, type, payload_json) VALUES (?, ?, ?, ?, ?)"
  ).bind(new Date().toISOString(), sessionToken, leadId || null, type, JSON.stringify(payload || {})).run();
}

export async function onRequestPost(context) {
  try {
    return await handle(context);
  } catch (e) {
    // Ver nota más abajo: nunca 5xx en este dominio, Cloudflare sustituye el body.
    return new Response(JSON.stringify({ ok: false, error: "Error interno. Inténtalo de nuevo." }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
}

async function handle(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: "Cuerpo de la petición inválido." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { photoId, colorId, surface } = body;
  if (!photoId || !colorId || !surface) {
    return new Response(JSON.stringify({ ok: false, error: "Faltan datos (photoId, colorId, surface)." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const sessionToken = getCookie(request, "tp_session") || "sess_anon";

  const rlKey = `rl:simulate:${sessionToken}`;
  const currentRaw = await env.RATE_LIMIT.get(rlKey);
  const current = currentRaw ? parseInt(currentRaw, 10) : 0;
  if (current >= RATE_LIMIT_MAX) {
    return new Response(
      JSON.stringify({ ok: false, error: "Has alcanzado el límite de simulaciones por hoy. Inténtalo de nuevo mañana." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const color = palette.colors.find((c) => c.id === colorId);
  if (!color) {
    return new Response(JSON.stringify({ ok: false, error: "Color no reconocido." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
  if (!color.surfaces.includes(surface)) {
    return new Response(JSON.stringify({ ok: false, error: "Ese color no está disponible para este tipo de superficie." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const photoRow = await env.DB.prepare("SELECT r2_key FROM photos WHERE id = ?").bind(photoId).first();
  if (!photoRow) {
    return new Response(JSON.stringify({ ok: false, error: "No encontramos esa foto. Súbela de nuevo." }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const photoObj = await env.PHOTOS.get(photoRow.r2_key);
  if (!photoObj) {
    return new Response(JSON.stringify({ ok: false, error: "No encontramos esa foto. Súbela de nuevo." }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }
  const photoBytes = await photoObj.arrayBuffer();

  const maskKey = `masks/${photoId}-${surface}.png`;
  const maskObj = await env.PHOTOS.get(maskKey);
  const maskBytes = maskObj ? await maskObj.arrayBuffer() : null;

  const form = new FormData();
  form.append("photo", new Blob([photoBytes]), "photo.jpg");
  form.append("surface", surface);
  form.append("target_l", String(color.lab[0]));
  form.append("target_a", String(color.lab[1]));
  form.append("target_b", String(color.lab[2]));
  if (maskBytes) form.append("mask", new Blob([maskBytes]), "mask.png");

  let cvResult;
  try {
    if (!env.CV_SERVICE_URL || !/^https?:\/\//.test(env.CV_SERVICE_URL)) {
      throw new Error("CV_SERVICE_URL no configurada");
    }
    const cvResponse = await fetch(`${env.CV_SERVICE_URL}/simulate`, { method: "POST", body: form });
    cvResult = await cvResponse.json();
  } catch (e) {
    // Nunca devolver 502/503/504: Cloudflare intercepta esos códigos en el dominio
    // personalizado y los sustituye por su propia página de error genérica, incluso
    // cuando el Worker sí devuelve un body JSON válido. 200 con ok:false es el
    // resultado de negocio correcto aquí (servicio de IA no disponible), no un error HTTP.
    return new Response(
      JSON.stringify({ ok: false, error: "El simulador no está disponible ahora mismo. Inténtalo en unos minutos." }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  await env.RATE_LIMIT.put(rlKey, String(current + 1), { expirationTtl: RATE_LIMIT_WINDOW_SECONDS });

  if (!cvResult.ok) {
    await logEvent(env, {
      sessionToken,
      type: "simulation_suppressed",
      payload: { photoId, colorId, confidence: cvResult.confidence },
    });
    return new Response(
      JSON.stringify({
        ok: true,
        resultUrl: null,
        confidence: cvResult.confidence || "low",
        message: cvResult.message || "No hemos podido procesar esta foto con suficiente confianza.",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  if (cvResult.mask_png_base64) {
    await env.PHOTOS.put(maskKey, base64ToArrayBuffer(cvResult.mask_png_base64), {
      httpMetadata: { contentType: "image/png" },
    });
  }

  const resultKey = `results/${photoId}-${colorId}-${surface}.webp`;
  await env.PHOTOS.put(resultKey, base64ToArrayBuffer(cvResult.result_webp_base64), {
    httpMetadata: { contentType: "image/webp" },
  });

  await logEvent(env, {
    sessionToken,
    type: "simulation_rendered",
    payload: { photoId, colorId, surface, cached: !!maskBytes, confidence: cvResult.confidence },
  });

  return new Response(
    JSON.stringify({
      ok: true,
      resultUrl: `/api/media/${resultKey}`,
      maskArea: cvResult.mask_area,
      confidence: cvResult.confidence || "high",
      cached: !!maskBytes,
      message: null,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

// Despertar el servicio de simulación (Render lo duerme tras un rato sin uso). Nunca falla de cara al cliente.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  let warm = false;
  if (url.searchParams.get("warm") === "1" && env.CV_SERVICE_URL && /^https?:\/\//.test(env.CV_SERVICE_URL)) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 25000);
      const res = await fetch(`${env.CV_SERVICE_URL}/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      warm = res.ok;
    } catch (e) { warm = false; }
  }
  return new Response(JSON.stringify({ ok: true, warm }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
