import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC_ROOT = "C:/Users/Christian/Downloads/tha painters/Proyectos Propios";
const DST_ROOT = "C:/Users/Christian/Desktop/pag prueba/thepainters-es/assets/img/proyectos";

function slugify(name) {
  return name
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const dirs = fs.readdirSync(SRC_ROOT).filter(d => fs.statSync(path.join(SRC_ROOT, d)).isDirectory());

const report = [];

for (const dir of dirs) {
  const slug = slugify(dir);
  const outDir = path.join(DST_ROOT, slug);
  fs.mkdirSync(outDir, { recursive: true });

  const files = fs.readdirSync(path.join(SRC_ROOT, dir))
    .filter(f => /\.(jpg|jpeg|png)$/i.test(f))
    .sort();

  const projectReport = { project: dir, slug, photos: [] };

  let i = 0;
  for (const file of files) {
    i++;
    const srcPath = path.join(SRC_ROOT, dir, file);
    const outName = `foto-${i}.webp`;
    const outPath = path.join(outDir, outName);

    const img = sharp(srcPath);
    const meta = await img.metadata();
    const longEdge = Math.max(meta.width, meta.height);
    const isLowRes = longEdge < 1300;
    const targetLongEdge = isLowRes ? 1600 : Math.min(longEdge, 1920);
    const scale = targetLongEdge / longEdge;
    const targetW = Math.round(meta.width * scale);
    const targetH = Math.round(meta.height * scale);

    let pipeline = sharp(srcPath)
      .rotate()
      .resize(targetW, targetH, { kernel: sharp.kernel.lanczos3 })
      .median(isLowRes ? 1 : 1)
      .sharpen({ sigma: isLowRes ? 1.4 : 1.0, m1: 1.2, m2: 0.6 })
      .normalize({ lower: 1, upper: 99 })
      .webp({ quality: 85, effort: 6 });

    await pipeline.toFile(outPath);
    const outStat = fs.statSync(outPath);
    const srcStat = fs.statSync(srcPath);

    projectReport.photos.push({
      src: file,
      out: outName,
      srcDim: `${meta.width}x${meta.height}`,
      outDim: `${targetW}x${targetH}`,
      upscaled: isLowRes,
      srcKB: Math.round(srcStat.size / 1024),
      outKB: Math.round(outStat.size / 1024)
    });
  }
  report.push(projectReport);
  console.log(`OK ${dir} -> ${slug} (${files.length} fotos)`);
}

fs.writeFileSync(
  path.join(DST_ROOT, "_report.json"),
  JSON.stringify(report, null, 2)
);
console.log("DONE");
