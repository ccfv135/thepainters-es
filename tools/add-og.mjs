// Inserta Open Graph y Twitter Card en las páginas indexables (idempotente).
// Uso: node tools/add-og.mjs [--root <dir>] [--force-images] [--dry]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { LANGS, listPages, isNoindex } from "./site-config.mjs";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const ROOT = path.resolve(val("--root", path.join(path.dirname(fileURLToPath(import.meta.url)), "..")));
const OG_DIR = path.join(ROOT, "assets", "img", "og");
const SITE = "https://thepainters.es";

const LOCALE = { es: "es_ES", en: "en_GB", fr: "fr_FR", de: "de_DE", sv: "sv_SE", ru: "ru_RU", uk: "uk_UA" };
const PROJECT_DIRS = ["proyectos", "projects", "projets", "projekte", "projekt", "proekty"];
const ZONE_DIRS = ["zonas", "areas", "zones", "gebiete", "omraden", "raiony", "rayony"];
const SERVICE_DIRS = ["servicios", "services", "leistungen", "tjanster", "uslugi", "poslugy"];

const esc = (s) => s.replace(/"/g, "&quot;");

async function makeCard(outFile, srcFile, crop) {
  if (fs.existsSync(outFile) && !flag("--force-images")) return;
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const meta = await sharp(srcFile).metadata();
  const targetH = Math.round(meta.width / (1200 / 630));
  const top = Math.max(0, Math.min(meta.height - targetH, Math.round((crop ?? 0.35) * meta.height - targetH / 2)));
  const base = sharp(srcFile).extract({ left: 0, top, width: meta.width, height: Math.min(targetH, meta.height) }).resize(1200, 630);
  const logo = await sharp(path.join(ROOT, "assets", "img", "logo-full.webp")).resize({ height: 70 }).png().toBuffer();
  const lm = await sharp(logo).metadata();
  const plate = await sharp({ create: { width: lm.width + 56, height: 104, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0.9 } } }).png().toBuffer();
  await base
    .composite([{ input: plate, left: 40, top: 630 - 104 - 36 }, { input: logo, left: 40 + 28, top: 630 - 104 - 36 + 17 }])
    .jpeg({ quality: 76, mozjpeg: true })
    .toFile(outFile);
}

function kindOf(rel, html) {
  const segs = rel.split("/");
  const rest = LANGS.includes(segs[0]) ? segs.slice(1) : segs;
  if (rest[0] === "blog") return { kind: "blog" };
  if (PROJECT_DIRS.includes(rest[0]) && rest.length >= 3) {
    const m = html.match(/assets\/img\/proyectos\/([^/"']+)\/(foto-\d+\.webp)/);
    return m ? { kind: "proyecto", folder: m[1], photo: m[2] } : { kind: "home" };
  }
  if (ZONE_DIRS.includes(rest[0])) return { kind: "zona" };
  if (SERVICE_DIRS.includes(rest[0])) return { kind: "servicio" };
  return { kind: "home" };
}

const SRC = {
  home: ["hero.webp", 0.42], blog: ["hero.webp", 0.5], zona: ["hero.webp", 0.58], servicio: ["gallery-4.webp", 0.5],
};

let done = 0, skipped = 0;
const pages = listPages(ROOT);
for (const rel of pages) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, "utf8");
  if (isNoindex(html) || /property="og:title"/.test(html)) { skipped++; continue; }
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  if (!canon || !title) { console.log("sin canonical/título:", rel); continue; }
  const segs = rel.split("/");
  const lang = LANGS.includes(segs[0]) ? segs[0] : "es";
  const k = kindOf(rel, html);

  let imgName;
  if (k.kind === "proyecto") {
    imgName = `proyecto-${k.folder}.jpg`;
    await makeCard(path.join(OG_DIR, imgName), path.join(ROOT, "assets", "img", "proyectos", k.folder, k.photo), 0.5);
  } else {
    const [src, crop] = SRC[k.kind];
    imgName = `${k.kind}.jpg`;
    await makeCard(path.join(OG_DIR, imgName), path.join(ROOT, "assets", "img", src), crop);
  }

  const ogTitle = esc(title.replace(/\s*\|\s*[^|]*ThePainters\s*$/, "").trim());
  const alt = LANGS.concat("es").filter((l) => l !== lang);
  const tags = [
    `<meta property="og:type" content="${k.kind === "blog" && !/\/blog\/$/.test(canon) ? "article" : "website"}">`,
    `<meta property="og:site_name" content="ThePainters">`,
    `<meta property="og:title" content="${ogTitle}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${canon}">`,
    `<meta property="og:image" content="${SITE}/assets/img/og/${imgName}">`,
    `<meta property="og:image:type" content="image/jpeg">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${ogTitle}">`,
    `<meta property="og:locale" content="${LOCALE[lang]}">`,
    ...alt.map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join("\n");
  if (!flag("--dry")) fs.writeFileSync(file, html.replace("</head>", `${tags}\n</head>`), "utf8");
  done++;
}
console.log(`Open Graph: ${done} páginas actualizadas, ${skipped} omitidas (noindex o ya tenían).`);
