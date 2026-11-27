const SUPPORTED = ["es", "en", "fr", "de", "sv"];
const PATHS = { en: "/en/", fr: "/fr/", de: "/de/", sv: "/sv/" };
const BOT_RE = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|ahrefs|semrush|mj12bot|lighthouse|pagespeed|google-extended|chatgpt-user|anthropic-ai|claude-user|claude-web|cohere-ai|perplexity|meta-externalagent|diffbot|youbot/i;
const BLOCKED_PATH_RE = /^\/(wrangler\.toml|db\/|docs\/|reports\/|config\/|content\/|deploy_pkg\/|services\/|tools\/|\.gitignore|\.wrangler\/|(DECISIONS|PROGRESS|PENDIENTE-CHRISTIAN)\.md|TRANSLATION-[A-Za-z-]+\.md)/i;

function pickLanguage(request) {
  const cookie = request.headers.get("cookie") || "";
  const cookieMatch = cookie.match(/(?:^|;\s*)tp_lang=([a-z]{2})/i);
  if (cookieMatch && SUPPORTED.includes(cookieMatch[1].toLowerCase())) {
    return { lang: cookieMatch[1].toLowerCase(), fromCookie: true };
  }

  const acceptLanguage = request.headers.get("accept-language") || "";
  const langs = acceptLanguage
    .split(",")
    .map((part) => part.trim().split(";")[0].slice(0, 2).toLowerCase())
    .filter(Boolean);

  const detected = langs.find((code) => SUPPORTED.includes(code));
  return { lang: detected || "en", fromCookie: false };
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  if (BLOCKED_PATH_RE.test(url.pathname)) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  if (url.pathname !== "/" && url.pathname !== "/index.html") {
    return next();
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (BOT_RE.test(userAgent)) {
    return next();
  }

  const { lang, fromCookie } = pickLanguage(request);

  if (lang === "es" || !PATHS[lang]) {
    return next();
  }

  const redirectUrl = new URL(PATHS[lang], url.origin);
  const headers = new Headers({ Location: redirectUrl.toString() });
  if (!fromCookie) {
    headers.append(
      "Set-Cookie",
      `tp_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`
    );
  }
  return new Response(null, { status: 302, headers: headers });
}
