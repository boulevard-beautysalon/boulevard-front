/**
 * Makes smaller WebP copies of the photos in public/images, so phones download
 * a phone-sized file instead of the 2268x4032 original.
 *
 * Runs before every `npm run build` / `npm run dev` (prebuild / predev).
 * Output: public/images/_opt/<path>.<hash>-<width>.webp and the manifest that
 * src/lib/sanityImageLoader.ts reads. The hash comes from the original file, so
 * a replaced photo gets a new URL and the copies can be cached for a year.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "public/images");
const OUTPUT = path.join(SOURCE, "_opt");
const MANIFEST = path.join(ROOT, "src/generated/imageManifest.json");
const WIDTHS = [384, 640, 828, 1200, 1920];
/** Small files gain nothing from extra copies. */
const MIN_BYTES = 20 * 1024;

const sources = readdirSync(SOURCE, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(webp|jpe?g|png)$/i.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name))
  .filter((file) => !file.startsWith(OUTPUT + path.sep))
  .sort();

const manifest = {};
const keep = new Set();

for (const file of sources) {
  const input = readFileSync(file);
  if (input.length < MIN_BYTES) continue;

  const { width } = await sharp(input).metadata();
  const hash = createHash("sha256").update(input).digest("hex").slice(0, 8);
  const relative = path.relative(SOURCE, file).split(path.sep).join("/");
  const widths = [];

  // The last copy is full width (at most 1920), only better compressed.
  for (const target of [...WIDTHS.filter((w) => w < width), Math.min(width, 1920)].filter((w, i, all) => all.indexOf(w) === i)) {
    const name = `${relative.replace(/\.\w+$/, "")}.${hash}-${target}.webp`;
    const destination = path.join(OUTPUT, name);
    if (!existsSync(destination)) {
      const copy = await sharp(input).rotate().resize({ width: target }).webp({ quality: 74, effort: 4 }).toBuffer();
      mkdirSync(path.dirname(destination), { recursive: true });
      writeFileSync(destination, copy);
    }
    keep.add(destination);
    widths.push(target);
  }

  if (widths.length) manifest[`/images/${relative}`] = { hash, widths };
}

// Drop copies of photos that were replaced or deleted.
if (existsSync(OUTPUT)) {
  for (const entry of readdirSync(OUTPUT, { recursive: true, withFileTypes: true })) {
    const file = path.join(entry.parentPath, entry.name);
    if (entry.isFile() && !keep.has(file)) rmSync(file);
  }
}

mkdirSync(path.dirname(MANIFEST), { recursive: true });
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
console.log(`optimize-images: ${Object.keys(manifest).length} photos, ${keep.size} copies`);
