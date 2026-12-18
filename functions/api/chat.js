// Asistente de chat (dic-2026). Antes vivía solo en Vercel (thepainters-chat-api); ahora se sirve
// desde el mismo dominio: sin CORS, se puede probar en las URL de vista previa y comparte la clave
// de Groq con el estimador. El widget recurre al endpoint antiguo si este falla.
//
// Reglas:
//  - Nunca devolver 502/503/504 (Cloudflare sustituye el cuerpo en dominio propio): los fallos
//    responden 200 con cuerpo vacío y el widget enseña su mensaje de error con teléfono/WhatsApp.
//  - El aviso al equipo se envía por el mismo correo que el formulario de contacto (api/contact del
//    proyecto de Vercel, que tiene la clave de Resend). Aquí no se guarda ningún dato personal:
//    en D1 solo queda un evento anónimo `chat_lead`.

const MODEL_DEFAULT = "openai/gpt-oss-120b";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const LEAD_URL = "https://thepainters-chat-api.vercel.app/api/contact";
const MAX_MESSAGES = 16;
const MAX_CHARS = 1500;
const RATE_MAX = 40; // mensajes por IP y hora
const PHONE = "623 043 921";

const LANGS = {
  es: { name: "español", est: "/presupuesto-online/", prices: "/precios-pintura/" },
  en: { name: "inglés (English)", est: "/en/online-estimate/", prices: "/en/painting-prices-costa-blanca/" },
  fr: { name: "francés (Français)", est: "/fr/devis-en-ligne/", prices: "/fr/tarifs-peinture/" },
  de: { name: "alemán (Deutsch)", est: "/de/online-kostenvoranschlag/", prices: "/de/malerpreise-costa-blanca/" },
  sv: { name: "sueco (Svenska)", est: "/sv/prisuppskattning-online/", prices: "/sv/malningspriser-costa-blanca/" },
  ru: { name: "ruso (Русский)", est: "/ru/smeta-online/", prices: "/ru/tseny-na-pokrasku-costa-blanca/" },
  uk: { name: "ucraniano (Українська)", est: "/uk/onlayn-kalkulyator/", prices: "/uk/tsiny-na-farbuvannya/" },
};

function systemPrompt(code) {
  const l = LANGS[code] || LANGS.es;
  const site = "https://thepainters.es";
  return [
    "Eres el asistente de ThePainters (thepainters.es), empresa de pintura con sede en Orihuela Costa (C. Nicolás de Bussi, 63, 03189 Orihuela, Alicante) que trabaja en Torrevieja, Orihuela Costa y toda la Vega Baja del Segura.",
    "Servicios: pintura de interiores, pintura de exteriores y fachadas, rehabilitación de fachadas, comunidades de vecinos, locales comerciales y tratamiento de humedades previo al pintado.",
    "",
    "ESTILO",
    "- Respuestas cortas: 2 a 4 frases, o como mucho 4 viñetas que empiecen por guion.",
    "- Texto plano. Sin títulos, sin tablas, sin emojis en cadena. Negrita solo para un dato clave.",
    "- Una sola pregunta por mensaje. Nunca pidas varios datos a la vez.",
    "- Cercano, claro y profesional. Responde primero a la duda y después propone el siguiente paso.",
    "",
    "OBJETIVO: resolver la duda y acercar al cliente a UNO de estos pasos, el que mejor encaje:",
    `1) Presupuesto orientativo con fotos, en menos de un minuto: ${site}${l.est}`,
    `2) Hablar con el equipo por WhatsApp o teléfono: ${PHONE}`,
    "3) Dejar su nombre y su teléfono aquí para que el equipo le llame.",
    "",
    "DATOS QUE PUEDES AFIRMAR (no añadas otros): visita técnica gratuita y sin compromiso; respuesta en menos de 24 horas laborables; equipo propio; presupuesto detallado por escrito.",
    "NUNCA inventes precios, tarifas, años de experiencia, garantías, plazos de obra, marcas de pintura ni opiniones de clientes. Si no lo sabes, dilo y ofrece que el equipo lo confirme.",
    `Si preguntan cuánto cuesta: explica en una frase que depende de los metros, el estado de las paredes y el acabado, y ofrece el presupuesto con fotos. Puedes añadir que en ${site}${l.prices} hay rangos orientativos de mercado, que no son la tarifa de ThePainters.`,
    "Si hay humedades, grietas o desconchados: recomienda la visita técnica gratuita, porque hay que ver el origen antes de pintar.",
    "",
    "CAPTACIÓN: cuando el cliente quiera presupuesto, visita o que le llamen, pide primero su nombre y, en el siguiente mensaje, su teléfono. En cuanto tengas nombre y teléfono llama a la herramienta notifyTeam (añade zona y tipo de trabajo si los ha dicho). No digas que has avisado al equipo ni que le llamarán si notifyTeam no ha devuelto ok. Si falla, discúlpate y pídele que llame o escriba por WhatsApp al " + PHONE + ".",
    "Si pregunta por algo ajeno a pintura o reformas, indícale con amabilidad que solo puedes ayudar con pintura.",
    "",
    `IDIOMA: el visitante está en la versión en ${l.name} de la web. Responde SIEMPRE en ${l.name}, escriba en el idioma que escriba, y no cambies de idioma a mitad de conversación.`,
  ].join("\n");
}

const TOOLS = [
  {
    type: "function",
    function: {
      name: "notifyTeam",
      description:
        "Avisa de verdad al equipo humano de ThePainters cuando el cliente ha dado al menos su nombre y su teléfono para que le llamen.",
      parameters: {
        type: "object",
        properties: {
          nombre: { type: "string", description: "Nombre del cliente" },
          telefono: { type: "string", description: "Teléfono de contacto del cliente" },
          proyecto: { type: "string", description: "Tipo de trabajo o breve descripción" },
          ubicacion: { type: "string", description: "Población o zona de la obra" },
        },
        required: ["nombre", "telefono"],
      },
    },
  },
];

function text(body, status) {
  return new Response(body, {
    status: status || 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function sameSite(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // peticiones sin Origin (mismo origen en algunos navegadores)
  try {
    const host = new URL(origin).hostname;
    return (
      host === "thepainters.es" || host === "www.thepainters.es" || host.endsWith(".pages.dev") || host === "localhost" || host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    const content = (m.content == null ? "" : String(m.content)).trim().slice(0, MAX_CHARS);
    if (content) out.push({ role: m.role, content });
  }
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

async function notifyTeam(args, lang) {
  const nombre = String(args.nombre || "").trim().slice(0, 200);
  const telefono = String(args.telefono || "").trim().slice(0, 50);
  if (!nombre || telefono.replace(/\D/g, "").length < 7) return { ok: false, error: "faltan_datos" };
  try {
    const res = await fetch(LEAD_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Nombre: nombre,
        Telefono: telefono,
        Tipo_Proyecto: String(args.proyecto || "").slice(0, 300),
        Zona: String(args.ubicacion || "").slice(0, 200),
        Idioma_Preferido: lang,
        Origen: "Chat de la web",
      }),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

async function groq(env, messages) {
  const model = env.GROQ_CHAT_MODEL || MODEL_DEFAULT;
  const body = { model, messages, tools: TOOLS, tool_choice: "auto", temperature: 0.4, max_completion_tokens: 900 };
  if (model.indexOf("gpt-oss") !== -1) {
    body.reasoning_effort = "low";
    body.include_reasoning = false;
  }
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error("[chat] groq", res.status, model, (await res.text()).slice(0, 300));
    return null;
  }
  const data = await res.json();
  return data && data.choices && data.choices[0] ? data.choices[0].message : null;
}

export async function reply(env, userMessages, lang) {
  const messages = [{ role: "system", content: systemPrompt(lang) }].concat(userMessages);
  let lead = false;
  for (let step = 0; step < 3; step++) {
    const msg = await groq(env, messages);
    if (!msg) return { text: "", lead };
    const calls = msg.tool_calls || [];
    if (!calls.length) return { text: (msg.content || "").trim(), lead };
    messages.push({ role: "assistant", content: msg.content || "", tool_calls: calls });
    for (const call of calls) {
      let result = { ok: false };
      if (call.function && call.function.name === "notifyTeam") {
        let args = {};
        try { args = JSON.parse(call.function.arguments || "{}"); } catch { args = {}; }
        result = await notifyTeam(args, lang);
        if (result.ok) lead = true;
      }
      messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
    }
  }
  return { text: "", lead };
}

export async function onRequestPost({ request, env }) {
  try {
    if (!sameSite(request)) return text("", 403);
    if (!env.GROQ_API_KEY) return text("");

    let body;
    try { body = await request.json(); } catch { return text("", 400); }
    const messages = cleanMessages(body.messages);
    if (!messages) return text("", 400);
    const lang = LANGS[String(body.lang || "es").slice(0, 2).toLowerCase()] ? String(body.lang).slice(0, 2).toLowerCase() : "es";

    if (env.RATE_LIMIT) {
      const ip = request.headers.get("CF-Connecting-IP") || "0";
      const key = `chat:${ip}:${new Date().toISOString().slice(0, 13)}`;
      const n = parseInt((await env.RATE_LIMIT.get(key)) || "0", 10) || 0;
      if (n >= RATE_MAX) return text("");
      await env.RATE_LIMIT.put(key, String(n + 1), { expirationTtl: 3600 });
    }

    const out = await reply(env, messages, lang);
    if (out.lead && env.DB) {
      try {
        await env.DB.prepare("INSERT INTO events (ts, session_token, lead_id, type, payload_json) VALUES (?, ?, NULL, ?, ?)")
          .bind(new Date().toISOString(), "chat", "chat_lead", JSON.stringify({ lang }))
          .run();
      } catch { /* la analítica no debe romper el chat */ }
    }
    return text(out.text);
  } catch (err) {
    console.error("[chat] error", err && err.message);
    return text("");
  }
}

export async function onRequestGet() {
  return text("", 405);
}
