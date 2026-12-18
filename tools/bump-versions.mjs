// Sube el ?v= de los recursos que han cambiado desde el último despliegue registrado
// (tools/asset-versions.json) en todas las páginas HTML. Uso: node tools/bump-versions.mjs 20261216a
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tag = process.argv[2];
if (!/^[A-Za-z0-9]+$/.test(tag || "")) { console.error("Uso: node tools/bump-versions.mjs <version>, p. ej. 20261216a"); process.exit(1); }
const state = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "asset-versions.json"), "utf8"));
const changed = [];
for (const [asset, prev] of Object.entries(state)) {
  const file = path.join(ROOT, asset);
  if (!fs.existsSync(file)) continue;
  const hash = crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 16);
  if (hash !== prev.hash && prev.v !== tag) changed.push({ asset, from: prev.v });
}
if (!changed.length) { console.log("Nada que subir: ningún recurso ha cambiado."); process.exit(0); }
const SKIP = new Set(["dist", "_backups", "deploy_pkg", "node_modules", ".wrangler", ".git", "tools", "reports", "docs"]);
let files = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name)); continue; }
    if (!e.name.endsWith(".html")) continue;
    const p = path.join(dir, e.name);
    const src = fs.readFileSync(p, "utf8");
    let out = src;
    for (const { asset } of changed) {
      const re = new RegExp(asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\?v=[A-Za-z0-9]+", "g");
      out = out.replace(re, asset + "?v=" + tag);
    }
    if (out !== src) { fs.writeFileSync(p, out); files++; }
  }
})(ROOT);
for (const c of changed) console.log(`${c.asset}: ${c.from} -> ${tag}`);
console.log(`${files} páginas actualizadas`);
