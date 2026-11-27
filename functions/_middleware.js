// Bloquea rutas internas que nunca deben servirse. Sin redirecciones por idioma:
// la sugerencia de idioma la hace lib/lang-suggest.js en el navegador (INT-1).
const BLOCKED_PATH_RE = /^\/(wrangler\.toml|db\/|docs\/|reports\/|config\/|content\/|deploy_pkg\/|services\/|tools\/|\.gitignore|\.wrangler\/|(DECISIONS|PROGRESS|PENDIENTE-CHRISTIAN)\.md|TRANSLATION-[A-Za-z-]+\.md)/i;

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  if (BLOCKED_PATH_RE.test(url.pathname)) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  return next();
}
