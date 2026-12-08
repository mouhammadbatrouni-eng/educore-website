// Faithful AI upscale of a site image with Gemini, keeping the original transparency.
// 1. composite on white and pad to a Gemini-supported aspect ratio (centered)
// 2. ask for an identical, sharper redraw at 2K
// 3. crop the padding away, rebuild transparency from the white background, and measure how far the result drifted
//    from the original (mean colour difference at original size; > 12 means "check by eye").
// usage: GEMINI_API_KEY=… node scripts/upscale.mjs <in.png> <out.png> [maxWidth=1600]
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const [input, out, maxW = '1600'] = process.argv.slice(2);
const RATIOS = [[1, 1], [2, 3], [3, 2], [3, 4], [4, 3], [4, 5], [5, 4], [9, 16], [16, 9], [21, 9]];
const meta = await sharp(input).metadata();
const { width: w, height: h } = meta;
const aspect = w / h;
const [rw, rh] = RATIOS.reduce((best, r) => Math.abs(Math.log(r[0] / r[1] / aspect)) < Math.abs(Math.log(best[0] / best[1] / aspect)) ? r : best);
const target = rw / rh;
const cw = target >= aspect ? Math.round(h * target) : w;
const ch = target >= aspect ? h : Math.round(w / target);
const left = Math.round((cw - w) / 2), top = Math.round((ch - h) / 2);
const padded = await sharp({ create: { width: cw, height: ch, channels: 3, background: '#ffffff' } })
  .composite([{ input: await sharp(input).flatten({ background: '#ffffff' }).toBuffer(), left, top }]).png().toBuffer();

const prompt = 'Upscale this image to a high-resolution, crisp version. Reproduce it EXACTLY: identical layout, positions, '
  + 'text, letters, numbers, names, icons, colours, photos and proportions. Only remove blur and compression artefacts and '
  + 'sharpen edges and text. Do not add, remove, restyle, translate or move anything. Keep the white background.';
const body = { contents: [{ parts: [{ inlineData: { mimeType: 'image/png', data: padded.toString('base64') } }, { text: prompt }] }],
  generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: `${rw}:${rh}`, imageSize: '2K' } } };
let png;
for (let attempt = 1; attempt <= 4 && !png; attempt++) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent?key=${process.env.GEMINI_API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (part) png = Buffer.from(part.inlineData.data, 'base64');
  else { console.error(`attempt ${attempt}:`, JSON.stringify(data).slice(0, 200)); await new Promise((r) => setTimeout(r, 8000 * attempt)); }
}
if (!png) process.exit(1);

// The model may draw the subject slightly bigger/shifted, so locate it instead of assuming the padding survived:
// take the bounding box of non-white pixels in the output and match it to the original's visible content.
const big = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const bw = big.info.width, bh = big.info.height, bp = big.data;
let x0 = bw, y0 = bh, x1 = 0, y1 = 0;
for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
  const i = (y * bw + x) * 3;
  if (765 - (bp[i] + bp[i + 1] + bp[i + 2]) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
}
const orig = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let ox0 = w, oy0 = h, ox1 = 0, oy1 = 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = (y * w + x) * 4;
  const visible = meta.hasAlpha ? orig.data[i + 3] > 10 : 765 - (orig.data[i] + orig.data[i + 1] + orig.data[i + 2]) > 40;
  if (visible) { if (x < ox0) ox0 = x; if (x > ox1) ox1 = x; if (y < oy0) oy0 = y; if (y > oy1) oy1 = y; }
}
const cw0 = ox1 - ox0 + 1, ch0 = oy1 - oy0 + 1;                 // original content box
const scale = Math.min(Number(maxW) / cw0, 6);
const W = Math.round(cw0 * scale), H = Math.round(ch0 * scale);
const aspectError = Math.abs((x1 - x0 + 1) / (y1 - y0 + 1) / (cw0 / ch0) - 1);
const rgb = await sharp(png).removeAlpha().extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
  .resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).toBuffer();
let alphaBuf;
if (meta.hasAlpha) {
  // Transparency from the upscaled image itself: near-white pixels connected to the border become transparent.
  const px = await sharp(rgb).raw().toBuffer();
  const dist = (k) => 765 - (px[k * 3] + px[k * 3 + 1] + px[k * 3 + 2]);
  const bg = new Uint8Array(W * H); const stack = [];
  const push = (x, y) => { const k = y * W + x; if (!bg[k] && dist(k) < 40) { bg[k] = 1; stack.push(k); } };
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (stack.length) { const k = stack.pop(); const x = k % W, y = (k - x) / W;
    if (x > 0) push(x - 1, y); if (x < W - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < H - 1) push(x, y + 1); }
  alphaBuf = Buffer.alloc(W * H);
  for (let k = 0; k < W * H; k++) alphaBuf[k] = bg[k] ? Math.min(255, Math.max(0, (dist(k) - 10) * 6)) : 255;
}
const result = alphaBuf ? sharp(rgb).joinChannel(alphaBuf, { raw: { width: W, height: H, channels: 1 } }) : sharp(rgb);
await result.png({ compressionLevel: 9 }).toFile(out);
const finalW = W;

// Drift check: shrink the result to the original content box and compare visible pixels.
const a = await sharp(input).ensureAlpha().extract({ left: ox0, top: oy0, width: cw0, height: ch0 }).raw().toBuffer();
const b = await sharp(rgb).resize(cw0, ch0).ensureAlpha().raw().toBuffer();
let sum = 0, n = 0;
for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n++; }
const drift = n ? sum / n / 3 : 0;
const flag = drift > 12 || aspectError > 0.03 ? '  CHECK' : '';
console.log(`${out}  ${w}x${h} → ${finalW}px wide  drift=${drift.toFixed(1)} aspectErr=${(aspectError * 100).toFixed(1)}%${flag}`);
