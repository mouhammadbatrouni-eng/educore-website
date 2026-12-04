import type { Lang } from './lang';

const AR = /^\/ar(?=\/|$)/;

export const langFromPath = (path: string): Lang => (AR.test(path) ? 'ar' : 'en');

/** Astro builds pages as files (`about.html`, `index.html`), so normalise to clean URLs first. */
const clean = (path: string): string => path.replace(/\.html$/, '').replace(/\/index$/, '') || '/';

export const stripLang = (path: string): string => clean(path).replace(AR, '') || '/';

export function localizePath(path: string, lang: Lang): string {
  const base = stripLang(path);
  if (lang === 'en') return base;
  return base === '/' ? '/ar' : `/ar${base}`;
}

/** Page key (as used in nav data, e.g. 'modules-hr') → URL for that language. */
export const href = (key: string, lang: Lang): string =>
  localizePath(key === 'index' ? '/' : `/${key}`, lang);
