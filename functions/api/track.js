// Registro mínimo de eventos, sin cookies de terceros ni analítica externa.
// Reutiliza la tabla `events` ya existente (misma usada por upload.js/simulate.js/estimate.js).
// Nunca debe romper la experiencia del usuario: cualquier fallo aquí responde ok:true igualmente.

const VALID_TYPES = new Set([
  "form_submit",
  "whatsapp_click",
  "phone_click",
  "simulator_complete",
  "estimator_complete",
  "calcom_click",
  // dic-2026: embudo de las herramientas con IA y del menú/botón flotante
  "estimator_step",
  "estimator_whatsapp",
  "chat_open",
  "chat_message",
  "chat_cta",
  "dock_open",
  "dock_click",
  "menu_open",
]);

function getCookie(request, name) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export async function onRequestPost({ request, env }) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: "invalid_body" }, 400);
    }

    const type = (body.type || "").toString();
    if (!VALID_TYPES.has(type)) {
      return jsonResponse({ ok: false, error: "invalid_type" }, 400);
    }

    if (env.DB) {
      const sessionToken = getCookie(request, "tp_session") || getCookie(request, "tp_lang") || "anon";
      await env.DB.prepare(
        "INSERT INTO events (ts, session_token, lead_id, type, payload_json) VALUES (?, ?, NULL, ?, ?)"
      )
        .bind(new Date().toISOString(), sessionToken, type, JSON.stringify(body.payload || {}))
        .run();
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    // La analítica nunca debe tumbar el flujo principal del sitio.
    return jsonResponse({ ok: true }, 200);
  }
}

export async function onRequestGet() {
  return jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
}
