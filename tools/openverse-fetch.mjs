// Dev-time only — fetches stock images from Openverse (CC-licensed, no API key).
// Not shipped to the deployed site (lives in tools/).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const API_BASE = "https://api.openverse.org/v1/images/";
const SAFE_LICENSES = "cc0,by,by-sa,pdm";
const RENDERABLE_RE = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i;
const MAX_BYTES = 5 * 1024 * 1024;
const USER_AGENT = "Premium-Website-Skill/1.0 (+https://hostinger.com)";

const TARGET = process.argv[2];
const CREDITS_PATH = process.argv[3];

const queries = [
  { id: "hero", query: "professional painter painting wall roller", aspect: "wide" },
  { id: "pillar-limpieza", query: "clean modern living room renovation", aspect: null },
  { id: "pillar-plazos", query: "construction schedule blueprint planning", aspect: null },
  { id: "pillar-materiales", query: "paint cans brushes palette", aspect: null },
  { id: "pillar-equipo", query: "professional painters team working", aspect: null },
  { id: "gallery-1", query: "modern living room interior luxury", aspect: "tall" },
  { id: "gallery-2", query: "building facade renovation scaffolding", aspect: "wide" },
  { id: "gallery-3", query: "modern apartment interior design", aspect: null },
  { id: "gallery-4", query: "modern retail store interior", aspect: "tall" },
  { id: "gallery-5", query: "white villa mediterranean exterior", aspect: "wide" },
  { id: "gallery-6", query: "apartment building facade exterior", aspect: null },
];

function cleanTitle(t) {
  if (!t) return "Untitled";
  return t.replace(/^File:/, "").replace(/\.\w+$/, "").slice(0, 140);
}

async function searchOne(query, aspect) {
  const tries = [
    { q: query, license: SAFE_LICENSES, aspect_ratio: aspect, mature: "false", page_size: 8 },
    { q: query, license: SAFE_LICENSES, mature: "false", page_size: 8 },
    { q: query, mature: "false", page_size: 8 },
  ];
  for (const params of tries) {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== ""));
    const url = API_BASE + "?" + new URLSearchParams(clean).toString();
    try {
      const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": USER_AGENT } });
      if (!res.ok) continue;
      const data = await res.json();
      const results = (data.results || []).filter((r) => r.url && RENDERABLE_RE.test(r.url));
      if (results.length) return results[0];
    } catch (_) { /* try next */ }
  }
  return null;
}

async function downloadImage(url, destPath) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) return null;
  writeFileSync(destPath, buf);
  return buf.length;
}

function extFor(url) {
  const m = RENDERABLE_RE.exec(url);
  return m ? "." + m[1].toLowerCase() : ".jpg";
}

async function main() {
  mkdirSync(TARGET, { recursive: true });
  const credits = {};
  let ok = 0, fail = 0;

  console.log(`Fetching ${queries.length} images from Openverse...\n`);

  for (const item of queries) {
    process.stdout.write(`  [${item.id.padEnd(18)}] "${item.query}" — searching...`);
    const result = await searchOne(item.query, item.aspect);
    if (!result) { console.log(" FAIL no results"); fail++; continue; }

    const ext = extFor(result.url);
    const filename = `${item.id}${ext}`;
    const dest = join(TARGET, filename);
    const size = await downloadImage(result.url, dest);
    if (size == null) { console.log(" FAIL download failed or too big"); fail++; continue; }

    console.log(` OK ${(size / 1024).toFixed(0)} KB - ${cleanTitle(result.title).slice(0, 48)}`);
    credits[item.id] = {
      src: `assets/img/${item.id}.webp`,
      title: cleanTitle(result.title),
      creator: result.creator || "Unknown",
      creator_url: result.creator_url || null,
      license: result.license || "cc",
      license_version: result.license_version || "",
      license_url: result.license_url || "https://creativecommons.org/",
      foreign_landing_url: result.foreign_landing_url || result.url,
      source: result.source || result.provider || "openverse",
      _downloaded_ext: ext,
    };
    ok++;
    await new Promise((r) => setTimeout(r, 250));
  }

  writeFileSync(CREDITS_PATH, JSON.stringify(credits, null, 2), "utf-8");
  console.log(`\nSummary: ${ok} ok, ${fail} failures`);
}

main();
