// Comprueba dist/ antes de desplegar: nada interno, enlaces internos que resuelven, versiones ?v= y sitemap coherente.
// Uso: node tools/verify-dist.mjs   (código de salida 1 si hay errores)
import fs from "node:fs";
import crypto from "node:crypto";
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

// 2b) Versionado: un fichero con caché inmutable no puede cambiar sin subir su ?v=
// Estado en tools/asset-versions.json; se actualiza con --record tras un despliegue correcto.
const VERS = path.join(ROOT, "tools", "asset-versions.json");
const state = fs.existsSync(VERS) ? JSON.parse(fs.readFileSync(VERS, "utf8")) : {};
const seen = {};
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, "utf8");
  for (const m of html.matchAll(/(?:href|src)="(\/(?:main\.js|styles\.css|lib\/[^"?]+\.js))\?v=([A-Za-z0-9]+)"/g)) seen[m[1]] = seen[m[1]] || new Set(), seen[m[1]].add(m[2]);
}
const nextState = { ...state };
for (const [asset, versions] of Object.entries(seen)) {
  if (versions.size > 1) errors.push(`versiones mezcladas de ${asset}: ${[...versions].join(", ")}`);
  const v = [...versions][0];
  const hash = crypto.createHash("sha1").update(fs.readFileSync(path.join(DIST, asset))).digest("hex").slice(0, 16);
  const prev = state[asset];
  if (prev && prev.v === v && prev.hash !== hash) errors.push(`${asset} cambió pero sigue con ?v=${v}: sube la versión en las páginas`);
  nextState[asset] = { v, hash };
}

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
if (process.argv.includes("--record")) {
  fs.writeFileSync(VERS, JSON.stringify(nextState, null, 1) + "\n", "utf8");
  console.log("versiones registradas en tools/asset-versions.json");
}
console.log("OK: dist/ listo para desplegar.");
