// Paste a circular region of the ORIGINAL image back over an AI-upscaled version (used where the AI
// altered a small detail such as a logo). Coordinates are in original-image pixels.
// usage: node scripts/patch-region.mjs <original.png> <upscaled.png> <cx> <cy> <r>
import sharp from 'sharp';

const [origPath, upPath, cxs, cys, rs] = process.argv.slice(2);
const [cx, cy, r] = [cxs, cys, rs].map(Number);
const om = await sharp(origPath).metadata();
const orig = await sharp(origPath).ensureAlpha().raw().toBuffer();
let ox0 = om.width, oy0 = om.height, ox1 = 0, oy1 = 0;           // original visible content box
for (let y = 0; y < om.height; y++) for (let x = 0; x < om.width; x++) if (orig[(y * om.width + x) * 4 + 3] > 10) {
  if (x < ox0) ox0 = x; if (x > ox1) ox1 = x; if (y < oy0) oy0 = y; if (y > oy1) oy1 = y; }
const up = await sharp(upPath).metadata();
const s = up.width / (ox1 - ox0 + 1);                             // upscaled image = content box × s
const R = Math.ceil(r * 1.3);
const left = Math.max(0, cx - R), top = Math.max(0, cy - R);
const size = 2 * R;
const D = Math.round(size * s);
const patch = await sharp(origPath).extract({ left, top, width: Math.min(size, om.width - left), height: Math.min(size, om.height - top) })
  .resize(D, D, { kernel: 'lanczos3' }).sharpen({ sigma: 0.8 }).ensureAlpha().raw().toBuffer();
const rr = r * 1.12 * s, feather = 3 * s;                           // circular mask with a soft edge
for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
  const d = Math.hypot(x - D / 2, y - D / 2); const i = (y * D + x) * 4;
  patch[i + 3] = Math.round(patch[i + 3] * Math.min(1, Math.max(0, (rr - d) / feather)));
}
const out = await sharp(upPath).composite([{ input: patch, raw: { width: D, height: D, channels: 4 },
  left: Math.round((left - ox0) * s), top: Math.round((top - oy0) * s) }]).png({ compressionLevel: 9 }).toBuffer();
await sharp(out).toFile(upPath);
console.log('patched', upPath);
