// Turn a Gemini render on a white background into a transparent PNG.
// Background = near-white pixels connected to the image border (flood fill), so white objects inside the
// scene (paper, shirts) stay opaque. Union with the AI person mask for clean hair/skin edges.
// If the subject is cropped by the bottom edge, fade that edge out so it doesn't end in a hard line.
// usage: node scripts/cutout.mjs <raw.png> <ai-cutout.png> <out.png> [maxWidth=1400]
import sharp from 'sharp';

const [raw, ai, out, maxW] = process.argv.slice(2);
const a = await sharp(raw).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const m = await sharp(ai).ensureAlpha().resize(a.info.width, a.info.height).raw().toBuffer();
const { width: w, height: h } = a.info;
const px = a.data;
const dist = (i) => 765 - (px[i] + px[i + 1] + px[i + 2]); // 0 = pure white

// Flood fill the background from every border pixel that is near-white.
const bg = new Uint8Array(w * h);
const stack = [];
const push = (x, y) => { const k = y * w + x; if (!bg[k] && dist(k * 4) < 45) { bg[k] = 1; stack.push(k); } };
for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
while (stack.length) {
  const k = stack.pop(); const x = k % w, y = (k - x) / w;
  if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1);
}
let bottomHits = 0;
for (let k = 0; k < w * h; k++) {
  const i = k * 4;
  const soft = Math.min(255, Math.max(0, (dist(i) - 12) * 6)); // anti-aliased edge inside the background region
  px[i + 3] = bg[k] ? Math.max(m[i + 3] > 200 ? m[i + 3] : 0, soft) : 255;
  if (k >= (h - 2) * w && px[i + 3] > 128) bottomHits++;
}
if (bottomHits > w * 0.05) { // subject cut off by the bottom edge → fade the last 12%
  const start = Math.round(h * 0.88);
  for (let y = start; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; px[i + 3] = Math.round(px[i + 3] * (1 - (y - start) / (h - start)));
  }
}
await sharp(px, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 })
  .resize({ width: Number(maxW ?? 1400), withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(out);
console.log('wrote', out, bottomHits > w * 0.05 ? '(faded bottom)' : '');
