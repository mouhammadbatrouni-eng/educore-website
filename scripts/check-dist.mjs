// Checks the built site: every internal link/asset resolves, and every legacy URL redirects.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Old module pages (forwarding stubs in the Python site) and where they now live.
export const LEGACY_REDIRECTS = {
  'educore-basic-module': '/modules-operations#sis',
  'educore-academic-module': '/modules-education',
  'educore-performance-analysis-module': '/modules-education#analysis',
  'educore-crm-module': '/modules-operations#crm',
  'educore-miscellaneous-module': '/modules-operations',
  'educore-hrm-module': '/modules-hr',
  'educore-finance-module': '/modules-erp',
  'modules-finance': '/modules-erp',
  'educore-communicator-module': '/modules-communication#communicator',
};

// Pages not built yet: links to them are warnings, not errors. Empty now that every page exists.
export const PENDING = [];

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

export function resolveTarget(dist, url) {
  const p = decodeURI(url.split('#')[0].split('?')[0]);
  if (p === '/' || p === '') return join(dist, 'index.html');
  return [p, `${p}.html`, join(p, 'index.html')]
    .map((c) => join(dist, c))
    .find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
}

export function checkDist(dist, { pending = [] } = {}) {
  const errors = [];
  const warnings = [];
  const pages = walk(dist).filter((f) => f.endsWith('.html'));
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    for (const [, url] of html.matchAll(/\s(?:href|src|poster)="(\/[^"]*)"/g)) {
      if (url.startsWith('//') || resolveTarget(dist, url)) continue;
      const path = url.split('#')[0];
      const isPending = pending.some((p) => path === p || path.startsWith(`${p}/`));
      (isPending ? warnings : errors).push(`${relative(dist, file)} → ${url}`);
    }
  }
  return { pages: pages.length, errors, warnings };
}

/** Every English page must have an Arabic twin under /ar (and vice versa). */
export function checkLanguagePairs(dist) {
  const pages = walk(dist).filter((f) => f.endsWith('.html')).map((f) => `/${relative(dist, f)}`.replace(/\.html$/, '').replace(/\/index$/, '') || '/');
  const set = new Set(pages);
  const errors = [];
  for (const p of pages) {
    const twin = p === '/ar' ? '/' : p.startsWith('/ar/') ? p.slice(3) : p === '/' ? '/ar' : `/ar${p}`;
    if (!set.has(twin)) errors.push(`no ${p.startsWith('/ar') ? 'English' : 'Arabic'} version of ${p}`);
  }
  return errors;
}

export function checkRedirects(vercel) {
  const sources = new Set((vercel.redirects ?? []).map((r) => r.source));
  return Object.keys(LEGACY_REDIRECTS)
    .flatMap((k) => [`/${k}`, `/${k}.html`])
    .filter((s) => !sources.has(s))
    .map((s) => `missing redirect ${s}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const { pages, errors, warnings } = checkDist(join(root, 'dist'), { pending: PENDING });
  errors.push(...checkRedirects(JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'))));
  errors.push(...checkLanguagePairs(join(root, 'dist')));
  console.log(`check-dist: ${pages} pages, ${errors.length} errors, ${warnings.length} links to pending pages`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(errors.length ? 1 : 0);
}
