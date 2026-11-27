// Recomprime las fotos de assets/img (WebP) manteniendo nombre y proporciones. Idempotente: solo reescribe si ahorra ≥ 8 %.
// Uso: node tools/optimize-images.mjs [--dry] [--max 1600] [--quality 72] [--min-kb 150]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const val = (n, d) => (args.includes(n) ? Number(args[args.indexOf(n) + 1]) : d);
const MAX = val("--max", 1600), Q = val("--quality", 72), MIN_KB = val("--min-kb", 150), DRY = args.includes("--dry");
const SKIP = /(^|[\\/])(og|fonts)[\\/]|logo|favicon|hero/i; // el hero se trata aparte (necesita ≥ 1800 px de ancho)

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.webp$/i.test(e.name) && !SKIP.test(path.relative(ROOT, p))) files.push(p);
  }
})(path.join(ROOT, "assets", "img"));

let before = 0, after = 0, changed = 0;
for (const f of files) {
  const buf = fs.readFileSync(f);
  before += buf.length;
  if (buf.length < MIN_KB * 1024) { after += buf.length; continue; }
  const meta = await sharp(buf).metadata();
  let img = sharp(buf);
  const long = Math.max(meta.width, meta.height);
  if (long > MAX) img = img.resize({ width: meta.width >= meta.height ? MAX : undefined, height: meta.height > meta.width ? MAX : undefined, withoutEnlargement: true });
  const out = await img.webp({ quality: Q, effort: 5, smartSubsample: true }).toBuffer();
  if (out.length < buf.length * 0.92) {
    if (!DRY) fs.writeFileSync(f, out);
    after += out.length; changed++;
  } else after += buf.length;
}
console.log(`${files.length} imágenes revisadas, ${changed} recomprimidas: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB${DRY ? " (simulación)" : ""}`);
