#!/usr/bin/env node
/**
 * Rebuilds the logo, icons and share image from the owner's two originals (not kept in this repo):
 *   node scripts/generate-brand-assets.mjs <monogram.png> <share-design.png>
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [monogramPath, sharePath] = process.argv.slice(2);
if (!monogramPath || !sharePath) {
  console.error("Usage: node scripts/generate-brand-assets.mjs <monogram.png> <share-design.png>");
  process.exit(1);
}

const LOGO_WIDTH = 480;
const CREAM = "#faf8f5";
const DARK = "#1c1917";

/** Below this alpha is the faint haze left by background removal. */
const HAZE_ALPHA = 20;
/** At or above this the original is meant to be fully solid. */
const SOLID_ALPHA = 245;

/** Clears the haze, recolours soft edge pixels from the solid gold beside them, and trims the padding. */
async function cleanMonogram(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const out = Buffer.alloc(data.length);
  let left = width, top = height, right = -1, bottom = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const alpha = data[i + 3];
      if (alpha <= HAZE_ALPHA) continue;
      const from = alpha >= SOLID_ALPHA ? i : (nearestSolid(data, width, height, x, y) ?? i);
      data.copy(out, i, from, from + 3);
      out[i + 3] = Math.min(255, Math.round(((alpha - HAZE_ALPHA) * 255) / (SOLID_ALPHA - HAZE_ALPHA)));
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }

  return sharp(out, { raw: { width, height, channels: 4 } })
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .png()
    .toBuffer();
}

function nearestSolid(data, width, height, x, y) {
  const reach = 6;
  let best = null;
  let bestDistance = Infinity;
  for (let ny = Math.max(0, y - reach); ny <= Math.min(height - 1, y + reach); ny++) {
    for (let nx = Math.max(0, x - reach); nx <= Math.min(width - 1, x + reach); nx++) {
      const distance = (nx - x) ** 2 + (ny - y) ** 2;
      const i = (ny * width + nx) * 4;
      if (distance < bestDistance && data[i + 3] >= SOLID_ALPHA) {
        best = i;
        bestDistance = distance;
      }
    }
  }
  return best;
}

/** The whole monogram centred on a square tile. `fill` is how much of the tile it takes up. */
async function icon(monogram, size, background, fill, brightness = 1) {
  const inner = Math.round(size * fill);
  const mark = await sharp(monogram)
    .resize(inner, inner, { fit: "inside" })
    .modulate({ brightness })
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: mark }])
    // Next only accepts an .ico whose pictures have an alpha channel, so this stays even though the tile is solid.
    .ensureAlpha()
    .png({ compressionLevel: 9, palette: size > 64, quality: 95, effort: 10 })
    .toBuffer();
}

/** An .ico holding PNG images. */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, n) => {
    const at = 6 + n * 16;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

/** The whole square design in the middle of 1200x630, with its own edge colours carried out to the sides. */
async function shareImage(file) {
  const width = 1200, height = 630;
  const side = (width - height) / 2;
  const { data } = await sharp(file)
    .resize(height, height)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const edge = (fromX, y) => {
    const total = [0, 0, 0];
    let count = 0;
    for (let ny = Math.max(0, y - 12); ny <= Math.min(height - 1, y + 12); ny++) {
      for (let x = fromX; x < fromX + 5; x++) {
        const i = (ny * height + x) * 3;
        for (let c = 0; c < 3; c++) total[c] += data[i + c];
        count++;
      }
    }
    return total.map((t) => t / count);
  };

  const canvas = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    const leftColour = edge(0, y);
    const rightColour = edge(height - 5, y);
    for (let x = 0; x < width; x++) {
      const colour = x < width / 2 ? leftColour : rightColour;
      // Scatters the rounding, or the sides show faint bands.
      const scatter = ((x * 7 + y * 13) % 16) / 16;
      for (let c = 0; c < 3; c++) canvas[(y * width + x) * 3 + c] = Math.floor(colour[c] + scatter);
    }
    data.copy(canvas, (y * width + side) * 3, y * height * 3, (y + 1) * height * 3);
  }
  return sharp(canvas, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
}

const monogram = await cleanMonogram(monogramPath);
const logo = await sharp(monogram)
  .resize({ width: LOGO_WIDTH })
  .png({ palette: true, quality: 95, effort: 10, compressionLevel: 9 })
  .toBuffer({ resolveWithObject: true });

// Gold on cream washes out in a browser tab, so every small icon is on the dark tile, a touch brighter at 16px.
const small = await icon(monogram, 32, DARK, 1, 1.1);
const favicon = ico([
  { size: 16, png: await icon(monogram, 16, DARK, 1, 1.25) },
  { size: 32, png: small },
]);

const files = {
  "public/logo.png": logo.data,
  "public/icon-light.png": small,
  "public/icon-dark.png": small,
  "public/icon.png": await icon(monogram, 512, CREAM, 0.86),
  "public/apple-touch-icon.png": await icon(monogram, 180, CREAM, 0.84),
  "public/favicon.ico": favicon,
  "app/favicon.ico": favicon,
  "app/icon.png": small,
  "public/og-image.jpg": await shareImage(sharePath),
};
for (const [name, data] of Object.entries(files)) {
  await writeFile(path.join(ROOT, name), data);
  console.log(name, `${(data.length / 1024).toFixed(1)} KB`);
}
console.log(`logo.png is ${logo.info.width}x${logo.info.height}; keep components/logo.tsx in step.`);
