import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { AREAS } from './areas';
import { COMM_TILES, COUNTRIES, FEATURE_GROUPS, INTERESTS, LEGAL, SERVICES } from './content';
import { VIDEOS } from './videos';
import { ICONS } from '../lib/icons';

const imgExists = (name: string) => existsSync(new URL(`../assets/img/${name}`, import.meta.url));

describe('exported legacy data', () => {
  it('has 6 areas and 42 modules', () => {
    expect(AREAS).toHaveLength(6);
    expect(AREAS.flatMap((a) => a.modules)).toHaveLength(42);
  });
  it('references only existing images, icons and videos', () => {
    const imgs = [
      ...AREAS.map((a) => a.img), ...AREAS.flatMap((a) => a.modules.map((m) => m.img)).filter(Boolean),
      ...COMM_TILES.map((c) => c.img), ...FEATURE_GROUPS.flatMap((g) => g.items.map((i) => i.img)),
    ] as string[];
    for (const i of imgs) expect(imgExists(i), i).toBe(true);
    const icons = [...AREAS.map((a) => a.icon), ...AREAS.flatMap((a) => a.modules.map((m) => m.icon)), ...INTERESTS.map((i) => i.icon)];
    for (const i of icons) expect(i in ICONS, i).toBe(true);
    for (const m of AREAS.flatMap((a) => a.modules)) if (m.video) expect(m.video in VIDEOS, m.video).toBe(true);
  });
  it('keeps the other lists intact', () => {
    expect(SERVICES).toHaveLength(10);
    expect(FEATURE_GROUPS).toHaveLength(9);
    expect(COUNTRIES.at(-1)?.en).toBe('Other');
    expect(LEGAL.terms.length).toBeGreaterThan(50);
    expect(LEGAL.privacy[0].en).toMatch(/DATA PROTECTION/);
  });
});
