import { describe, it, expect } from 'vitest';
import { NAV, FOOTER_LINKS } from '../data/nav';
import { APPS } from '../data/apps';
import { CERTS } from '../data/certs';
import { VIDEOS } from '../data/videos';
import { AREAS } from '../data/areas';
import { COMM_TILES, COUNTRIES, FEATURE_GROUPS, INTERESTS, LEGAL, SERVICES } from '../data/content';
import { copy } from './pages';

/** Paths of every { en } value that has no Arabic. */
function missingAr(node: unknown, path = '$', out: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((n, i) => missingAr(n, `${path}[${i}]`, out));
  else if (node && typeof node === 'object') {
    const o = node as Record<string, unknown>;
    if ('en' in o) {
      const ok = Array.isArray(o.en) ? Array.isArray(o.ar) && o.ar.length === o.en.length : typeof o.ar === 'string' && o.ar.trim() !== '';
      if (!ok) out.push(path);
    }
    for (const [k, v] of Object.entries(o)) if (k !== 'en' && k !== 'ar') missingAr(v, `${path}.${k}`, out);
  }
  return out;
}

/** Same keys, same array lengths, strings non-empty. */
function shapeDiff(en: unknown, ar: unknown, path = '$', out: string[] = []): string[] {
  if (typeof en === 'string') { if (typeof ar !== 'string' || (en !== '' && ar.trim() === '')) out.push(path); }
  else if (Array.isArray(en)) {
    if (!Array.isArray(ar) || ar.length !== en.length) out.push(`${path} (length)`);
    else en.forEach((v, i) => shapeDiff(v, ar[i], `${path}[${i}]`, out));
  } else if (en && typeof en === 'object') {
    if (!ar || typeof ar !== 'object') { out.push(path); return out; }
    for (const k of Object.keys(en)) shapeDiff((en as any)[k], (ar as any)[k], `${path}.${k}`, out);
  } else if (en !== ar) out.push(`${path} (value changed)`);
  return out;
}

describe('Arabic completeness', () => {
  it('every shared data value has Arabic', () => {
    const data = { NAV, FOOTER_LINKS, APPS, CERTS, VIDEOS, AREAS, COMM_TILES, COUNTRIES, FEATURE_GROUPS, INTERESTS, SERVICES };
    expect(missingAr(data)).toEqual([]);
    expect(LEGAL.terms.concat(LEGAL.privacy).filter((b) => !b.ar?.trim()).length).toBe(0);
  });

  it('every page copy has an Arabic version with the same shape', () => {
    for (const [name, c] of Object.entries(copy)) {
      expect(c.ar, `${name} has no Arabic copy`).toBeDefined();
      expect(shapeDiff(c.en, c.ar), name).toEqual([]);
    }
  });

});
