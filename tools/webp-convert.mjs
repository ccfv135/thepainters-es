import sharp from "sharp";
import { readdirSync, mkdirSync } from "node:fs";
import { join, parse } from "node:path";

const SRC = process.argv[2];
const OUT = process.argv[3];
mkdirSync(OUT, { recursive: true });

const SIZES = {
  hero: { width: 2000, quality: 78 },
  default: { width: 1200, quality: 80 },
};

const files = readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f));

for (const file of files) {
  const { name } = parse(file);
  const cfg = name.startsWith("hero") ? SIZES.hero : SIZES.default;
  const src = join(SRC, file);
  const dest = join(OUT, `${name}.webp`);
  const img = sharp(src).rotate();
  const meta = await img.metadata();
  const resizeWidth = meta.width && meta.width > cfg.width ? cfg.width : undefined;
  await img
    .resize(resizeWidth ? { width: resizeWidth } : undefined)
    .webp({ quality: cfg.quality })
    .toFile(dest);
  const { size } = await import("node:fs").then((fs) => fs.promises.stat(dest));
  console.log(`${name}.webp  ${(size / 1024).toFixed(0)} KB`);
}
