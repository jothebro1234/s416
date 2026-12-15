// Pre-generates responsive WebP variants for every raster image in /public so the
// site can be exported as plain static files (no image-optimization server).
// Output: public/_v/<path>-<width>.webp and lib/image-manifest.json. Runs before `next build`.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "public");
const outDir = path.join(pub, "_v");
const dirs = ["images", "emblems", "brand"];
const widths = [96, 256, 384, 640, 828, 1080, 1280, 1600, 1920, 2560];
const manifest = {};

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

for (const dir of dirs) {
  const base = path.join(pub, dir);
  if (!fs.existsSync(base)) continue;
  for (const file of walk(base).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
    const rel = "/" + path.relative(pub, file).split(path.sep).join("/");
    const meta = await sharp(file).metadata();
    const ws = [...new Set([...widths.filter((w) => w < meta.width), meta.width])];
    const stem = rel.replace(/\.[^.]+$/, "");
    for (const w of ws) {
      const dest = path.join(outDir, `${stem}-${w}.webp`);
      if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs > fs.statSync(file).mtimeMs) continue;
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      await sharp(file).resize({ width: w }).webp({ quality: meta.hasAlpha ? 86 : 78, effort: 5 }).toFile(dest);
    }
    manifest[rel] = ws;
  }
}
fs.writeFileSync(path.join(root, "lib", "image-manifest.json"), JSON.stringify(manifest));
console.log(`images: ${Object.keys(manifest).length} sources`);
