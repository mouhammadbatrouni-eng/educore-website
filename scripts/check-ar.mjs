// Reports every translatable value in the exported JSON content that is missing Arabic.
// A translatable value is any object with an "en" key; it needs an "ar" of the same type (arrays: same length, all non-empty).
// Usage: node scripts/check-ar.mjs [file.json ...]   (default: every file in src/data/legacy)
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../src/data/legacy/', import.meta.url).pathname;
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f));
const arabic = /[؀-ۿ]/;

export function missing(node, path = '$', out = []) {
  if (Array.isArray(node)) node.forEach((n, i) => missing(n, `${path}[${i}]`, out));
  else if (node && typeof node === 'object') {
    if ('en' in node) {
      const { en, ar } = node;
      const ok = Array.isArray(en)
        ? Array.isArray(ar) && ar.length === en.length && ar.every((s) => typeof s === 'string' && s.trim())
        : typeof ar === 'string' && ar.trim() && (arabic.test(ar) || !arabic.test(en) && ar === en);
      if (!ok) out.push(path);
    }
    for (const [k, v] of Object.entries(node)) if (k !== 'en' && k !== 'ar') missing(v, `${path}.${k}`, out);
  }
  return out;
}

let total = 0;
for (const f of files) {
  const m = missing(JSON.parse(readFileSync(f, 'utf8')));
  total += m.length;
  console.log(`${f.split('/').pop()}: ${m.length} missing${m.length ? ` (first: ${m.slice(0, 3).join(', ')})` : ''}`);
}
process.exit(total ? 1 : 0);
