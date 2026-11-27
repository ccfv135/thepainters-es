// Genera sitemap.xml a partir de las propias páginas (IDX-1): solo URLs indexables, con hreflang leído de cada página
// y lastmod basado en cambios REALES del contenido visible (hash del <main>), no en la fecha del commit.
// Estado en tools/lastmod-state.json. Uso: node tools/build-sitemap.mjs [--seed-from <rev>] [--dry]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { listPages, isNoindex } from "./site-config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STATE = path.join(ROOT, "tools", "lastmod-state.json");
const args = process.argv.slice(2);
const seedRev = args.includes("--seed-from") ? args[args.indexOf("--seed-from") + 1] : null;
const dry = args.includes("--dry");
const today = new Date().toISOString().slice(0, 10);

function mainHash(html) {
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [html])[0];
  const text = main.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ").trim();
  return crypto.createHash("sha1").update(text).digest("hex").slice(0, 16);
}

// sitemap actual: orden y lastmod previos
const oldSm = fs.existsSync(path.join(ROOT, "sitemap.xml")) ? fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8") : "";
const oldOrder = [], oldLastmod = {};
for (const m of oldSm.matchAll(/<url>\s*<loc>(.*?)<\/loc>(?:\s*<lastmod>(.*?)<\/lastmod>)?/g)) { oldOrder.push(m[1]); if (m[2]) oldLastmod[m[1]] = m[2]; }

const pages = {};
for (const rel of listPages(ROOT)) {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (isNoindex(html)) continue;
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (!canon) continue;
  const hrefs = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  pages[canon] = { rel, hash: mainHash(html), hrefs };
}

let state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : null;
if (!state) {
  state = {};
  for (const [url, p] of Object.entries(pages)) {
    let h = p.hash;
    if (seedRev) {
      try {
        const old = execFileSync("git", ["show", `${seedRev}:${p.rel}`], { cwd: ROOT, maxBuffer: 20 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8");
        h = mainHash(old);
      } catch { /* página nueva desde esa revisión */ }
    }
    state[url] = { hash: h, lastmod: oldLastmod[url] || today };
  }
}

let changed = 0;
for (const [url, p] of Object.entries(pages)) {
  const s = state[url];
  if (!s) { state[url] = { hash: p.hash, lastmod: today }; changed++; continue; }
  if (s.hash !== p.hash) { s.hash = p.hash; s.lastmod = today; changed++; }
}
for (const url of Object.keys(state)) if (!pages[url]) delete state[url];

const urls = [...oldOrder.filter((u) => pages[u]), ...Object.keys(pages).filter((u) => !oldOrder.includes(u)).sort()];
const lines = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
for (const u of urls) {
  const p = pages[u];
  lines.push("<url>", `  <loc>${u}</loc>`, `  <lastmod>${state[u].lastmod}</lastmod>`);
  for (const [l, h] of p.hrefs) lines.push(`  <xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`);
  lines.push("</url>");
}
lines.push("</urlset>", "");

const distinct = new Set(urls.map((u) => state[u].lastmod)).size;
console.log(`sitemap: ${urls.length} URLs · ${changed} con contenido nuevo/cambiado · ${distinct} fechas lastmod distintas`);
if (!dry) {
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), lines.join("\n"), "utf8");
  fs.writeFileSync(STATE, JSON.stringify(state, null, 1) + "\n", "utf8");
}
