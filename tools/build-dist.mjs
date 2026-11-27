// Construye dist/ copiando SOLO lo público (lista de permitidos). Una entrada nueva de la raíz que no esté
// clasificada en site-config.mjs hace fallar el build: nada se publica por descuido (SEC-1).
// Uso: node tools/build-dist.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyRootEntry } from "./site-config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
if (path.basename(DIST) !== "dist" || path.dirname(DIST) !== ROOT) throw new Error("ruta de dist inesperada");

const SKIP_EXT = /\.(md|map|zip|log)$/i;
const SKIP_NAME = /^(\.DS_Store|Thumbs\.db|_report\.json)$/i;

const unknown = [];
const entries = fs.readdirSync(ROOT);
for (const name of entries) if (classifyRootEntry(name) === "unknown") unknown.push(name);
if (unknown.length) {
  console.error("ENTRADAS SIN CLASIFICAR en la raíz (decide si son públicas o internas en tools/site-config.mjs):");
  for (const u of unknown) console.error("  - " + u);
  process.exit(1);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);

let files = 0, bytes = 0;
function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const e of fs.readdirSync(src)) {
      if (e === "node_modules" || SKIP_NAME.test(e) || SKIP_EXT.test(e)) continue;
      copy(path.join(src, e), path.join(dst, e));
    }
  } else {
    fs.copyFileSync(src, dst);
    files++; bytes += st.size;
  }
}

for (const name of entries) {
  if (classifyRootEntry(name) !== "allow") continue;
  copy(path.join(ROOT, name), path.join(DIST, name));
}
console.log(`dist/ construido: ${files} ficheros, ${(bytes / 1048576).toFixed(1)} MB`);
