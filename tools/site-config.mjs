// Configuración común de las herramientas: qué es sitio público y qué es interno.
// Una entrada de la raíz que no esté ni permitida ni denegada hace fallar build-dist (así nada se publica por descuido).
import fs from "node:fs";
import path from "node:path";

export const LANGS = ["en", "fr", "de", "sv", "ru", "uk"];

export const ALLOW_FILES = [
  "index.html", "404.html", "aviso-legal.html", "privacidad.html", "cookies.html",
  "main.js", "styles.css", "robots.txt", "sitemap.xml", "_redirects", "_headers",
  "9f7c47e0b0c11d2f7299937027394347.txt", // clave pública de IndexNow
];
export const ALLOW_DIRS = [
  "admin", "assets", "blog", "contacto", "lib", "precios-pintura", "preguntas-frecuentes",
  "presupuesto-online", "proyectos", "servicios", "simulador-de-color", "zonas", ...LANGS,
];
export const DENY = [
  "docs", "reports", "db", "config", "content", "deploy_pkg", "services", "tools", "functions",
  ".git", ".gitignore", ".dev.vars", ".wrangler", "node_modules", "wrangler.toml", "dist", "_backups", ".htaccess",
];

export function classifyRootEntry(name) {
  if (ALLOW_FILES.includes(name) || ALLOW_DIRS.includes(name)) return "allow";
  if (DENY.includes(name) || /\.md$/i.test(name)) return "deny";
  return "unknown";
}

const SKIP_EXT = /\.(md|map|zip|log)$/i;
const SKIP_NAME = /^(\.DS_Store|Thumbs\.db)$/i;

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_NAME.test(e.name) || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (!SKIP_EXT.test(e.name)) out.push(p);
  }
  return out;
}

// Rutas relativas (con /) de los ficheros HTML públicos de la raíz dada.
export function listPages(root) {
  const out = [];
  for (const name of fs.readdirSync(root)) {
    if (classifyRootEntry(name) !== "allow") continue;
    const p = path.join(root, name);
    if (fs.statSync(p).isDirectory()) {
      if (name === "assets" || name === "lib" || name === "admin") continue;
      for (const f of walk(p)) if (f.endsWith(".html")) out.push(path.relative(root, f).split(path.sep).join("/"));
    } else if (name.endsWith(".html")) out.push(name);
  }
  return out.sort();
}

export function isNoindex(html) {
  return /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
}
