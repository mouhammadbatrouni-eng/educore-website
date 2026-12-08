// Conventional (non-AI) 2x enlargement with light sharpening — cannot change text or details.
// usage: node scripts/sharpen.mjs <in.png> [factor=2]
import sharp from 'sharp';
const [file, f = '2'] = process.argv.slice(2);
const m = await sharp(file).metadata();
const buf = await sharp(file).resize({ width: Math.round(m.width * Number(f)), kernel: 'lanczos3' })
  .sharpen({ sigma: 0.9, m1: 0.6, m2: 1.4 }).png({ compressionLevel: 9 }).toBuffer();
await sharp(buf).toFile(file);
console.log(file, m.width, '→', Math.round(m.width * Number(f)));
