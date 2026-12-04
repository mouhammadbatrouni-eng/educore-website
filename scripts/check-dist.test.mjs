import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDist, checkLanguagePairs, checkRedirects, resolveTarget, LEGACY_REDIRECTS } from './check-dist.mjs';

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

describe('resolveTarget', () => {
  it('maps clean URLs to .html files and / to index.html', () => {
    const d = fixture({ 'index.html': '', 'about.html': '', 'img/a.png': '' });
    expect(resolveTarget(d, '/')).toMatch(/index\.html$/);
    expect(resolveTarget(d, '/about#team')).toMatch(/about\.html$/);
    expect(resolveTarget(d, '/img/a.png')).toMatch(/a\.png$/);
    expect(resolveTarget(d, '/missing')).toBeNull();
  });
});

describe('checkDist', () => {
  it('reports broken internal links as errors and pending pages as warnings', () => {
    const d = fixture({
      'index.html': '<a href="/about">a</a><a href="/nope">b</a><a href="/services">c</a><img src="/x.png"><a href="https://x.com">d</a>',
      'about.html': '',
    });
    const r = checkDist(d, { pending: ['/services'] });
    expect(r.pages).toBe(2);
    expect(r.errors).toEqual(['index.html → /nope', 'index.html → /x.png']);
    expect(r.warnings).toEqual(['index.html → /services']);
  });
});

describe('checkRedirects', () => {
  it('requires both the bare and .html source for every legacy page', () => {
    const all = Object.entries(LEGACY_REDIRECTS).flatMap(([k, to]) => [
      { source: `/${k}`, destination: to }, { source: `/${k}.html`, destination: to },
    ]);
    expect(checkRedirects({ redirects: all })).toEqual([]);
    expect(checkRedirects({ redirects: all.slice(1) })).toEqual(['missing redirect /educore-basic-module']);
  });
});

describe('checkLanguagePairs', () => {
  it('requires an Arabic twin for every English page and vice versa', () => {
    const d = fixture({ 'index.html': '', 'ar.html': '', 'about.html': '', 'ar/school.html': '' });
    expect(checkLanguagePairs(d).sort()).toEqual(['no Arabic version of /about', 'no English version of /ar/school']);
  });
});
