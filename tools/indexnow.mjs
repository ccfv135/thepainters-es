// Avisa a Bing (y demás buscadores IndexNow) de las URL del sitemap modificadas hoy. Uso: node tools/indexnow.mjs [--all] [--dry]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "thepainters.es";
const keyFile = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) { console.error("IndexNow: falta el fichero de clave en la raíz"); process.exit(1); }
const key = keyFile.slice(0, -4);

const today = new Date().toISOString().slice(0, 10);
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const urlList = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)]
  .filter((m) => process.argv.includes("--all") || (m[0].match(/<lastmod>([^<]+)/) || [])[1]?.startsWith(today))
  .map((m) => m[0].match(/<loc>([^<]+)/)[1]);

if (!urlList.length) { console.log("IndexNow: no hay URL modificadas hoy"); process.exit(0); }
if (process.argv.includes("--dry")) { console.log(`IndexNow (simulación): ${urlList.length} URL`); process.exit(0); }
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URL, respuesta ${res.status}`);
