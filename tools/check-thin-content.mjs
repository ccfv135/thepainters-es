#!/usr/bin/env node
// T-3.2 del SEO-MASTER-PLAN: verifica que las páginas de servicio/zona no sean
// contenido delgado. Se ejecuta a mano por ahora (no hay build/CI en este
// proyecto); cuando exista un pipeline de despliegue automatizado, se puede
// enganchar aquí como gate.
import { readFileSync, readdirSync, statSync } from "fs";
import path from "path";

const ROOT = process.cwd();
const THRESHOLDS = { words: 500, faqs: 4, links: 3, images: 1 };

function findContentPages(dirs) {
  const pages = [];
  for (const dir of dirs) {
    const base = path.join(ROOT, dir);
    let entries;
    try { entries = readdirSync(base); } catch { continue; }
    for (const entry of entries) {
      const full = path.join(base, entry);
      if (statSync(full).isDirectory()) {
        const idx = path.join(full, "index.html");
        try { statSync(idx); pages.push(idx); } catch {}
      }
    }
  }
  return pages;
}

function extractMainContent(html) {
  // Aísla el contenido único: desde el cierre de la nav de breadcrumb hasta
  // el inicio del formulario de contacto compartido (igual en todas las páginas).
  const start = html.indexOf("</nav>");
  const end = html.indexOf('<section class="cta-final"');
  if (start === -1 || end === -1) return html;
  return html.slice(start + "</nav>".length, end);
}

function countWords(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length ? text.split(" ").length : 0;
}

function countMatches(html, re) {
  return (html.match(re) || []).length;
}

const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["servicios", "zonas"];
const pages = findContentPages(dirs);
console.log("Auditando", pages.length, "páginas en", dirs.join(", "), "(T-3.2)\n");

let failCount = 0;
const rows = [];
for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const content = extractMainContent(html);
  const words = countWords(content);
  const faqs = countMatches(content, /<details/gi);
  const links = countMatches(content, /<a href="\/[^"]+"/gi);
  const images = countMatches(content, /<img /gi);

  const checks = {
    words: words >= THRESHOLDS.words,
    faqs: faqs >= THRESHOLDS.faqs,
    links: links >= THRESHOLDS.links,
    images: images >= THRESHOLDS.images,
  };
  const pass = Object.values(checks).every(Boolean);
  if (!pass) failCount++;

  const rel = path.relative(ROOT, file).replace(/index\.html$/, "").replace(/\\/g, "/");
  rows.push({ rel, words, faqs, links, images, pass, checks });
}

for (const r of rows) {
  const mark = (ok) => (ok ? "OK " : "FAIL");
  console.log(
    `${r.pass ? "PASS" : "FAIL"}  /${r.rel}\n` +
    `      palabras=${r.words} (${mark(r.checks.words)}, min ${THRESHOLDS.words})  ` +
    `faqs=${r.faqs} (${mark(r.checks.faqs)}, min ${THRESHOLDS.faqs})  ` +
    `enlaces=${r.links} (${mark(r.checks.links)}, min ${THRESHOLDS.links})  ` +
    `imagenes=${r.images} (${mark(r.checks.images)}, min ${THRESHOLDS.images})`
  );
}

console.log(`\n${rows.length - failCount}/${rows.length} páginas cumplen las 4 reglas mínimas de T-3.2.`);
if (failCount > 0) {
  console.log(`${failCount} páginas necesitan trabajo antes de considerarse contenido "grueso".`);
  process.exitCode = 1;
}
