// Comprueba dist/ antes de desplegar: nada interno, enlaces internos que resuelven, versiones ?v= y sitemap coherente.
// Uso: node tools/verify-dist.mjs   (código de salida 1 si hay errores)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DENY, walk, isNoindex } from "./site-config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
if (!fs.existsSync(DIST)) { console.error("No existe dist/. Ejecuta antes tools/build-dist.mjs"); process.exit(1); }

const errors = [], warns = [];

// 1) Nada interno
for (const name of fs.readdirSync(DIST)) {
  if (DENY.includes(name) || /\.md$/i.test(name)) errors.push(`interno en la raíz de dist: ${name}`);
}
const all = walk(DIST);
for (const f of all) {
  const rel = path.relative(DIST, f).split(path.sep).join("/");
  if (/\.(md|zip|map)$/i.test(rel)) errors.push(`fichero no público en dist: ${rel}`);
}
if (!fs.existsSync(path.join(DIST, "_redirects"))) errors.push("falta _redirects en dist");

// 2) Enlaces internos y versiones
const exists = (p) => fs.existsSync(path.join(DIST, p)) && fs.statSync(path.join(DIST, p)).isFile();
function resolves(u) {
  let p = u.split("#")[0].split("?")[0];
  if (!p.startsWith("/")) return true;
  if (/^\/(api|cdn-cgi)\//.test(p)) return true;
  p = decodeURIComponent(p).replace(/^\//, "");
  if (p === "" || p.endsWith("/")) return exists(p + "index.html");
  if (path.extname(p)) return exists(p) || exists(p.replace(/\.html$/, "") + "/index.html");
  return exists(p + ".html") || exists(p + "/index.html");
}
const broken = new Map();
const unversioned = new Set();
const htmlFiles = all.filter((f) => f.endsWith(".html"));
for (const f of htmlFiles) {
  const rel = path.relative(DIST, f).split(path.sep).join("/");
  const html = fs.readFileSync(f, "utf8");
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const u = m[1];
    if (u.startsWith("//")) continue;
    if (!resolves(u)) { if (!broken.has(u)) broken.set(u, rel); }
    if (/^\/(main\.js|styles\.css|lib\/[^"?]+\.js)(?!\?v=)/.test(u) && !/\?v=/.test(u)) unversioned.add(u);
  }
}
for (const [u, from] of broken) errors.push(`enlace roto: ${u} (en ${from})`);
for (const u of unversioned) warns.push(`recurso sin ?v= (no apto para caché inmutable): ${u}`);

// 3) Sitemap coherente
const smPath = path.join(DIST, "sitemap.xml");
if (fs.existsSync(smPath)) {
  const sm = fs.readFileSync(smPath, "utf8");
  const locs = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    const p = loc.replace("https://thepainters.es", "") || "/";
    const file = p.endsWith("/") ? path.join(DIST, p, "index.html") : path.join(DIST, p + ".html");
    if (!fs.existsSync(file)) { errors.push(`sitemap: ${loc} no existe en dist`); continue; }
    const html = fs.readFileSync(file, "utf8");
    if (isNoindex(html)) errors.push(`sitemap: ${loc} es noindex`);
    const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (canon !== loc) errors.push(`sitemap: ${loc} difiere de su canonical (${canon})`);
  }
  console.log(`sitemap: ${locs.length} URLs revisadas`);
} else errors.push("falta sitemap.xml en dist");

console.log(`dist/: ${all.length} ficheros, ${htmlFiles.length} páginas HTML`);
for (const w of warns) console.log("AVISO  " + w);
for (const e of errors) console.log("ERROR  " + e);
if (errors.length) { console.log(`\n${errors.length} error(es). No desplegar.`); process.exit(1); }
console.log("OK: dist/ listo para desplegar.");
