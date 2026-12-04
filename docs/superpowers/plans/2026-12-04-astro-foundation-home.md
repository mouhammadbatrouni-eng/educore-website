# Educore Astro Upgrade — Milestone 1: Foundation + English Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Astro project (tokens, fonts, i18n, layout, header/footer, motion system) and rebuild the English home page with the new look and premium motion, then stop for the owner's review.

**Architecture:** Static Astro site at the repo root (`src/`, `public/`), Tailwind v4 for styling, one GSAP + Lenis motion module driven by `data-*` attributes and re-initialised on every Astro view-transition page load. Copy lives in typed per-language files; shared data carries `{ en, ar? }` values (Arabic filled in milestone 2). The legacy `site/` folder and `build.py` stay untouched on this branch until milestone 3 removes them.

**Tech Stack:** Astro 7.2, Tailwind CSS 4.3 (`@tailwindcss/vite`), GSAP 3.15 (ScrollTrigger), Lenis 1.3, `@fontsource/poppins` + `@fontsource/ibm-plex-sans-arabic` 5.3, Vitest 5 + jsdom, Node 22.

**Spec:** `docs/superpowers/specs/2026-12-04-astro-motion-upgrade-design.md`

## Global Constraints

- Brand tokens: navy `#0B2240`, cyan `#00C0FE`, purple `#B43BEF`, blue `#007AFF`; Poppins (Latin), IBM Plex Sans Arabic (Arabic).
- Content (text, images, videos) is the existing content from `build.py` — no rewrites.
- English URLs: today's paths without `.html` (`build.format: 'file'` + Vercel `cleanUrls`). Arabic under `/ar/…` (milestone 2).
- Motion modes: `full` (desktop pointer), `lite` (<768px or coarse pointer: reveals only, no smooth scroll/pin/tilt/magnetic), `none` (`prefers-reduced-motion`: everything visible, no movement).
- Content must stay visible if JS fails (3s fallback switches to `none`).
- Directional motion and icons mirror in RTL (use logical properties; `rtl:-scale-x-100` on arrows).
- Numbers use Western digits.
- Work on branch `astro-upgrade`; never push to `main`; owner previews on localhost before anything goes live.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## File map (this milestone)

```
package.json, astro.config.mjs, tsconfig.json, vitest.config.ts, vercel.json (modified)
scripts/check-dist.mjs (+ .test.mjs)      built-output link + redirect checker
src/styles/global.css                     tokens, base, components, motion CSS
src/lib/icons.ts, brand-icons.ts          icons ported from build.py (generated once)
src/lib/images.ts                         img(name) → ImageMetadata
src/i18n/lang.ts, routes.ts, ui.ts (+ i18n.test.ts)
src/i18n/pages/home.en.ts, index.ts       home copy + loader
src/data/nav.ts, areas.ts, apps.ts, certs.ts, videos.ts
src/motion/utils.ts (+ utils.test.ts), motion.ts
src/layouts/BaseLayout.astro
src/components/ui/Icon.astro, BrandIcon.astro, SectionHeading.astro
src/components/layout/Header.astro, Footer.astro
src/components/blocks/StickyTour.astro, Split.astro, VideoCard.astro, Marquee.astro, Faq.astro, Stats.astro, Cta.astro
src/components/home/Hero.astro, MobileApps.astro
src/components/pages/HomePage.astro
src/pages/index.astro
src/assets/img/*  (copied from site/assets/img)   public/video/*, public/favicon.ico
```

---

### Task 1: Scaffold Astro + Tailwind + tests + Vercel config

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/pages/index.astro` (temporary), `src/assets/img/*`, `public/video/*`, `public/favicon.ico`
- Modify: `vercel.json`, `.gitignore`

**Interfaces:**
- Produces: `npm run dev` (port 5182), `npm run build` (= `astro check && astro build && node scripts/check-dist.mjs`, the last added in Task 2), `npm test` (vitest).

- [ ] **Step 1: Create package.json and install**

```json
{
  "name": "educore-website",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.12.0" },
  "scripts": {
    "dev": "astro dev --port 5182",
    "build": "astro check && astro build",
    "preview": "astro preview --port 5183",
    "test": "vitest run"
  }
}
```

Run:
```bash
npm i astro@7.2.0 @tailwindcss/vite@4.3.3 tailwindcss@4.3.3 @astrojs/sitemap@3.7.3 gsap@3.15.1 lenis@1.3.30 @fontsource/poppins@5.3.0 @fontsource/ibm-plex-sans-arabic@5.3.0
npm i -D @astrojs/check@0.9.12 typescript vitest@5.1.2 jsdom@31.0.1
```

- [ ] **Step 2: Astro, TS and Vitest config**

`astro.config.mjs`:
```js
// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://educore-website-cyan.vercel.app',
  trailingSlash: 'never',
  build: { format: 'file' },
  i18n: { locales: ['en', 'ar'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } } })],
  vite: { plugins: [tailwindcss()] },
});
```

`tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "site", "node_modules"]
}
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'] },
});
```

- [ ] **Step 3: Move assets into place (copy; `site/` stays until milestone 3)**

```bash
mkdir -p src/assets/img public/video
cp site/assets/img/*.png site/assets/img/*.jpg src/assets/img/
cp site/assets/img/favicon.ico public/favicon.ico
cp site/assets/video/* public/video/
```

- [ ] **Step 4: Temporary page, ignore files, Vercel config**

`src/pages/index.astro`:
```astro
<h1>Educore</h1>
```

Append to `.gitignore`:
```
node_modules/
dist/
.astro/
```

`vercel.json` (replace) — legacy redirects mirror `build.py` `REDIRECTS`:
```json
{
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "cleanUrls": true,
  "trailingSlash": false,
  "redirects": [
    { "source": "/educore-basic-module", "destination": "/modules-operations#sis", "permanent": true },
    { "source": "/educore-basic-module.html", "destination": "/modules-operations#sis", "permanent": true },
    { "source": "/educore-academic-module", "destination": "/modules-education", "permanent": true },
    { "source": "/educore-academic-module.html", "destination": "/modules-education", "permanent": true },
    { "source": "/educore-performance-analysis-module", "destination": "/modules-education#analysis", "permanent": true },
    { "source": "/educore-performance-analysis-module.html", "destination": "/modules-education#analysis", "permanent": true },
    { "source": "/educore-crm-module", "destination": "/modules-operations#crm", "permanent": true },
    { "source": "/educore-crm-module.html", "destination": "/modules-operations#crm", "permanent": true },
    { "source": "/educore-miscellaneous-module", "destination": "/modules-operations", "permanent": true },
    { "source": "/educore-miscellaneous-module.html", "destination": "/modules-operations", "permanent": true },
    { "source": "/educore-hrm-module", "destination": "/modules-hr", "permanent": true },
    { "source": "/educore-hrm-module.html", "destination": "/modules-hr", "permanent": true },
    { "source": "/educore-finance-module", "destination": "/modules-erp", "permanent": true },
    { "source": "/educore-finance-module.html", "destination": "/modules-erp", "permanent": true },
    { "source": "/modules-finance", "destination": "/modules-erp", "permanent": true },
    { "source": "/modules-finance.html", "destination": "/modules-erp", "permanent": true },
    { "source": "/educore-communicator-module", "destination": "/modules-communication#communicator", "permanent": true },
    { "source": "/educore-communicator-module.html", "destination": "/modules-communication#communicator", "permanent": true }
  ]
}
```

- [ ] **Step 5: Verify build**

Run: `npm run build`
Expected: `astro check` reports 0 errors; `dist/index.html` exists.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts vercel.json .gitignore src public
git commit -m "Scaffold Astro project with Tailwind, Vitest and Vercel config"
```

---

### Task 2: Built-output checker (links + legacy redirects)

**Files:**
- Create: `scripts/check-dist.mjs`, `scripts/check-dist.test.mjs`
- Modify: `package.json` (`build` script)

**Interfaces:**
- Produces: `checkDist(dist, { pending }) → { pages, errors, warnings }`, `checkRedirects(vercelJson) → string[]`, `resolveTarget(dist, url) → string | null`, constants `LEGACY_REDIRECTS`, `PENDING`.

- [ ] **Step 1: Write the failing test**

`scripts/check-dist.test.mjs`:
```js
import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDist, checkRedirects, resolveTarget, LEGACY_REDIRECTS } from './check-dist.mjs';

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run scripts/check-dist.test.mjs`
Expected: FAIL — cannot find module `./check-dist.mjs`.

- [ ] **Step 3: Implement**

`scripts/check-dist.mjs`:
```js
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

// Pages not built yet in this milestone: links to them are warnings, not errors. Shrinks to [] by milestone 3.
export const PENDING = [
  '/about', '/services', '/early-years', '/school', '/education-groups', '/features', '/modules',
  '/modules-education', '/modules-operations', '/modules-hr', '/modules-erp', '/modules-communication',
  '/modules-wellbeing', '/mobile-app', '/certificates', '/contact-us', '/get-started', '/registration',
  '/terms', '/privacy', '/ar',
];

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
  console.log(`check-dist: ${pages} pages, ${errors.length} errors, ${warnings.length} links to pending pages`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(errors.length ? 1 : 0);
}
```

- [ ] **Step 4: Run tests, wire into build**

Run: `npx vitest run scripts/check-dist.test.mjs` → PASS (3 tests).
Change `package.json` `build` to `"astro check && astro build && node scripts/check-dist.mjs"`.
Run: `npm run build` → ends with `check-dist: 1 pages, 0 errors, 0 links to pending pages`.

- [ ] **Step 5: Commit**

```bash
git add scripts package.json
git commit -m "Add built-output link and redirect checker"
```

---

### Task 3: i18n core (languages, routes, UI strings)

**Files:**
- Create: `src/i18n/lang.ts`, `src/i18n/routes.ts`, `src/i18n/ui.ts`, `src/i18n/i18n.test.ts`

**Interfaces:**
- Produces:
  - `type Lang = 'en' | 'ar'`, `type L<T = string> = { en: T; ar?: T }`, `pick<T>(v: L<T>, lang: Lang): T`, `dir(lang): 'ltr' | 'rtl'`
  - `stripLang(path): string`, `langFromPath(path): Lang`, `localizePath(path, lang): string`, `href(key, lang): string` (`'index'` → `/`)
  - `ui` (`{ en, ar }` with identical keys), `type UIKey`, `t(lang, key): string`

- [ ] **Step 1: Write the failing test**

`src/i18n/i18n.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { pick, dir } from './lang';
import { stripLang, langFromPath, localizePath, href } from './routes';
import { ui, t } from './ui';

describe('routes', () => {
  it('localizes paths both ways', () => {
    expect(localizePath('/about', 'ar')).toBe('/ar/about');
    expect(localizePath('/', 'ar')).toBe('/ar');
    expect(localizePath('/ar/about', 'en')).toBe('/about');
    expect(localizePath('/ar', 'en')).toBe('/');
    expect(localizePath('/about', 'en')).toBe('/about');
  });
  it('only treats a whole /ar segment as Arabic', () => {
    expect(langFromPath('/ar/school')).toBe('ar');
    expect(langFromPath('/architecture')).toBe('en');
    expect(stripLang('/architecture')).toBe('/architecture');
  });
  it('builds hrefs from page keys', () => {
    expect(href('index', 'en')).toBe('/');
    expect(href('index', 'ar')).toBe('/ar');
    expect(href('modules-hr', 'ar')).toBe('/ar/modules-hr');
  });
});

describe('lang', () => {
  it('pick falls back to English when Arabic is missing', () => {
    expect(pick({ en: 'Hi' }, 'ar')).toBe('Hi');
    expect(pick({ en: 'Hi', ar: 'مرحبا' }, 'ar')).toBe('مرحبا');
  });
  it('dir', () => expect(dir('ar')).toBe('rtl'));
});

describe('ui', () => {
  it('Arabic has a non-empty string for every English key', () => {
    for (const k of Object.keys(ui.en) as (keyof typeof ui.en)[]) expect(ui.ar[k], k).toBeTruthy();
  });
  it('t looks up by language', () => expect(t('ar', 'signIn')).toBe('تسجيل الدخول'));
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run src/i18n` → FAIL (modules missing).

- [ ] **Step 3: Implement**

`src/i18n/lang.ts`:
```ts
export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];

/** A translatable value. Arabic is optional until milestone 2; pick() falls back to English. */
export type L<T = string> = { en: T; ar?: T };

export function pick<T>(v: L<T>, lang: Lang): T {
  return lang === 'ar' && v.ar !== undefined ? v.ar : v.en;
}

export const dir = (lang: Lang): 'ltr' | 'rtl' => (lang === 'ar' ? 'rtl' : 'ltr');
```

`src/i18n/routes.ts`:
```ts
import type { Lang } from './lang';

const AR = /^\/ar(?=\/|$)/;

export const langFromPath = (path: string): Lang => (AR.test(path) ? 'ar' : 'en');

export const stripLang = (path: string): string => path.replace(AR, '') || '/';

export function localizePath(path: string, lang: Lang): string {
  const base = stripLang(path);
  if (lang === 'en') return base;
  return base === '/' ? '/ar' : `/ar${base}`;
}

/** Page key (as used in nav data, e.g. 'modules-hr') → URL for that language. */
export const href = (key: string, lang: Lang): string =>
  localizePath(key === 'index' ? '/' : `/${key}`, lang);
```

`src/i18n/ui.ts`:
```ts
import type { Lang } from './lang';

const en = {
  skip: 'Skip to content',
  menu: 'Menu',
  getQuote: 'Get a Quote',
  setupSchool: 'Setup School',
  signIn: 'Sign In',
  schoolSignIn: 'School Sign-in',
  schoolSignInSub: 'Staff & administrators',
  parentSignIn: 'Parent / Student Sign-in',
  parentSignInSub: 'Families & learners',
  allModules: 'All Modules',
  allModulesSub: 'Explore the full Educore suite',
  switchLang: 'العربية',
  backToTop: 'Back to top',
  whatsapp: 'Chat on WhatsApp',
  usefulLinks: 'Useful Links',
  contactUs: 'Contact Us',
  phone: 'Phone',
  address: 'Office 703, Wing B, DSO Headquarters Building, Dubai Silicon Oasis, Dubai, United Arab Emirates.',
  footerAbout:
    'Educore is an educational management system that serves as a core system for nurseries, early learning centers, primary schools and early intervention centers. Flexible enough to cater for any setting, easy to use and backed up by a great team of professionals who fully understand the childcare industry.',
  rights: 'Educore Systems and Technologies FZE. All rights reserved.',
  readMore: 'Read more',
  explore: 'Explore',
  talkToTeam: 'Talk to our team',
  playVideo: 'Play video',
  watchVideo: 'Watch video',
  ctaTitle: 'Join the Educore Revolution!',
  ctaText: 'Simplify, enhance, and transform your school management today with Educore’s all-encompassing platform.',
};

export type UIKey = keyof typeof en;

const ar: Record<UIKey, string> = {
  skip: 'تخطَّ إلى المحتوى',
  menu: 'القائمة',
  getQuote: 'اطلب عرض سعر',
  setupSchool: 'سجّل مدرستك',
  signIn: 'تسجيل الدخول',
  schoolSignIn: 'دخول المدرسة',
  schoolSignInSub: 'للموظفين والإداريين',
  parentSignIn: 'دخول أولياء الأمور والطلاب',
  parentSignInSub: 'للعائلات والمتعلمين',
  allModules: 'جميع الوحدات',
  allModulesSub: 'استكشف منظومة إديوكور كاملة',
  switchLang: 'English',
  backToTop: 'العودة إلى الأعلى',
  whatsapp: 'تواصل معنا عبر واتساب',
  usefulLinks: 'روابط مفيدة',
  contactUs: 'تواصل معنا',
  phone: 'الهاتف',
  address: 'مكتب 703، الجناح B، مبنى المقر الرئيسي لواحة دبي للسيليكون، دبي، الإمارات العربية المتحدة.',
  footerAbout:
    'إديوكور نظام لإدارة التعليم يشكّل المنظومة الأساسية لدور الحضانة ومراكز التعلّم المبكر والمدارس الابتدائية ومراكز التدخّل المبكر. مرن بما يكفي ليناسب أي بيئة تعليمية، سهل الاستخدام، ويقف خلفه فريق من المتخصصين الذين يفهمون قطاع رعاية الطفولة فهماً عميقاً.',
  rights: 'إديوكور للأنظمة والتقنيات م.م.ح. جميع الحقوق محفوظة.',
  readMore: 'اقرأ المزيد',
  explore: 'استكشف',
  talkToTeam: 'تحدّث إلى فريقنا',
  playVideo: 'تشغيل الفيديو',
  watchVideo: 'شاهد الفيديو',
  ctaTitle: 'انضم إلى ثورة إديوكور!',
  ctaText: 'بسّط إدارة مدرستك وطوّرها وانقلها إلى مستوى جديد اليوم مع منصة إديوكور المتكاملة.',
};

export const ui: Record<Lang, Record<UIKey, string>> = { en, ar };

export const t = (lang: Lang, key: UIKey): string => ui[lang][key];
```

- [ ] **Step 4: Run tests** — `npx vitest run src/i18n` → PASS.

- [ ] **Step 5: Commit**

```bash
git add src/i18n
git commit -m "Add i18n core: languages, localized routes and UI strings"
```

---

### Task 4: Icons, images and shared data

**Files:**
- Create: `src/lib/icons.ts`, `src/lib/brand-icons.ts` (generated), `src/lib/images.ts`, `src/data/nav.ts`, `src/data/areas.ts`, `src/data/apps.ts`, `src/data/certs.ts`, `src/data/videos.ts`, `src/components/ui/Icon.astro`, `src/components/ui/BrandIcon.astro`

**Interfaces:**
- Consumes: `L`, `UIKey` (Task 3).
- Produces: `ICONS`, `type IconName`; `BRAND`, `type BrandName`; `img(name: string): ImageMetadata` (throws on unknown name); `NAV: NavItem[]`, `SIGN_IN`, `FOOTER_LINKS`, `SOCIAL`, `CONTACT`; `AREAS: Area[]`; `APPS: App[]`; `CERTS: Cert[]`; `VIDEOS: Record<VideoKey, Video>`; `<Icon name class? />`, `<BrandIcon name class? />`.

- [ ] **Step 1: Generate icon modules from build.py (one-off)**

```bash
python3 - <<'EOF'
import json, re
src = open('build.py').read()
ns = {'__file__': 'build.py'}
exec(src[:src.index('# ---------------------------------------------------------------- layout')], ns)
brand = {k: v[1] for k, v in ns['SOCIAL'].items()}
brand['whatsapp'] = ns['WA']
brand['play'] = re.search(r"PLAY = '(.*?)'\n", src).group(1)
with open('src/lib/icons.ts', 'w') as f:
    f.write('// Line icons ported from the original build.py (24×24 viewBox, stroked; inner SVG markup).\n')
    f.write('export const ICONS = ' + json.dumps(ns['P'], indent=2, ensure_ascii=False) + ' as const;\n\nexport type IconName = keyof typeof ICONS;\n')
with open('src/lib/brand-icons.ts', 'w') as f:
    f.write('// Filled brand and control icons (complete <svg> strings) ported from build.py.\n')
    f.write('export const BRAND = ' + json.dumps(brand, indent=2, ensure_ascii=False) + ' as const;\n\nexport type BrandName = keyof typeof BRAND;\n')
EOF
```

- [ ] **Step 2: Icon components and image helper**

`src/components/ui/Icon.astro`:
```astro
---
import { ICONS, type IconName } from '../../lib/icons';
interface Props { name: IconName; class?: string }
const { name, class: cls = 'size-5' } = Astro.props;
---
<svg class={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" set:html={ICONS[name]} />
```

`src/components/ui/BrandIcon.astro`:
```astro
---
import { BRAND, type BrandName } from '../../lib/brand-icons';
interface Props { name: BrandName; class?: string }
const { name, class: cls = 'size-5' } = Astro.props;
---
<span class:list={['inline-block [&>svg]:size-full', cls]} aria-hidden="true" set:html={BRAND[name]} />
```

`src/lib/images.ts`:
```ts
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/*.{png,jpg,jpeg}', { eager: true });

/** Image from src/assets/img by file name. Throws at build time if it does not exist. */
export function img(name: string): ImageMetadata {
  const m = files[`/src/assets/img/${name}`];
  if (!m) throw new Error(`Missing image: ${name}`);
  return m.default;
}
```

- [ ] **Step 3: Data files**

`src/data/nav.ts`:
```ts
import type { L } from '../i18n/lang';
import type { UIKey } from '../i18n/ui';
import type { IconName } from '../lib/icons';
import type { BrandName } from '../lib/brand-icons';

export interface NavChild { key: string; label: L; desc: L; icon: IconName }
export interface NavItem { key: string; label: L; match: string[]; children?: NavChild[] }

const SERVICE_KEYS = ['services', 'early-years', 'school', 'education-groups'];
const MODULE_KEYS = ['modules', 'mobile-app', 'modules-education', 'modules-operations', 'modules-hr', 'modules-erp', 'modules-communication', 'modules-wellbeing'];

export const NAV: NavItem[] = [
  { key: 'index', label: { en: 'Home' }, match: ['index'] },
  { key: 'about', label: { en: 'About' }, match: ['about'] },
  {
    key: 'services', label: { en: 'Services' }, match: SERVICE_KEYS, children: [
      { key: 'early-years', label: { en: 'Early Years' }, desc: { en: 'Curriculum compass for nurseries & ECE' }, icon: 'baby' },
      { key: 'school', label: { en: 'School' }, desc: { en: 'All-in-one school management system' }, icon: 'school' },
      { key: 'education-groups', label: { en: 'Education Institution' }, desc: { en: 'Multi-school control for groups' }, icon: 'building' },
    ],
  },
  { key: 'features', label: { en: 'Features' }, match: ['features'] },
  {
    key: 'modules', label: { en: 'Modules' }, match: MODULE_KEYS, children: [
      { key: 'modules-education', label: { en: 'Education' }, desc: { en: 'LMS, Early Years, IB, Attendance, Appointment, Analysis, Library, Digital Library, Timetable, ECA' }, icon: 'book' },
      { key: 'modules-operations', label: { en: 'Operations' }, desc: { en: 'SIS, CRM, Admission, Workflow, Transport, Dismissal, Menu, Withdrawal, Report Center' }, icon: 'gear' },
      { key: 'modules-hr', label: { en: 'HR' }, desc: { en: 'HRM, Recruitment, Payroll, Evaluation, AdminEvaluation, Teams' }, icon: 'team' },
      { key: 'modules-erp', label: { en: 'ERP' }, desc: { en: 'Billing, Finance, Assets, Inventory, Payments, Budgets, Marketplace, External Operations' }, icon: 'db' },
      { key: 'modules-communication', label: { en: 'Communication' }, desc: { en: 'Communicator, Alumni, Chat Monitor, EducoreParent, EducoreTeacher' }, icon: 'chat' },
      { key: 'modules-wellbeing', label: { en: 'Well-being' }, desc: { en: 'Health, SEN, Concerns, SEP' }, icon: 'pulse' },
    ],
  },
  { key: 'certificates', label: { en: 'Certifications' }, match: ['certificates'] },
  { key: 'contact-us', label: { en: 'Contact' }, match: ['contact-us'] },
];

export const SIGN_IN: { url: string; icon: IconName; label: UIKey; sub: UIKey }[] = [
  { url: 'https://academic.educore.io/', icon: 'school', label: 'schoolSignIn', sub: 'schoolSignInSub' },
  { url: 'https://parent.educore.io/', icon: 'users', label: 'parentSignIn', sub: 'parentSignInSub' },
];

export const FOOTER_LINKS: { key: string; label: L }[] = [
  { key: 'index', label: { en: 'Home' } },
  { key: 'about', label: { en: 'About Us' } },
  { key: 'services', label: { en: 'Services' } },
  { key: 'features', label: { en: 'Features' } },
  { key: 'modules', label: { en: 'Modules' } },
  { key: 'terms', label: { en: 'Terms of Service' } },
  { key: 'privacy', label: { en: 'Privacy & Policy' } },
];

export const SOCIAL: { name: string; url: string; icon: BrandName }[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/educoreme', icon: 'facebook' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/ieducore/', icon: 'linkedin' },
  { name: 'YouTube', url: 'https://www.youtube.com/@educoresystemstechnologies8012', icon: 'youtube' },
  { name: 'Instagram', url: 'https://www.instagram.com/educoresystemstechnologies', icon: 'instagram' },
];

export const CONTACT = {
  tel: '+971504051555',
  telLabel: '+971 50 405 1555',
  email: 'info@ieducore.com',
  whatsapp: 'https://wa.me/971504051555',
  map: 'https://www.google.com/maps/search/?api=1&query=Educore+Systems+and+Technologies+Dubai+Silicon+Oasis',
};
```

`src/data/areas.ts`:
```ts
import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';

export interface Area { key: string; name: L; color: string; icon: IconName; img: string; lead: L; modules: string[] }

/** The six module areas. Module names are product names and are not translated. */
export const AREAS: Area[] = [
  { key: 'education', name: { en: 'Education' }, color: '#00A9E6', icon: 'book', img: 'academic-module.png',
    lead: { en: 'Everything teachers and academic leaders use every day: learning, early years, attendance, appointments, results, library, timetables and extracurricular activities.' },
    modules: ['EducoreLMS', 'EducoreEY', 'EducoreIB', 'EducoreAttendance', 'EducoreAppointment', 'EducoreAnalysis', 'EducoreLibrary', 'EducoreDigitalLibrary', 'EducoreTimetable', 'EducoreECA'] },
  { key: 'operations', name: { en: 'Operations' }, color: '#6A3FD0', icon: 'gear', img: 'school-operations.png',
    lead: { en: 'The daily running of the school: student records, enquiries and admissions, approvals, transport, dismissal, menus, withdrawals and reports.' },
    modules: ['EducoreSIS', 'EducoreCRM', 'EducoreAdmission', 'EducoreWorkflow', 'EducoreTransport', 'EducoreDismissal', 'EducoreMenu', 'EducoreWithdrawal', 'EducoreReportCenter'] },
  { key: 'hr', name: { en: 'HR' }, color: '#B43BEF', icon: 'team', img: 'HRM-module.png',
    lead: { en: 'Your staff from hiring to payroll: records, recruitment, payroll, evaluation and the staff team app.' },
    modules: ['EducoreHRM', 'EducoreRecruitment', 'EducorePayroll', 'EducoreEvaluation', 'EducoreAdminEvaluation', 'EducoreTeams'] },
  { key: 'erp', name: { en: 'ERP' }, color: '#E0249A', icon: 'db', img: 'educore-finance-module.png',
    lead: { en: 'The school’s resources and money: billing with ZATCA e-invoicing, accounts, assets, inventory, payments, budgets, the school marketplace and external sales.' },
    modules: ['EducoreBilling', 'EducoreFinance', 'EducoreAssets', 'EducoreInventory', 'EducorePayments', 'EducoreBudgets', 'EducoreMarketplace', 'EducoreExternalOperations'] },
  { key: 'communication', name: { en: 'Communication' }, color: '#00A9E6', icon: 'chat', img: 'module-EducoreCommunicator.png',
    lead: { en: 'Keeping your community connected: announcements and updates, alumni, chat oversight, and the parent and teacher apps.' },
    modules: ['EducoreCommunicator', 'EducoreAlumni', 'EducoreChatMonitor', 'EducoreParent', 'EducoreTeacher'] },
  { key: 'wellbeing', name: { en: 'Well-being' }, color: '#5DAE3B', icon: 'pulse', img: 'feature-3.png',
    lead: { en: 'Caring for every student: health, special educational needs, concerns and positive behaviour.' },
    modules: ['EducoreHealth', 'EducoreSEN', 'EducoreConcerns', 'EducoreSEP'] },
];

export const areaHref = (a: Area) => `modules-${a.key}`;
```

`src/data/apps.ts`:
```ts
import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';

export interface App { name: string; icon: IconName; desc: L; screen: string }

export const APPS: App[] = [
  { name: 'EducoreParent', icon: 'users', screen: 'feature-1.png', desc: { en: 'Instant access to everything about their child, daily reports, activities, notifications, fee payments and attendance.' } },
  { name: 'EducoreTeacher', icon: 'grad', screen: 'feature-2.png', desc: { en: 'Create and share assignments and schedules, record observations and run tailored online assessments.' } },
  { name: 'EducoreHealth', icon: 'heart', screen: 'feature-3.png', desc: { en: 'Connected to the Health Module: declaration forms and health logs for students, employees and visitors.' } },
  { name: 'EducoreForms', icon: 'form', screen: 'feature-4.png', desc: { en: 'Used by school receptions to capture visitor data for follow-up and tracking, and to power admissions.' } },
  { name: 'EducoreTeam', icon: 'team', screen: 'feature-5.png', desc: { en: 'Staff notifications linked to HR & Payroll, with documents and leave records always at hand.' } },
  { name: 'EducoreStudent', icon: 'book', screen: 'feature-6.png', desc: { en: 'Distance learning made easy: lesson plans, homework, curricula, sessional exams and performance.' } },
  { name: 'EducoreAttendance', icon: 'qr', screen: 'feature-7.png', desc: { en: 'Mark daily staff attendance by proximity card or QR code, linked directly to HR & Payroll.' } },
  { name: 'EducoreAppraisal', icon: 'award', screen: 'feature-8.png', desc: { en: 'Design appraisal questionnaires, set benchmarks, run periodic staff appraisals and generate reports.' } },
];
```

`src/data/certs.ts`:
```ts
import type { L } from '../i18n/lang';

export interface Cert { img: string; title: string; sub: L }

export const CERTS: Cert[] = [
  { img: 'certificate1.png', title: 'ISO 9001:2015', sub: { en: 'Quality management' } },
  { img: 'certificate2.png', title: 'ISO 27001:2022', sub: { en: 'Information security' } },
  { img: 'certificate3.png', title: 'Oracle Cloud', sub: { en: 'OCI partner' } },
  { img: 'certificate4.png', title: 'MySQL HeatWave', sub: { en: 'Official partner' } },
  { img: 'certificate5.png', title: 'HIK Vision', sub: { en: 'Security solutions' } },
];
```

`src/data/videos.ts`:
```ts
import type { L } from '../i18n/lang';

export interface Video { yt: string; title: L; duration: string }

/** Educore's own YouTube videos (thumbnails saved as src/assets/img/yt-<id>.jpg). */
export const VIDEOS = {
  home: { yt: '5IMLWCYQXzY', title: { en: "Advance Your School Management with Educore's 360° Holistic System" }, duration: '1:23' },
  montessori: { yt: 'niKLfuWlclY', title: { en: "Empower Young Minds with Educore's Montessori Curriculum" }, duration: '1:08' },
  lms: { yt: '9FjHfAEq3-c', title: { en: 'Smart Assessment Solutions with Educore' }, duration: '2:14' },
  ey: { yt: 'Wrn8m0IKcmA', title: { en: 'Educore Observation Module Helps ECE Centers Meet Regulatory Compliance' }, duration: '1:17' },
  attendance: { yt: 'WIhpYhLL-N4', title: { en: "Transform Your School's Attendance Management with Educore" }, duration: '0:52' },
  analysis: { yt: 'B1oxD5FP8V0', title: { en: 'Academic Analytics in Educore' }, duration: '1:25' },
  crm: { yt: 'iZXNZlNv6Fs', title: { en: "Revamp Your School's Registration Process with EducoreCRM" }, duration: '1:33' },
  admission: { yt: '_gOgjRaV-C8', title: { en: 'Increase Admissions with the Educore Registration Workflow' }, duration: '1:53' },
  payments: { yt: 'wTkPcW77qng', title: { en: 'A New Era of School Payments with Educore' }, duration: '1:43' },
  communicator: { yt: 'fDWs-0I8bU0', title: { en: 'Seamless School Communication with the Educore Communication Console' }, duration: '2:18' },
  parent: { yt: 'kcSSWLqaJ3k', title: { en: 'Re-Enrollment Made Easy with EducoreParent' }, duration: '0:44' },
  teacher: { yt: 'rIlO68ynWSs', title: { en: 'Observations with the EducoreTeacher App' }, duration: '1:34' },
  health: { yt: 'L1hv5zz8iuQ', title: { en: "Educore's Health Feature" }, duration: '1:45' },
} satisfies Record<string, Video>;

export type VideoKey = keyof typeof VIDEOS;
```

- [ ] **Step 4: Verify every referenced image exists (type-check + build)**

Temporarily render all data images in `src/pages/index.astro`:
```astro
---
import { img } from '../lib/images';
import { AREAS } from '../data/areas';
import { APPS } from '../data/apps';
import { CERTS } from '../data/certs';
import { VIDEOS } from '../data/videos';
const names = [...AREAS.map(a => a.img), ...APPS.map(a => a.screen), ...CERTS.map(c => c.img), ...Object.values(VIDEOS).map(v => `yt-${v.yt}.jpg`)];
names.forEach(img);
---
<h1>Educore</h1>
```
Run: `npm run build` → PASS (any missing image throws `Missing image: …`).

- [ ] **Step 5: Commit**

```bash
git add src/lib src/data src/components/ui src/pages/index.astro
git commit -m "Port icons, images and shared data from build.py"
```

---

### Task 5: Motion utilities (TDD)

**Files:**
- Create: `src/motion/utils.ts`, `src/motion/utils.test.ts`

**Interfaces:**
- Produces: `type MotionMode = 'full' | 'lite' | 'none'`, `motionMode(win?: Pick<Window,'matchMedia'>): MotionMode`, `splitWords(el: HTMLElement): HTMLElement[]` (returns inner `.w-i` spans; idempotent), `formatCount(n: number): string`.

- [ ] **Step 1: Write the failing test**

`src/motion/utils.test.ts`:
```ts
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { formatCount, motionMode, splitWords } from './utils';

const fakeWin = (on: string[]) =>
  ({ matchMedia: (q: string) => ({ matches: on.some((s) => q.includes(s)) }) }) as unknown as Pick<Window, 'matchMedia'>;

describe('motionMode', () => {
  it('is none when the user prefers reduced motion', () => expect(motionMode(fakeWin(['prefers-reduced-motion']))).toBe('none'));
  it('is lite on small screens or touch', () => expect(motionMode(fakeWin(['max-width']))).toBe('lite'));
  it('is full otherwise', () => expect(motionMode(fakeWin([]))).toBe('full'));
});

describe('splitWords', () => {
  it('wraps each word and keeps text and nested elements intact', () => {
    const h = document.createElement('h1');
    h.innerHTML = 'Educore is <span class="grad-text">Holistic Experience</span>';
    expect(splitWords(h).map((w) => w.textContent)).toEqual(['Educore', 'is', 'Holistic', 'Experience']);
    expect(h.textContent).toBe('Educore is Holistic Experience');
    expect(h.querySelector('.grad-text .w > .w-i')?.textContent).toBe('Holistic');
  });
  it('is idempotent', () => {
    const h = document.createElement('h2');
    h.textContent = 'one two';
    splitWords(h);
    expect(splitWords(h)).toHaveLength(2);
    expect(h.querySelectorAll('.w')).toHaveLength(2);
  });
  it('keeps Arabic words whole so letters stay joined', () => {
    const h = document.createElement('h1');
    h.textContent = 'منصة إديوكور الشاملة';
    expect(splitWords(h).map((w) => w.textContent)).toEqual(['منصة', 'إديوكور', 'الشاملة']);
  });
});

describe('formatCount', () => {
  it('rounds and uses Western digits with separators', () => expect(formatCount(81336.6)).toBe('81,337'));
});
```

- [ ] **Step 2: Run to verify it fails** — `npx vitest run src/motion` → FAIL.

- [ ] **Step 3: Implement**

`src/motion/utils.ts`:
```ts
export type MotionMode = 'full' | 'lite' | 'none';

/** full = desktop pointer; lite = small or touch screens (reveals only); none = reduced motion. */
export function motionMode(win: Pick<Window, 'matchMedia'> = window): MotionMode {
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  if (win.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return 'lite';
  return 'full';
}

/** Wraps every word in <span class="w"><span class="w-i">word</span></span> for masked reveals. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return [...el.querySelectorAll<HTMLElement>('.w-i')];
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.ELEMENT_NODE) { walk(child); continue; }
      if (child.nodeType !== Node.TEXT_NODE) continue;
      const frag = document.createDocumentFragment();
      for (const part of (child.textContent ?? '').split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const outer = document.createElement('span');
        outer.className = 'w';
        const inner = document.createElement('span');
        inner.className = 'w-i';
        inner.textContent = part;
        outer.append(inner);
        frag.append(outer);
        words.push(inner);
      }
      child.replaceWith(frag);
    }
  };
  walk(el);
  el.dataset.splitDone = '1';
  return words;
}

export const formatCount = (n: number): string => Math.round(n).toLocaleString('en-US');
```

- [ ] **Step 4: Run tests** — `npx vitest run src/motion` → PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add src/motion
git commit -m "Add motion utilities: mode detection, word splitting, count formatting"
```

---

### Task 6: Global styles + motion module + base layout

**Files:**
- Create: `src/styles/global.css`, `src/motion/motion.ts`, `src/layouts/BaseLayout.astro`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `motionMode`, `splitWords`, `formatCount` (Task 5); `Lang`, `dir`, `localizePath`, `stripLang`, `t` (Task 3).
- Produces:
  - `initMotion(): void`, `destroyMotion(): void`, `scrollToTop(): void`
  - Attributes: `data-reveal="up|start|end|zoom|fade"` (+ `data-delay="0.2"`), `data-stagger` (animates children), `data-split` (word reveal), `data-count="137"` (element text = final number in HTML), `data-magnetic`, `data-tilt` (+ optional ancestor `data-tilt-area`), `data-spotlight`, `data-tour` / `data-tour-step="i"` / `data-tour-shot="i"`.
  - `<html data-motion="full|lite|none">` set before first paint.
  - CSS classes: `container-x`, `section`, `btn btn-primary|btn-ghost|btn-light|btn-outline-light|btn-sm`, `grad-text`, `eyebrow`, `link-arrow`, `card`, `glass`, `marquee` + `marquee-track[.reverse]`.
  - `BaseLayout` props: `{ lang: Lang; active: string; title: string; description: string }`.

- [ ] **Step 1: global.css**

`src/styles/global.css`:
```css
@import "@fontsource/poppins/400.css";
@import "@fontsource/poppins/500.css";
@import "@fontsource/poppins/600.css";
@import "@fontsource/poppins/700.css";
@import "@fontsource/ibm-plex-sans-arabic/400.css";
@import "@fontsource/ibm-plex-sans-arabic/500.css";
@import "@fontsource/ibm-plex-sans-arabic/600.css";
@import "@fontsource/ibm-plex-sans-arabic/700.css";
@import "lenis/dist/lenis.css";
@import "tailwindcss";

@theme {
  --color-navy: #0B2240;
  --color-navy-2: #12305a;
  --color-cyan: #00C0FE;
  --color-purple: #B43BEF;
  --color-blue: #007AFF;
  --color-ink: #0B2240;
  --color-body: #4B5563;
  --color-muted: #6B7280;
  --color-line: #E6EAF2;
  --color-soft: #F5F8FD;
  --font-sans: "Poppins", "IBM Plex Sans Arabic", ui-sans-serif, system-ui, sans-serif;
  --font-arabic: "IBM Plex Sans Arabic", "Poppins", ui-sans-serif, system-ui, sans-serif;
  --ease-out-expo: cubic-bezier(.16, 1, .3, 1);
}

:root {
  --grad: linear-gradient(120deg, #B43BEF 0%, #007AFF 55%, #00C0FE 100%);
  --shadow-soft: 0 12px 40px -12px rgb(11 34 64 / .18);
  --shadow-lift: 0 30px 80px -24px rgb(11 34 64 / .32);
  interpolate-size: allow-keywords;
}

/* ---------- base ---------- */
html { -webkit-text-size-adjust: 100%; }
body { font-family: var(--font-sans); color: var(--color-body); background: #fff; line-height: 1.65; overflow-x: clip; -webkit-font-smoothing: antialiased; }
[dir="rtl"] body { font-family: var(--font-arabic); }
h1, h2, h3, h4 { color: var(--color-ink); font-weight: 700; letter-spacing: -.02em; line-height: 1.12; text-wrap: balance; }
[dir="rtl"] :is(h1, h2, h3, h4) { letter-spacing: 0; line-height: 1.35; }
h2 { font-size: clamp(1.9rem, 3.6vw, 3rem); }
h3 { font-size: clamp(1.15rem, 1.6vw, 1.35rem); letter-spacing: -.01em; }
::selection { background: var(--color-cyan); color: var(--color-navy); }
img { max-width: 100%; height: auto; }
.skip { position: absolute; inset-inline-start: 12px; top: -60px; z-index: 100; padding: 10px 16px; border-radius: 12px; background: var(--color-navy); color: #fff; }
.skip:focus { top: 12px; }
:focus-visible { outline: 2px solid var(--color-blue); outline-offset: 3px; border-radius: 6px; }

/* ---------- layout + primitives ---------- */
.container-x { width: min(100% - 32px, 1240px); margin-inline: auto; }
.section { padding-block: clamp(72px, 10vw, 128px); }
.bg-soft-grad { background: linear-gradient(180deg, #fff 0%, var(--color-soft) 18%, var(--color-soft) 82%, #fff 100%); }
.grad-text, .grad-text .w-i { background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.eyebrow { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--color-blue); background: rgb(0 122 255 / .08); outline: 1px solid rgb(0 122 255 / .14); }
.glass { background: rgb(255 255 255 / .72); backdrop-filter: blur(16px) saturate(1.4); outline: 1px solid rgb(255 255 255 / .7); }

.btn { display: inline-flex; align-items: center; gap: .5rem; border-radius: 999px; padding: .85rem 1.5rem; font-size: 15px; font-weight: 600; line-height: 1; white-space: nowrap; transition: background-position .6s var(--ease-out-expo), box-shadow .4s, background-color .3s, color .3s; }
.btn-sm { padding: .65rem 1.1rem; font-size: 14px; }
.btn-primary { color: #fff; background: var(--grad); background-size: 180% 100%; box-shadow: 0 10px 30px -10px rgb(0 122 255 / .6); }
.btn-primary:hover { background-position: 100% 0; box-shadow: 0 18px 40px -12px rgb(180 59 239 / .6); }
.btn-ghost { color: var(--color-ink); background: rgb(255 255 255 / .7); outline: 1px solid var(--color-line); backdrop-filter: blur(8px); }
.btn-ghost:hover { outline-color: rgb(0 122 255 / .4); }
.btn-light { color: var(--color-navy); background: #fff; }
.btn-outline-light { color: #fff; outline: 1px solid rgb(255 255 255 / .3); }
.btn-outline-light:hover { background: rgb(255 255 255 / .1); }
.link-arrow { display: inline-flex; align-items: center; gap: .4rem; font-weight: 600; color: var(--color-blue); }
.link-arrow svg { transition: transform .4s var(--ease-out-expo); }
.link-arrow:hover svg { transform: translateX(4px); }
[dir="rtl"] .link-arrow:hover svg { transform: translateX(-4px) scaleX(-1); }

.card { position: relative; border-radius: 24px; background: #fff; outline: 1px solid var(--color-line); box-shadow: 0 1px 2px rgb(11 34 64 / .04); transition: transform .5s var(--ease-out-expo), box-shadow .5s var(--ease-out-expo), outline-color .3s; }
.card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lift); outline-color: rgb(0 122 255 / .25); }

/* ---------- spotlight (Magic UI pattern) ---------- */
[data-spotlight] { isolation: isolate; }
[data-spotlight]::before { content: ""; position: absolute; inset: 0; border-radius: inherit; z-index: -1; pointer-events: none; opacity: 0; transition: opacity .35s; background: radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgb(0 192 254 / .14), rgb(180 59 239 / .06) 35%, transparent 60%); }
[data-spotlight]:hover::before { opacity: 1; }

/* ---------- marquee (CSS loop; mirrors in RTL) ---------- */
.marquee { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent); }
.marquee-track { display: flex; width: max-content; animation: marquee var(--dur, 40s) linear infinite; }
.marquee-track > * { margin-inline-end: 16px; }
.marquee-track.reverse { animation-direction: reverse; }
.marquee:hover .marquee-track { animation-play-state: paused; }
[dir="rtl"] .marquee-track { animation-name: marquee-rtl; }
@keyframes marquee { to { transform: translateX(-50%); } }
@keyframes marquee-rtl { to { transform: translateX(50%); } }

/* ---------- motion states ---------- */
/* Hidden only while JS motion is active; data-motion="none" (reduced motion or JS failure) shows everything. */
:is([data-motion="full"], [data-motion="lite"]) :is([data-reveal], [data-split], [data-stagger] > *) { opacity: 0; }
.w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .14em; margin-bottom: -.14em; }
.w-i { display: inline-block; will-change: transform; }
[data-motion="none"] *, [data-motion="none"] *::before, [data-motion="none"] *::after { animation-duration: 0s !important; animation-iteration-count: 1 !important; transition-duration: 0s !important; }
```

- [ ] **Step 2: motion.ts**

`src/motion/motion.ts`:
```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { formatCount, motionMode, splitWords } from './utils';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let ac: AbortController | null = null;

const ONCE = { start: 'top 88%', once: true } as const;
const isRtl = () => document.documentElement.dir === 'rtl';
const delayOf = (el: HTMLElement) => Number(el.dataset.delay ?? 0);

/** Runs on every page load (including Astro view transitions). Safe to call repeatedly. */
export function initMotion(): void {
  destroyMotion();
  const mode = motionMode();
  document.documentElement.dataset.motion = mode;
  (window as Window & { __motion?: boolean }).__motion = true;
  if (mode === 'none') return;

  ac = new AbortController();
  const { signal } = ac;
  if (mode === 'full') startLenis();
  ctx = gsap.context(() => {
    splits();
    reveals();
    staggers();
    counters();
    tours();
    if (mode === 'full') {
      magnetic(signal);
      tilt(signal);
    }
  });
  spotlight(signal);
}

export function destroyMotion(): void {
  ctx?.revert();
  ctx = null;
  ac?.abort();
  ac = null;
  if (lenis) {
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = null;
  }
}

export function scrollToTop(): void {
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === 'none' ? 'auto' : 'smooth' });
}

function raf(time: number) {
  lenis?.raf(time * 1000);
}

function startLenis() {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
}

function splits() {
  gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(el, { autoAlpha: 1 });
    gsap.fromTo(words, { yPercent: 115 }, {
      yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.055, delay: delayOf(el),
      scrollTrigger: { trigger: el, ...ONCE },
    });
  });
}

function reveals() {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    const kind = el.dataset.reveal || 'up';
    // 'start'/'end' are logical sides, so they mirror in RTL.
    const dx = kind === 'start' ? -48 : kind === 'end' ? 48 : 0;
    gsap.fromTo(el,
      { autoAlpha: 0, y: kind === 'up' ? 32 : 0, x: isRtl() ? -dx : dx, scale: kind === 'zoom' ? 0.94 : 1 },
      { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: 1, ease: 'power3.out', delay: delayOf(el), scrollTrigger: { trigger: el, ...ONCE } });
  });
}

function staggers() {
  gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((el) => {
    gsap.fromTo(el.children, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: el, ...ONCE },
    });
  });
}

function counters() {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const state = { v: 0 };
    el.textContent = formatCount(0);
    gsap.to(state, {
      v: target, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, ...ONCE },
      onUpdate: () => { el.textContent = formatCount(state.v); },
    });
  });
}

function tours() {
  document.querySelectorAll<HTMLElement>('[data-tour]').forEach((tour) => {
    const steps = [...tour.querySelectorAll<HTMLElement>('[data-tour-step]')];
    const shots = [...tour.querySelectorAll<HTMLElement>('[data-tour-shot]')];
    const activate = (i: number) => {
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      shots.forEach((s, k) => s.classList.toggle('is-active', k === i));
    };
    steps.forEach((step, i) => ScrollTrigger.create({
      trigger: step, start: 'top 60%', end: 'bottom 60%',
      onToggle: (self) => { if (self.isActive) activate(i); },
    }));
  });
}

function magnetic(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    }, { signal });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); }, { signal });
  });
}

function tilt(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const area = el.closest<HTMLElement>('[data-tilt-area]') ?? el;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    }, { signal });
    area.addEventListener('pointerleave', () => { rx(0); ry(0); }, { signal });
  });
}

function spotlight(signal: AbortSignal) {
  document.addEventListener('pointermove', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { signal, passive: true });
}
```

- [ ] **Step 3: BaseLayout.astro**

`src/layouts/BaseLayout.astro` (Header/Footer are added in Task 7):
```astro
---
import '../styles/global.css';
import { ClientRouter } from 'astro:transitions';
import { type Lang, dir } from '../i18n/lang';
import { localizePath, stripLang } from '../i18n/routes';
import { t } from '../i18n/ui';

interface Props { lang: Lang; active: string; title: string; description: string }
const { lang, title, description } = Astro.props;
const path = stripLang(Astro.url.pathname);
const site = Astro.site!;
---
<!doctype html>
<html lang={lang} dir={dir(lang)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta name="theme-color" content="#0B2240" />
    <link rel="icon" href="/favicon.ico" />
    <link rel="canonical" href={new URL(Astro.url.pathname, site)} />
    <link rel="alternate" hreflang="en" href={new URL(localizePath(path, 'en'), site)} />
    <link rel="alternate" hreflang="ar" href={new URL(localizePath(path, 'ar'), site)} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <script is:inline data-astro-rerun>
      (function () {
        var r = document.documentElement, m = window.matchMedia;
        r.dataset.motion = m('(prefers-reduced-motion: reduce)').matches ? 'none'
          : m('(max-width: 767px), (pointer: coarse)').matches ? 'lite' : 'full';
        setTimeout(function () { if (!window.__motion) r.dataset.motion = 'none'; }, 3000);
      })();
    </script>
    <ClientRouter />
  </head>
  <body>
    <a class="skip" href="#main">{t(lang, 'skip')}</a>
    <main id="main"><slot /></main>
    <script>
      import { initMotion, destroyMotion } from '../motion/motion';
      document.addEventListener('astro:page-load', initMotion);
      document.addEventListener('astro:before-swap', destroyMotion);
    </script>
  </body>
</html>
```

- [ ] **Step 4: Smoke page exercising the motion attributes**

`src/pages/index.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout lang="en" active="index" title="Educore" description="Educore">
  <section class="section container-x">
    <h1 data-split>Educore is a 360-degree <span class="grad-text">Holistic Experience</span></h1>
    <p data-reveal>Reveal</p>
    <b data-count="81337">81,337</b>
    <div style="height:150vh"></div>
  </section>
</BaseLayout>
```

Add the dev server to `~/everything/.claude/launch.json` `configurations`:
```json
{ "name": "educore-astro", "runtimeExecutable": "npm", "runtimeArgs": ["--prefix", "educore-redesign", "run", "dev"], "port": 5182 }
```

Run: `npm run build` → PASS. Then `preview_start {name: "educore-astro"}`; with `javascript_tool` confirm `document.documentElement.dataset.motion === 'full'`, `document.querySelectorAll('h1 .w').length === 5`, no console errors; after scrolling, the counter reads `81,337`.

- [ ] **Step 5: Commit**

```bash
git add src/styles src/motion/motion.ts src/layouts src/pages/index.astro
git commit -m "Add design tokens, motion system and base layout"
```

---

### Task 7: Header and footer

**Files:**
- Create: `src/components/layout/Header.astro`, `src/components/layout/Footer.astro`
- Modify: `src/layouts/BaseLayout.astro` (render Header before `<main>`, Footer after), `src/styles/global.css` (append header/footer CSS)

**Interfaces:**
- Consumes: `NAV`, `SIGN_IN`, `FOOTER_LINKS`, `SOCIAL`, `CONTACT` (Task 4); `href`, `localizePath`, `stripLang`, `pick`, `t`; `scrollToTop` (Task 6).
- Produces: `<Header lang active />`, `<Footer lang />`.

- [ ] **Step 1: Header.astro**

```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import { NAV, SIGN_IN } from '../../data/nav';
import { type Lang, pick } from '../../i18n/lang';
import { href, localizePath, stripLang } from '../../i18n/routes';
import { t } from '../../i18n/ui';
import { img } from '../../lib/images';

interface Props { lang: Lang; active: string }
const { lang, active } = Astro.props;
const other: Lang = lang === 'en' ? 'ar' : 'en';
const switchHref = localizePath(stripLang(Astro.url.pathname), other);
---
<div class="scroll-progress" data-progress aria-hidden="true"></div>
<header class="site-header" data-header>
  <div class="container-x">
    <div class="bar">
      <a href={href('index', lang)} class="shrink-0" aria-label="Educore">
        <Image src={img('logo.png')} alt="Educore, Systems and Technologies" width={150} class="h-auto w-[128px] lg:w-[150px]" loading="eager" />
      </a>
      <nav class="ms-auto hidden lg:block" aria-label="Main">
        <ul class="flex items-center gap-0.5">
          {NAV.map((item) => item.children ? (
            <li class="relative" data-drop>
              <button type="button" class:list={['nav-link', item.match.includes(active) && 'is-active']} aria-expanded="false">
                {pick(item.label, lang)}<Icon name="chev" class="size-4 transition-transform" />
              </button>
              <div class:list={['drop', item.children.length > 4 && 'drop-wide']}>
                {item.children.map((c) => (
                  <a href={href(c.key, lang)} class="drop-item">
                    <span class="drop-ic"><Icon name={c.icon} /></span>
                    <span><b>{pick(c.label, lang)}</b><small>{pick(c.desc, lang)}</small></span>
                  </a>
                ))}
                {item.key === 'modules' && (
                  <a href={href('modules', lang)} class="drop-item">
                    <span class="drop-ic"><Icon name="layers" /></span>
                    <span><b>{t(lang, 'allModules')}</b><small>{t(lang, 'allModulesSub')}</small></span>
                  </a>
                )}
              </div>
            </li>
          ) : (
            <li><a href={href(item.key, lang)} class:list={['nav-link', item.match.includes(active) && 'is-active']}>{pick(item.label, lang)}</a></li>
          ))}
          <li class="relative" data-drop>
            <button type="button" class="nav-link" aria-expanded="false">{t(lang, 'signIn')}<Icon name="chev" class="size-4 transition-transform" /></button>
            <div class="drop drop-end">
              {SIGN_IN.map((s) => (
                <a href={s.url} class="drop-item">
                  <span class="drop-ic"><Icon name={s.icon} /></span>
                  <span><b>{t(lang, s.label)}</b><small>{t(lang, s.sub)}</small></span>
                </a>
              ))}
            </div>
          </li>
        </ul>
      </nav>
      <a href={switchHref} class="lang-switch ms-auto lg:ms-1" lang={other} hreflang={other}>{t(lang, 'switchLang')}</a>
      <a href={href('get-started', lang)} class="btn btn-primary btn-sm hidden sm:inline-flex" data-magnetic>
        {t(lang, 'getQuote')}<Icon name="arrow" class="size-4 rtl:-scale-x-100" />
      </a>
      <button class="burger lg:hidden" aria-label={t(lang, 'menu')} aria-expanded="false" aria-controls="mobile-menu" data-burger>
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  <nav id="mobile-menu" class="mobile-menu lg:hidden" aria-label={t(lang, 'menu')} data-mobile-menu>
    {NAV.map((item) => item.children ? (
      <details class="m-group">
        <summary>{pick(item.label, lang)}<Icon name="chev" class="size-4 transition-transform" /></summary>
        <div class="m-sub">
          {item.children.map((c) => <a href={href(c.key, lang)}>{pick(c.label, lang)}</a>)}
          {item.key === 'modules' && <a href={href('modules', lang)}>{t(lang, 'allModules')}</a>}
        </div>
      </details>
    ) : (
      <a href={href(item.key, lang)} class="m-link">{pick(item.label, lang)}</a>
    ))}
    <details class="m-group">
      <summary>{t(lang, 'signIn')}<Icon name="chev" class="size-4 transition-transform" /></summary>
      <div class="m-sub">{SIGN_IN.map((s) => <a href={s.url}>{t(lang, s.label)}</a>)}</div>
    </details>
    <a href={href('get-started', lang)} class="btn btn-primary mt-3 w-full justify-center">{t(lang, 'getQuote')}</a>
  </nav>
</header>

<script>
  let ac: AbortController | undefined;
  function initHeader() {
    ac?.abort();
    ac = new AbortController();
    const signal = ac.signal;
    const header = document.querySelector<HTMLElement>('[data-header]');
    const progress = document.querySelector<HTMLElement>('[data-progress]');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      header?.classList.toggle('is-scrolled', scrollY > 24);
      if (progress) progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener('scroll', onScroll, { passive: true, signal });
    onScroll();

    const drops = [...document.querySelectorAll<HTMLElement>('[data-drop]')];
    const close = (except?: HTMLElement) => drops.forEach((d) => {
      if (d === except) return;
      d.classList.remove('is-open');
      d.querySelector('button')?.setAttribute('aria-expanded', 'false');
    });
    drops.forEach((d) => d.querySelector('button')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !d.classList.contains('is-open');
      close(d);
      d.classList.toggle('is-open', open);
      (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(open));
    }, { signal }));
    document.addEventListener('click', (e) => { if (!(e.target as Element).closest('[data-drop]')) close(); }, { signal });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      close();
      document.body.classList.remove('menu-open');
    }, { signal });

    const burger = document.querySelector<HTMLElement>('[data-burger]');
    burger?.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', String(open));
    }, { signal });
  }
  document.addEventListener('astro:page-load', initHeader);
</script>
```

- [ ] **Step 2: Footer.astro**

```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import BrandIcon from '../ui/BrandIcon.astro';
import { CONTACT, FOOTER_LINKS, SOCIAL } from '../../data/nav';
import { type Lang, pick } from '../../i18n/lang';
import { href } from '../../i18n/routes';
import { t } from '../../i18n/ui';
import { img } from '../../lib/images';

interface Props { lang: Lang }
const { lang } = Astro.props;
const year = new Date().getFullYear();
---
<footer class="site-footer">
  <div class="footer-glow" aria-hidden="true"></div>
  <div class="container-x grid gap-12 py-20 lg:grid-cols-[1.4fr_.8fr_1.3fr]">
    <div data-reveal>
      <a href={href('index', lang)} class="inline-block"><Image src={img('footer-logo.png')} alt="Educore Systems and Technologies" width={180} /></a>
      <p class="mt-6 max-w-md text-[15px] leading-relaxed">{t(lang, 'footerAbout')}</p>
      <div class="mt-7 flex gap-2">
        {SOCIAL.map((s) => (
          <a href={s.url} target="_blank" rel="noopener" aria-label={s.name} class="social"><BrandIcon name={s.icon} class="size-[18px]" /></a>
        ))}
      </div>
    </div>
    <div data-reveal data-delay="0.1">
      <h4 class="text-lg text-white">{t(lang, 'usefulLinks')}</h4>
      <ul class="mt-5 grid gap-3">
        {FOOTER_LINKS.map((l) => (
          <li><a class="footer-link" href={href(l.key, lang)}><Icon name="chevr" class="size-4 rtl:-scale-x-100" />{pick(l.label, lang)}</a></li>
        ))}
      </ul>
    </div>
    <div class="footer-card" data-reveal data-delay="0.2">
      <a href={CONTACT.map} target="_blank" rel="noopener" class="block overflow-hidden rounded-2xl" aria-label="Google Maps">
        <Image src={img('map.png')} alt="Map showing Educore Systems and Technologies, Dubai Silicon Oasis" width={520} class="w-full transition duration-700 hover:scale-105" />
      </a>
      <p class="mt-5 flex gap-3"><Icon name="map" class="size-5 shrink-0 text-cyan" /><span>{t(lang, 'address')}</span></p>
      <p class="mt-3 flex gap-3"><Icon name="tel" class="size-5 shrink-0 text-cyan" /><span>{t(lang, 'phone')}: <a href={`tel:${CONTACT.tel}`} dir="ltr" class="text-white">{CONTACT.telLabel}</a></span></p>
      <p class="mt-3 flex gap-3"><Icon name="mail" class="size-5 shrink-0 text-cyan" /><a href={`mailto:${CONTACT.email}`} class="text-white">{CONTACT.email}</a></p>
      <a class="btn btn-primary mt-6" href={href('contact-us', lang)}>{t(lang, 'contactUs')}</a>
    </div>
  </div>
  <div class="border-t border-white/10">
    <div class="container-x py-6 text-sm">© {year} {t(lang, 'rights')}</div>
  </div>
</footer>
<div class="fab">
  <button type="button" class="fab-top" aria-label={t(lang, 'backToTop')} data-top><Icon name="up" /></button>
  <a class="fab-wa" href={CONTACT.whatsapp} target="_blank" rel="noopener" aria-label={t(lang, 'whatsapp')}><BrandIcon name="whatsapp" class="size-7" /></a>
</div>

<script>
  import { scrollToTop } from '../../motion/motion';
  let ac: AbortController | undefined;
  function initFab() {
    ac?.abort();
    ac = new AbortController();
    const top = document.querySelector<HTMLElement>('[data-top]');
    top?.addEventListener('click', scrollToTop, { signal: ac.signal });
    const onScroll = () => top?.classList.toggle('is-shown', scrollY > 700);
    addEventListener('scroll', onScroll, { passive: true, signal: ac.signal });
    onScroll();
  }
  document.addEventListener('astro:page-load', initFab);
</script>
```

- [ ] **Step 3: Append header/footer CSS to global.css**

```css
/* ---------- header ---------- */
.scroll-progress { position: fixed; inset: 0 0 auto; height: 3px; z-index: 60; background: var(--grad); transform: scaleX(0); transform-origin: 0 50%; }
[dir="rtl"] .scroll-progress { transform-origin: 100% 50%; }
.site-header { position: fixed; inset: 0 0 auto; z-index: 50; padding-top: 12px; }
.site-header .bar { display: flex; align-items: center; gap: 12px; height: 64px; padding-inline: 16px; border-radius: 20px; transition: background-color .5s, box-shadow .5s, outline-color .5s, backdrop-filter .5s; outline: 1px solid transparent; }
.site-header.is-scrolled .bar { background: rgb(255 255 255 / .76); backdrop-filter: blur(18px) saturate(1.5); box-shadow: 0 10px 40px -16px rgb(11 34 64 / .25); outline-color: rgb(255 255 255 / .7); }
.nav-link { display: inline-flex; align-items: center; gap: 4px; padding: 8px 12px; border-radius: 999px; font-size: 14.5px; font-weight: 500; color: rgb(11 34 64 / .78); transition: color .2s, background-color .2s; }
.nav-link:hover { color: var(--color-ink); background: rgb(11 34 64 / .05); }
.nav-link.is-active { color: var(--color-blue); }
[data-drop].is-open > .nav-link svg { transform: rotate(180deg); }
.drop { position: absolute; top: calc(100% + 12px); inset-inline-start: 0; width: 340px; padding: 8px; border-radius: 20px; background: #fff; box-shadow: var(--shadow-lift); outline: 1px solid var(--color-line); opacity: 0; visibility: hidden; transform: translateY(8px); transition: opacity .25s, transform .4s var(--ease-out-expo), visibility .25s; }
.drop-wide { width: 600px; display: grid; grid-template-columns: 1fr 1fr; inset-inline-start: -200px; }
.drop-end { inset-inline-start: auto; inset-inline-end: 0; }
[data-drop].is-open .drop { opacity: 1; visibility: visible; transform: none; }
.drop-item { display: flex; gap: 12px; padding: 10px 12px; border-radius: 14px; transition: background-color .2s; }
.drop-item:hover { background: var(--color-soft); }
.drop-item b { display: block; color: var(--color-ink); font-size: 14px; font-weight: 600; }
.drop-item small { display: block; color: var(--color-muted); font-size: 12.5px; line-height: 1.45; }
.drop-ic { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; color: var(--color-blue); background: linear-gradient(135deg, rgb(180 59 239 / .12), rgb(0 192 254 / .16)); }
.drop-ic svg { width: 18px; height: 18px; }
.lang-switch { padding: 8px 12px; border-radius: 999px; font-size: 14px; font-weight: 600; color: var(--color-ink); }
.lang-switch:hover { background: rgb(11 34 64 / .05); }
.lang-switch:lang(ar) { font-family: var(--font-arabic); }
.burger { display: grid; place-content: center; gap: 5px; width: 42px; height: 42px; border-radius: 12px; }
.burger span { display: block; width: 20px; height: 2px; border-radius: 2px; background: var(--color-ink); transition: transform .35s var(--ease-out-expo), opacity .2s; }
.menu-open .burger span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.menu-open .burger span:nth-child(2) { opacity: 0; }
.menu-open .burger span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
.mobile-menu { position: fixed; inset: 88px 12px auto; max-height: calc(100dvh - 100px); overflow: auto; padding: 12px; border-radius: 20px; background: rgb(255 255 255 / .97); backdrop-filter: blur(18px); box-shadow: var(--shadow-lift); opacity: 0; visibility: hidden; transform: translateY(-8px); transition: opacity .3s, transform .4s var(--ease-out-expo), visibility .3s; }
.menu-open .mobile-menu { opacity: 1; visibility: visible; transform: none; }
.m-link, .m-group summary { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 12px; font-weight: 600; color: var(--color-ink); cursor: pointer; list-style: none; }
.m-group summary::-webkit-details-marker { display: none; }
.m-group[open] summary svg { transform: rotate(180deg); }
.m-sub { display: grid; padding: 0 8px 8px; }
.m-sub a { padding: 8px 12px; border-radius: 10px; color: var(--color-body); }

/* ---------- footer ---------- */
.site-footer { position: relative; overflow: hidden; margin-top: 40px; background: var(--color-navy); color: #c5d3ea; }
.footer-glow { position: absolute; inset: -40% -10% auto auto; width: 60vw; height: 60vw; border-radius: 50%; background: radial-gradient(circle, rgb(0 122 255 / .28), transparent 60%); filter: blur(40px); pointer-events: none; }
.footer-card { position: relative; padding: 24px; border-radius: 24px; background: rgb(255 255 255 / .05); outline: 1px solid rgb(255 255 255 / .1); }
.footer-link { display: inline-flex; align-items: center; gap: 6px; transition: color .2s, transform .3s var(--ease-out-expo); }
.footer-link:hover { color: #fff; transform: translateX(4px); }
[dir="rtl"] .footer-link:hover { transform: translateX(-4px); }
.social { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; color: #fff; background: rgb(255 255 255 / .08); transition: background .3s, transform .3s var(--ease-out-expo); }
.social:hover { background: var(--grad); transform: translateY(-3px); }
.fab { position: fixed; bottom: 20px; inset-inline-end: 20px; z-index: 40; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.fab-top { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: var(--color-ink); background: #fff; box-shadow: var(--shadow-soft); opacity: 0; transform: translateY(10px); pointer-events: none; transition: opacity .3s, transform .4s var(--ease-out-expo); }
.fab-top.is-shown { opacity: 1; transform: none; pointer-events: auto; }
.fab-wa { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; color: #fff; background: #25D366; box-shadow: 0 12px 30px -8px rgb(37 211 102 / .6); transition: transform .3s var(--ease-out-expo); }
.fab-wa:hover { transform: scale(1.08); }
```

- [ ] **Step 4: Wire into BaseLayout**

In `BaseLayout.astro` import `Header` and `Footer`, destructure `active`, and render:
```astro
<a class="skip" href="#main">{t(lang, 'skip')}</a>
<Header lang={lang} active={active} />
<main id="main"><slot /></main>
<Footer lang={lang} />
```

- [ ] **Step 5: Verify**

Run: `npm run build` → PASS (`check-dist` shows warnings only for pending pages).
In the preview (desktop): header turns frosted after scrolling; Services/Modules/Sign In dropdowns open on click and close on outside click and Escape; back-to-top appears after 700px and scrolls up. `resize_window` mobile: burger opens the menu and submenus expand. Screenshot both.

- [ ] **Step 6: Commit**

```bash
git add src/components/layout src/layouts src/styles
git commit -m "Add header with dropdowns, mobile menu and language switch, and footer"
```

---

### Task 8: Home copy + section blocks

**Files:**
- Create: `src/i18n/pages/home.en.ts`, `src/i18n/pages/index.ts`, `src/components/ui/SectionHeading.astro`, `src/components/blocks/Marquee.astro`, `src/components/blocks/StickyTour.astro`, `src/components/blocks/Split.astro`, `src/components/blocks/VideoCard.astro`, `src/components/blocks/Faq.astro`, `src/components/blocks/Stats.astro`, `src/components/blocks/Cta.astro`
- Modify: `src/styles/global.css` (append block CSS)

**Interfaces:**
- Consumes: Tasks 3, 4, 6.
- Produces:
  - `home` / `type HomeCopy`; `getHome(lang: Lang): HomeCopy`
  - `<SectionHeading title sub? align?='center'|'start' dark? />`
  - `<Marquee duration? reverse?>` (slot rendered twice for a seamless loop; second copy `aria-hidden`)
  - `<StickyTour items: TourItem[] />` where `TourItem = { title: string; text: string; img: string; href: string; cta: string; color: string; icon: IconName; tags: string[] }`
  - `<Split img title desc checks? badges? cta? reverse? />`
  - `<VideoCard id: VideoKey lang />`, `<Faq items: {q,a}[] />`, `<Stats items: {value,suffix,label}[] />`, `<Cta lang />`

- [ ] **Step 1: Home copy**

`src/i18n/pages/home.en.ts`:
```ts
import type { IconName } from '../../lib/icons';

export const home = {
  meta: {
    title: 'Educore, 360° School Management System',
    description: 'Educore is a 360° holistic school management system: CRM & admissions, SIS, LMS, HRM, finance, communication and mobile apps for schools, nurseries and education groups.',
  },
  hero: {
    titleA: 'Educore is a 360-degree',
    titleB: 'Holistic Experience',
    lead: 'Educore is a holistic system that serves the entire education system with a digitally empowered platform.',
    primary: 'Get a Price',
    secondary: 'Setup School',
    stats: [
      { value: 137, label: 'Clients' },
      { value: 81337, label: 'Students & Parents' },
      { value: 6119, label: 'Total Staff' },
    ],
    clips: [
      { id: '8342238', label: 'Holistic System' },
      { id: '7999596', label: 'Digital Transformation' },
      { id: '8342240', label: 'Digital Partner' },
      { id: '5200348', label: 'Multi Curriculum Support' },
      { id: '5897650', label: 'Empowered Communication' },
    ],
  },
  certs: { title: 'Trusted Certifications & Partnerships' },
  areas: {
    title: 'Educore Exclusive Modules',
    sub: 'Six functional areas, with each module grouped by its main purpose. Start with what you need and add more as you grow.',
    explore: 'Explore',
    all: 'Explore all modules',
  },
  video: { title: 'Watch Educore in Action', sub: 'See how Educore brings every part of school management together in one holistic system.' },
  serve: {
    title: 'We Serve In Extensive Traits',
    sub: 'Educore is a holistic system that serves the entire education system with a digitally empowered platform.',
    items: [
      { key: 'early-years', img: 'platform-1.png', label: 'Early Years' },
      { key: 'school', img: 'platform-2.png', label: 'School' },
      { key: 'education-groups', img: 'platform-3.png', label: 'Education Institution' },
    ],
  },
  about: {
    title: 'About Educore System',
    desc: 'Educore serves the entire education system with a digitally empowered platform, academic, administrative and financial.',
    checks: ['All-in-one holistic system', 'Highly adaptable', 'Localized to local authority laws', 'Multi-lingual', 'Distinguished first-line support', 'Modular system'],
    badges: [
      { icon: 'shield' as IconName, text: 'ISO 27001 secured' },
      { icon: 'globe' as IconName, text: 'Multi-lingual' },
    ],
    cta: 'Explore more',
  },
  features: {
    title: 'Educore Core Features',
    sub: 'Core features and innovative solutions designed to cover all school operations.',
    cta: 'See all features',
    items: [
      { img: 'student-profiles.png', title: 'Comprehensive Student Information System', text: 'Detailed student profiles with personal information, academic history, attendance and health records, plus a parent portal.' },
      { img: 'school-operations.png', title: 'Highly adaptable', text: 'Configure campuses, grade levels, curricula and workflows to match the way your institution actually works.' },
      { img: 'online-assessment.png', title: 'Efficient administration tools', text: 'Automated scheduling, admission management, gradebooks and curriculum management in a few clicks.' },
      { img: 'module-EducoreCommunicator.png', title: 'Enhanced communication features', text: 'Direct messaging between teachers, students and parents, with school-wide announcements.' },
      { img: 'educore-finance.png', title: 'Integrated financial management', text: 'Tuition fees, payment tracking, invoices and expense tracking, with online payment gateways.' },
      { img: 'performance-analytics.png', title: 'Dashboards and reports', text: 'Live dashboards and analytics that turn every data point into a decision.' },
    ],
  },
  apps: { title: 'Exclusive Mobile Family', sub: 'Apps for parents, teachers, students, staff and school receptions, all connected to the same system.', cta: 'Explore the apps' },
  tools: {
    title: 'Get the extra milestone with Educore Tools',
    items: ['Build Evaluation KPI', 'Generate Employee Track', 'Transportation', 'Online Payment Gateway', 'Record Staff Evaluation', 'Generate Evaluation Chart', 'Automated Timetables', 'Bus Tracking'],
    globeTitle: 'Serving schools across the globe',
    locations: ['Toronto, Canada', 'London, UK', 'Milan, Italy', 'Istanbul, Turkey', 'Dubai, UAE'],
    hq: 'Dubai, UAE',
    hqLabel: 'HQ',
  },
  testimonials: {
    title: 'Look What Our Customers Say!',
    role: 'Educore client',
    items: [
      { name: 'Amina Rayees', quote: 'We are extremely satisfied with the Educore Management Portal. We find it very convenient and easy to use, highly effective for parent communication while maintaining confidentiality. Educore is always prompt with services and innovative, constantly updating.' },
      { name: 'Ana Mary', quote: 'We started with the basic package and within 6 months were using the majority of Educore modules. It has really supported our drive for effective management across locations. For nurseries looking for a fully integrated system, Educore really does provide it all.' },
      { name: 'Amina Rayees', quote: 'Our clinics are also managed using Educore, with children’s details and complete medical history available to nurses. Accident reports go straight to the parent’s app, and the CRM lets us track every parent’s registration journey.' },
      { name: 'Ahmed Kiyam', quote: 'Educore saved us an incredible amount of research and documentation. Parents are happy, and the support we receive is responsive to our evolving needs. We reviewed many solutions on the market and Educore stood out as the very best.' },
      { name: 'Sandra Joseph', quote: 'Convenient, easy to use and highly effective for parent communication. We use it for record keeping, communication and documenting, and we constantly get feedback from happy parents. The app also encourages parental involvement.' },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    items: [
      { q: 'How secure is your data with Educore?', a: 'Our Security Center includes cPHulk Brute Force Protection, Host Access Control, ModSecurity and a Security Adviser including ImunifyAV, plus Shell Fork Bomb Protection. Our security framework complies with GDPR, with perpetual security and DDoS protection. To detect and block attacks on our technical infrastructure, we process identification, connection or localization data under our legitimate interest in protective measures; this data is processed by Cloudflare Inc. under a data processing agreement (Art. 28 GDPR). Educore is also ISO 27001:2022 certified.' },
      { q: 'How are we different from other daycare platforms?', a: 'We are a childcare management software dedicated to providing better education and overall upbringing to your children. Managing a full-fledged school is not other platforms’ forte. With Educore, parents can raise concerns, pay fees, receive assessment reports for their kids and much more.' },
      { q: 'Does Educore provide training sessions to clients?', a: 'Our apps are built with intuitiveness at their core, even older guardians use them seamlessly. We also provide training and support during onboarding, along with additional material for further help.' },
      { q: 'Does Educore work across all platforms?', a: 'Yes. Educore runs on Web, iOS and Android across tablets, computers, laptops and smartphones, so you can access it anytime, anywhere, at a price that works for you.' },
      { q: 'Can payments & transactions be made online?', a: 'EducoreParent has an integrated payment system supporting all major payment portals. School owners can raise invoices, accept payments and generate automated, branded receipts in the app.' },
      { q: 'What do I need to get started with Educore?', a: 'All you need is an internet connection and a tablet or mobile phone for each room. We take care of the rest, we onboard all your data or migrate it from your existing system within a day.' },
    ],
  },
  stats: [
    { value: 137, suffix: '+', label: 'Clients worldwide' },
    { value: 81337, suffix: '+', label: 'Students & parents' },
    { value: 6119, suffix: '+', label: 'Staff on Educore' },
    { value: 8, suffix: '', label: 'Mobile apps' },
  ],
};

export type HomeCopy = typeof home;
```

`src/i18n/pages/index.ts`:
```ts
import type { Lang } from '../lang';
import { home as homeEn, type HomeCopy } from './home.en';

// Arabic copies are added in milestone 2; until then English is served for every language.
const homeCopies: Partial<Record<Lang, HomeCopy>> = { en: homeEn };

export const getHome = (lang: Lang): HomeCopy => homeCopies[lang] ?? homeEn;
```

- [ ] **Step 2: Small blocks**

`src/components/ui/SectionHeading.astro`:
```astro
---
interface Props { title: string; sub?: string; align?: 'center' | 'start'; dark?: boolean }
const { title, sub, align = 'center', dark = false } = Astro.props;
---
<div class:list={['mb-12 max-w-3xl lg:mb-16', align === 'center' ? 'mx-auto text-center' : 'text-start']}>
  <h2 data-split class:list={[dark && 'text-white']}>{title}</h2>
  {sub && <p data-reveal data-delay="0.15" class:list={['mt-4 text-lg', dark ? 'text-[#c5d3ea]' : 'text-body']}>{sub}</p>}
</div>
```

`src/components/blocks/Marquee.astro`:
```astro
---
interface Props { duration?: number; reverse?: boolean; class?: string }
const { duration = 40, reverse = false, class: cls } = Astro.props;
const html = await Astro.slots.render('default');
---
<div class:list={['marquee', cls]}>
  <div class:list={['marquee-track', reverse && 'reverse']} style={`--dur:${duration}s`}>
    <Fragment set:html={html} />
    <div class="contents" aria-hidden="true"><Fragment set:html={html} /></div>
  </div>
</div>
```

`src/components/blocks/Stats.astro`:
```astro
---
import { formatCount } from '../../motion/utils';
interface Props { items: { value: number; suffix: string; label: string }[] }
const { items } = Astro.props;
---
<div class="stats-grid" data-stagger>
  {items.map((s) => (
    <div class="stat card" data-spotlight>
      <div class="stat-num"><span data-count={s.value}>{formatCount(s.value)}</span><em>{s.suffix}</em></div>
      <p>{s.label}</p>
    </div>
  ))}
</div>
```

`src/components/blocks/Faq.astro`:
```astro
---
interface Props { items: { q: string; a: string }[] }
const { items } = Astro.props;
---
<div class="faq mx-auto grid max-w-3xl gap-3" data-stagger>
  {items.map((f, i) => (
    <details class="faq-item" open={i === 0}>
      <summary>{f.q}<span class="faq-pm" aria-hidden="true"></span></summary>
      <p class="faq-a">{f.a}</p>
    </details>
  ))}
</div>
```

`src/components/blocks/Cta.astro`:
```astro
---
import Icon from '../ui/Icon.astro';
import type { Lang } from '../../i18n/lang';
import { href } from '../../i18n/routes';
import { t } from '../../i18n/ui';
interface Props { lang: Lang; title?: string; text?: string }
const { lang, title = t(lang, 'ctaTitle'), text = t(lang, 'ctaText') } = Astro.props;
---
<section class="pb-[clamp(72px,10vw,128px)]">
  <div class="container-x">
    <div class="cta-box" data-reveal="zoom">
      <div class="cta-spin" aria-hidden="true"></div>
      <h2 data-split class="text-white">{title}</h2>
      <p class="mx-auto mt-4 max-w-2xl text-lg text-[#c5d3ea]" data-reveal data-delay="0.15">{text}</p>
      <div class="mt-9 flex flex-wrap justify-center gap-3" data-reveal data-delay="0.25">
        <a class="btn btn-light" href={href('get-started', lang)} data-magnetic>{t(lang, 'getQuote')}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
        <a class="btn btn-outline-light" href={href('contact-us', lang)}>{t(lang, 'talkToTeam')}</a>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 3: StickyTour, Split, VideoCard**

`src/components/blocks/StickyTour.astro`:
```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import type { IconName } from '../../lib/icons';
import { img } from '../../lib/images';

export interface TourItem { title: string; text: string; img: string; href: string; cta: string; color: string; icon: IconName; tags: string[] }
interface Props { items: TourItem[] }
const { items } = Astro.props;
---
<div class="tour grid gap-10 lg:grid-cols-2 lg:gap-16" data-tour>
  <div class="tour-steps">
    {items.map((it, i) => (
      <article class:list={['tour-step', i === 0 && 'is-active']} data-tour-step={i} style={`--area:${it.color}`}>
        <div class="flex items-center gap-3">
          <span class="tour-ic"><Icon name={it.icon} /></span>
          <span class="tour-num">{String(i + 1).padStart(2, '0')}</span>
        </div>
        <h3 class="mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)]">{it.title}</h3>
        <p class="mt-3 text-[17px]">{it.text}</p>
        <ul class="tour-tags">{it.tags.map((tag) => <li>{tag}</li>)}</ul>
        <a class="link-arrow mt-6" href={it.href}>{it.cta}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
        <div class="tour-inline-img">
          <Image src={img(it.img)} alt={it.title} widths={[480, 800]} sizes="(max-width: 1023px) 92vw, 560px" loading="lazy" />
        </div>
      </article>
    ))}
  </div>
  <div class="tour-sticky">
    <div class="tour-frame">
      <div class="tour-glow" aria-hidden="true"></div>
      {items.map((it, i) => (
        <div class:list={['tour-shot', i === 0 && 'is-active']} data-tour-shot={i} style={`--area:${it.color}`}>
          <Image src={img(it.img)} alt={it.title} widths={[640, 1040]} sizes="560px" loading="lazy" />
        </div>
      ))}
    </div>
  </div>
</div>
```

`src/components/blocks/Split.astro`:
```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import type { IconName } from '../../lib/icons';
import { img as image } from '../../lib/images';

interface Props {
  img: string; title: string; desc?: string; checks?: string[];
  badges?: { icon: IconName; text: string }[]; cta?: { href: string; label: string }; reverse?: boolean;
}
const { img, title, desc, checks = [], badges = [], cta, reverse = false } = Astro.props;
---
<div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
  <div class:list={['split-media', reverse && 'lg:order-2']} data-reveal={reverse ? 'end' : 'start'}>
    <div class="split-frame"><Image src={image(img)} alt={title} widths={[560, 960]} sizes="(max-width: 1023px) 92vw, 560px" loading="lazy" /></div>
    {badges.map((b, i) => (
      <div class:list={['float-badge glass', `fb${i + 1}`]}><span class="float-ic"><Icon name={b.icon} class="size-4" /></span>{b.text}</div>
    ))}
  </div>
  <div>
    <h2 data-split>{title}</h2>
    {desc && <p class="mt-5 text-lg" data-reveal data-delay="0.1">{desc}</p>}
    {checks.length > 0 && (
      <ul class="mt-7 grid gap-3 sm:grid-cols-2" data-stagger>
        {checks.map((c) => <li class="check"><Icon name="check" class="size-4" />{c}</li>)}
      </ul>
    )}
    {cta && <a class="link-arrow mt-8" href={cta.href} data-reveal>{cta.label}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>}
  </div>
</div>
```

`src/components/blocks/VideoCard.astro`:
```astro
---
import { Image } from 'astro:assets';
import BrandIcon from '../ui/BrandIcon.astro';
import { VIDEOS, type VideoKey } from '../../data/videos';
import { type Lang, pick } from '../../i18n/lang';
import { t } from '../../i18n/ui';
import { img } from '../../lib/images';

interface Props { id: VideoKey; lang: Lang }
const { id, lang } = Astro.props;
const v = VIDEOS[id];
const title = pick(v.title, lang);
---
<div class="vid group" data-yt={v.yt} data-title={title}>
  <Image src={img(`yt-${v.yt}.jpg`)} alt="" widths={[640, 1280]} sizes="(max-width: 1023px) 92vw, 1100px" class="vid-thumb" loading="lazy" />
  <div class="vid-shade" aria-hidden="true"></div>
  <button type="button" class="vid-play" aria-label={`${t(lang, 'playVideo')}: ${title}`}><BrandIcon name="play" class="size-8 translate-x-0.5" /></button>
  <span class="vid-meta">{t(lang, 'watchVideo')} · {v.duration}</span>
</div>

<script>
  let ac: AbortController | undefined;
  function initVideos() {
    ac?.abort();
    ac = new AbortController();
    document.addEventListener('click', (e) => {
      const box = (e.target as Element).closest('.vid-play')?.closest<HTMLElement>('[data-yt]');
      if (!box) return;
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
      frame.title = box.dataset.title ?? '';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.className = 'absolute inset-0 size-full';
      box.replaceChildren(frame);
    }, { signal: ac.signal });
  }
  document.addEventListener('astro:page-load', initVideos);
</script>
```

- [ ] **Step 4: Append block CSS to global.css**

```css
/* ---------- sticky tour ---------- */
.tour-step { padding-block: 28px; }
.tour-ic { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 16px; color: #fff; background: var(--area); box-shadow: 0 12px 28px -10px var(--area); }
.tour-num { font-size: 14px; font-weight: 600; color: var(--color-muted); font-variant-numeric: tabular-nums; }
.tour-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.tour-tags li { padding: 5px 12px; border-radius: 999px; font-size: 13px; font-weight: 500; color: var(--color-ink); background: color-mix(in srgb, var(--area) 10%, white); outline: 1px solid color-mix(in srgb, var(--area) 22%, white); }
.tour-inline-img { margin-top: 24px; padding: 14px; border-radius: 24px; background: linear-gradient(135deg, color-mix(in srgb, var(--area) 12%, white), var(--color-soft)); }
.tour-sticky { display: none; }
.tour-frame { position: sticky; top: calc(50vh - 240px); aspect-ratio: 1.15; border-radius: 32px; background: linear-gradient(145deg, #fff, var(--color-soft)); outline: 1px solid var(--color-line); box-shadow: var(--shadow-lift); overflow: hidden; }
.tour-glow { position: absolute; inset: 15%; border-radius: 50%; background: var(--grad); filter: blur(70px); opacity: .18; }
.tour-shot { position: absolute; inset: 0; display: grid; place-items: center; padding: 8%; opacity: 0; transform: translateY(16px) scale(.97); transition: opacity .7s var(--ease-out-expo), transform .9s var(--ease-out-expo); }
.tour-shot.is-active { opacity: 1; transform: none; }
.tour-shot img { max-height: 100%; width: auto; object-fit: contain; filter: drop-shadow(0 24px 40px rgb(11 34 64 / .2)); }
@media (min-width: 1024px) {
  [data-motion="full"] .tour-sticky { display: block; }
  [data-motion="full"] .tour-inline-img { display: none; }
  [data-motion="full"] .tour-step { min-height: 64vh; display: flex; flex-direction: column; justify-content: center; opacity: .3; transition: opacity .5s; }
  [data-motion="full"] .tour-step.is-active { opacity: 1; }
}

/* ---------- split ---------- */
.split-media { position: relative; }
.split-frame { padding: 18px; border-radius: 32px; background: linear-gradient(145deg, rgb(180 59 239 / .08), rgb(0 192 254 / .12)); }
.split-frame img { border-radius: 20px; width: 100%; }
.float-badge { position: absolute; display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 14px; font-size: 14px; font-weight: 600; color: var(--color-ink); box-shadow: var(--shadow-soft); animation: bob 6s ease-in-out infinite; }
.float-badge.fb1 { top: 8%; inset-inline-end: -12px; }
.float-badge.fb2 { bottom: 10%; inset-inline-start: -12px; animation-delay: -3s; }
.float-ic { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; color: #fff; background: var(--grad); }
@keyframes bob { 50% { transform: translateY(-10px); } }
.check { display: flex; align-items: center; gap: 10px; font-weight: 500; color: var(--color-ink); }
.check svg { flex: none; padding: 3px; width: 22px; height: 22px; border-radius: 50%; color: #fff; background: var(--grad); }

/* ---------- video ---------- */
.vid { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 28px; background: var(--color-navy); box-shadow: var(--shadow-lift); }
.vid-thumb { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s var(--ease-out-expo); }
.vid:hover .vid-thumb { transform: scale(1.04); }
.vid-shade { position: absolute; inset: 0; background: linear-gradient(to top, rgb(11 34 64 / .7), rgb(11 34 64 / .05) 60%); }
.vid-play { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 88px; height: 88px; border-radius: 50%; color: #fff; background: rgb(255 255 255 / .18); backdrop-filter: blur(10px); outline: 1px solid rgb(255 255 255 / .4); transition: transform .5s var(--ease-out-expo), background .3s; }
.vid-play::after { content: ""; position: absolute; inset: -10px; border-radius: 50%; border: 1px solid rgb(255 255 255 / .35); animation: ping 2.4s var(--ease-out-expo) infinite; }
.vid:hover .vid-play { transform: scale(1.08); background: var(--grad); }
@keyframes ping { from { transform: scale(.9); opacity: 1; } to { transform: scale(1.4); opacity: 0; } }
.vid-meta { position: absolute; bottom: 20px; inset-inline-start: 24px; font-size: 14px; font-weight: 600; color: #fff; }

/* ---------- faq ---------- */
.faq-item { border-radius: 20px; background: #fff; outline: 1px solid var(--color-line); transition: box-shadow .4s, outline-color .3s; }
.faq-item[open] { box-shadow: var(--shadow-soft); outline-color: rgb(0 122 255 / .25); }
.faq-item summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 24px; font-weight: 600; color: var(--color-ink); cursor: pointer; list-style: none; }
.faq-item summary::-webkit-details-marker { display: none; }
.faq-pm { position: relative; flex: none; width: 28px; height: 28px; border-radius: 50%; background: var(--color-soft); }
.faq-pm::before, .faq-pm::after { content: ""; position: absolute; inset: 0; margin: auto; width: 12px; height: 2px; border-radius: 2px; background: var(--color-blue); transition: transform .4s var(--ease-out-expo); }
.faq-pm::after { transform: rotate(90deg); }
.faq-item[open] .faq-pm::after { transform: rotate(0); }
.faq-item::details-content { block-size: 0; overflow: hidden; transition: block-size .45s var(--ease-out-expo), content-visibility .45s allow-discrete; }
.faq-item[open]::details-content { block-size: auto; }
.faq-a { padding: 0 24px 22px; }

/* ---------- stats ---------- */
.stats-grid { display: grid; gap: 16px; grid-template-columns: repeat(2, 1fr); }
@media (min-width: 1024px) { .stats-grid { grid-template-columns: repeat(4, 1fr); } }
.stat { padding: 28px; text-align: center; }
.stat-num { font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.stat-num span { background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.stat-num em { font-style: normal; color: var(--color-purple); }
.stat p { margin-top: 10px; font-weight: 500; }

/* ---------- cta ---------- */
.cta-box { position: relative; isolation: isolate; overflow: hidden; padding: clamp(48px, 7vw, 96px) clamp(24px, 5vw, 64px); border-radius: 36px; text-align: center; background: var(--color-navy); }
.cta-spin { position: absolute; inset: -60%; z-index: -1; background: conic-gradient(from 0deg, transparent, rgb(0 192 254 / .35), transparent 30%, rgb(180 59 239 / .4), transparent 60%); animation: spin 16s linear infinite; }
.cta-box::after { content: ""; position: absolute; inset: 2px; z-index: -1; border-radius: 34px; background: radial-gradient(120% 120% at 50% 0%, #143a6e, var(--color-navy) 60%); }
@keyframes spin { to { transform: rotate(1turn); } }
```

- [ ] **Step 5: Verify** — `npm run build` → PASS (blocks compile; nothing renders them yet beyond type-check, which `astro check` covers).

- [ ] **Step 6: Commit**

```bash
git add src/i18n/pages src/components/ui/SectionHeading.astro src/components/blocks src/styles
git commit -m "Add home copy and reusable section blocks"
```

---

### Task 9: Home hero + mobile apps showcase

**Files:**
- Create: `src/components/home/Hero.astro`, `src/components/home/MobileApps.astro`
- Modify: `src/styles/global.css` (append)

**Interfaces:**
- Consumes: `getHome`, `APPS`, `img`, `href`, `t`, `formatCount`.
- Produces: `<Hero lang />`, `<MobileApps lang />`.

- [ ] **Step 1: Hero.astro**

```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import type { Lang } from '../../i18n/lang';
import { href } from '../../i18n/routes';
import { getHome } from '../../i18n/pages';
import { img } from '../../lib/images';
import { formatCount } from '../../motion/utils';

interface Props { lang: Lang }
const { lang } = Astro.props;
const c = getHome(lang).hero;
---
<section class="hero" data-hero>
  <div class="hero-mesh" aria-hidden="true"><span class="b1"></span><span class="b2"></span><span class="b3"></span></div>
  <div class="hero-grid-bg" aria-hidden="true"></div>
  <div class="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
    <div>
      <h1 class="hero-title" data-split>{c.titleA} <span class="grad-text">{c.titleB}</span></h1>
      <p class="mt-6 max-w-xl text-lg lg:text-xl" data-reveal data-delay="0.35">{c.lead}</p>
      <div class="mt-9 flex flex-wrap gap-3" data-reveal data-delay="0.45">
        <a class="btn btn-primary" href={href('get-started', lang)} data-magnetic>{c.primary}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
        <a class="btn btn-ghost" href={href('registration', lang)}>{c.secondary}</a>
      </div>
      <dl class="mt-12 grid max-w-lg grid-cols-3 gap-4" data-stagger>
        {c.stats.map((s) => (
          <div class="hero-stat">
            <dt class="text-sm text-muted">{s.label}</dt>
            <dd class="text-2xl font-bold text-ink lg:text-3xl"><span data-count={s.value}>{formatCount(s.value)}</span><span class="text-purple">+</span></dd>
          </div>
        ))}
      </dl>
    </div>
    <div class="relative" data-reveal="zoom" data-delay="0.2" data-tilt-area>
      <div class="hero-video">
        {c.clips.map((clip, i) => (
          <video class:list={['hero-clip', i === 0 && 'is-active']} muted playsinline loop preload={i === 0 ? 'auto' : 'none'} poster={`/video/class-${clip.id}.jpg`} aria-label={clip.label}>
            <source src={`/video/class-${clip.id}.mp4`} type="video/mp4" />
          </video>
        ))}
        <div class="hero-video-shade" aria-hidden="true"></div>
      </div>
      <div class="hero-shot" data-tilt>
        <Image src={img('aboutDB.png')} alt="Educore dashboard" widths={[420, 720]} sizes="(max-width: 1023px) 60vw, 360px" loading="eager" />
      </div>
      <div class="hero-tabs" role="tablist">
        {c.clips.map((clip, i) => (
          <button type="button" role="tab" class="hero-tab" aria-selected={i === 0 ? 'true' : 'false'} data-hero-tab={i}>{clip.label}</button>
        ))}
      </div>
    </div>
  </div>
</section>

<script>
  let timer: number | undefined;
  function initHero() {
    clearInterval(timer);
    const root = document.querySelector<HTMLElement>('[data-hero]');
    if (!root) return;
    const clips = [...root.querySelectorAll<HTMLVideoElement>('.hero-clip')];
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-hero-tab]')];
    const still = document.documentElement.dataset.motion === 'none';
    let current = 0;
    const show = (n: number) => {
      current = (n + clips.length) % clips.length;
      clips.forEach((v, k) => {
        const on = k === current;
        v.classList.toggle('is-active', on);
        if (on) { v.preload = 'auto'; if (!still) v.play().catch(() => {}); } else v.pause();
      });
      tabs.forEach((tab, k) => tab.setAttribute('aria-selected', String(k === current)));
    };
    const restart = () => {
      clearInterval(timer);
      if (!still) timer = window.setInterval(() => show(current + 1), 7000);
    };
    tabs.forEach((tab, k) => tab.addEventListener('click', () => { show(k); restart(); }));
    show(0);
    restart();
  }
  document.addEventListener('astro:page-load', initHero);
  document.addEventListener('astro:before-swap', () => clearInterval(timer));
</script>
```

- [ ] **Step 2: MobileApps.astro**

```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import { APPS } from '../../data/apps';
import { type Lang, pick } from '../../i18n/lang';
import { img } from '../../lib/images';

interface Props { lang: Lang }
const { lang } = Astro.props;
const cols = [APPS.slice(0, 4), APPS.slice(4)];
---
<div class="apps" data-apps>
  {cols.map((col, ci) => (
    <div class="grid content-center gap-3" data-stagger>
      {col.map((a, i) => (
        <button type="button" class:list={['app-btn', ci === 0 && i === 0 && 'is-active']} data-app={ci * 4 + i} data-spotlight>
          <span class="app-ic"><Icon name={a.icon} /></span>
          <span><b>{a.name}</b><small>{pick(a.desc, lang)}</small></span>
        </button>
      ))}
    </div>
  ))}
  <div class="phone order-first lg:order-none" data-reveal="zoom">
    <div class="phone-notch" aria-hidden="true"></div>
    {APPS.map((a, i) => (
      <Image src={img(a.screen)} alt={`${a.name} app screen`} widths={[280, 560]} sizes="280px" class:list={['phone-screen', i === 0 && 'is-active']} data-app-screen={i} loading="lazy" />
    ))}
  </div>
</div>

<script>
  let timer: number | undefined;
  function initApps() {
    clearInterval(timer);
    const root = document.querySelector<HTMLElement>('[data-apps]');
    if (!root) return;
    const btns = [...root.querySelectorAll<HTMLElement>('[data-app]')].sort((a, b) => Number(a.dataset.app) - Number(b.dataset.app));
    const screens = [...root.querySelectorAll<HTMLElement>('[data-app-screen]')];
    let current = 0;
    const show = (n: number) => {
      current = (n + screens.length) % screens.length;
      btns.forEach((b, k) => b.classList.toggle('is-active', k === current));
      screens.forEach((s, k) => s.classList.toggle('is-active', k === current));
    };
    btns.forEach((b, k) => {
      b.addEventListener('click', () => { show(k); clearInterval(timer); });
      b.addEventListener('pointerenter', () => { show(k); clearInterval(timer); });
    });
    if (document.documentElement.dataset.motion !== 'none') timer = window.setInterval(() => show(current + 1), 3500);
  }
  document.addEventListener('astro:page-load', initApps);
  document.addEventListener('astro:before-swap', () => clearInterval(timer));
</script>
```

- [ ] **Step 3: Append hero/apps CSS**

```css
/* ---------- hero ---------- */
.hero { position: relative; isolation: isolate; overflow: hidden; padding-top: clamp(130px, 16vw, 180px); padding-bottom: clamp(80px, 10vw, 120px); }
.hero-title { font-size: clamp(2.5rem, 5.6vw, 4.6rem); line-height: 1.05; }
.hero-mesh { position: absolute; inset: -20% -10% auto; height: 130%; z-index: -2; filter: blur(80px); pointer-events: none; }
.hero-mesh span { position: absolute; width: 46vw; height: 46vw; border-radius: 50%; animation: drift 24s ease-in-out infinite alternate; }
.hero-mesh .b1 { top: 0; inset-inline-start: -10%; background: #00C0FE; opacity: .28; }
.hero-mesh .b2 { top: 6%; inset-inline-end: -8%; background: #B43BEF; opacity: .22; animation-delay: -8s; }
.hero-mesh .b3 { top: 42%; inset-inline-start: 28%; background: #007AFF; opacity: .16; animation-delay: -16s; }
@keyframes drift { to { transform: translate3d(6vw, 5vh, 0) scale(1.15); } }
.hero-grid-bg { position: absolute; inset: 0; z-index: -1; background-image: linear-gradient(rgb(11 34 64 / .05) 1px, transparent 1px), linear-gradient(90deg, rgb(11 34 64 / .05) 1px, transparent 1px); background-size: 56px 56px; mask-image: radial-gradient(ellipse 70% 60% at 50% 30%, #000, transparent 75%); }
.hero-stat { padding-inline-start: 14px; border-inline-start: 2px solid rgb(0 122 255 / .2); }
.hero-video { position: relative; aspect-ratio: 4 / 3.4; overflow: hidden; border-radius: 32px; background: var(--color-navy); box-shadow: var(--shadow-lift); outline: 6px solid rgb(255 255 255 / .7); }
.hero-clip { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.06); transition: opacity 1.2s ease, transform 7s linear; }
.hero-clip.is-active { opacity: 1; transform: scale(1); }
.hero-video-shade { position: absolute; inset: 0; background: linear-gradient(to top, rgb(11 34 64 / .45), transparent 55%); }
.hero-shot { position: absolute; bottom: -8%; inset-inline-start: -8%; width: 58%; padding: 10px; border-radius: 22px; background: rgb(255 255 255 / .85); backdrop-filter: blur(12px); box-shadow: var(--shadow-lift); will-change: transform; }
.hero-shot img { border-radius: 14px; width: 100%; }
.hero-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: clamp(56px, 8vw, 72px); }
.hero-tab { padding: 8px 14px; border-radius: 999px; font-size: 13px; font-weight: 500; color: var(--color-body); background: rgb(255 255 255 / .7); outline: 1px solid var(--color-line); transition: color .3s, background .3s, outline-color .3s; }
.hero-tab:hover { color: var(--color-ink); }
.hero-tab[aria-selected="true"] { color: #fff; background: var(--color-navy); outline-color: var(--color-navy); }

/* ---------- certification pills ---------- */
.logo-pill { display: flex; align-items: center; gap: 12px; padding: 10px 18px 10px 10px; border-radius: 18px; background: #fff; outline: 1px solid var(--color-line); white-space: nowrap; }
.logo-pill img { width: 48px; height: 48px; object-fit: contain; }
.logo-pill b { display: block; font-size: 14px; color: var(--color-ink); }
.logo-pill small { display: block; font-size: 12.5px; color: var(--color-muted); }

/* ---------- mobile apps ---------- */
.apps { display: grid; gap: 24px; align-items: center; }
@media (min-width: 1024px) { .apps { grid-template-columns: 1fr 300px 1fr; gap: 36px; } }
.app-btn { position: relative; display: flex; gap: 14px; width: 100%; padding: 16px; border-radius: 20px; text-align: start; background: #fff; outline: 1px solid var(--color-line); transition: box-shadow .4s, outline-color .3s, transform .4s var(--ease-out-expo); }
.app-btn.is-active { outline-color: rgb(0 122 255 / .35); box-shadow: var(--shadow-soft); transform: translateY(-2px); }
.app-btn b { display: block; color: var(--color-ink); font-size: 15px; }
.app-btn small { display: block; margin-top: 2px; font-size: 13px; line-height: 1.5; color: var(--color-muted); }
.app-ic { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; color: var(--color-blue); background: linear-gradient(135deg, rgb(180 59 239 / .12), rgb(0 192 254 / .16)); transition: color .3s, background .3s; }
.app-btn.is-active .app-ic { color: #fff; background: var(--grad); }
.phone { position: relative; justify-self: center; width: 280px; aspect-ratio: 9 / 19; border-radius: 44px; padding: 12px; background: var(--color-navy); box-shadow: var(--shadow-lift), inset 0 0 0 2px rgb(255 255 255 / .1); }
.phone-notch { position: absolute; top: 18px; left: 50%; z-index: 2; width: 90px; height: 24px; border-radius: 999px; background: var(--color-navy); transform: translateX(-50%); }
.phone-screen { position: absolute; inset: 12px; width: calc(100% - 24px); height: calc(100% - 24px); object-fit: cover; border-radius: 34px; background: #fff; opacity: 0; transform: scale(1.04); transition: opacity .6s ease, transform .8s var(--ease-out-expo); }
.phone-screen.is-active { opacity: 1; transform: none; }
```

- [ ] **Step 4: Verify** — `npm run build` → PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/home src/styles
git commit -m "Add home hero with clip rotation and tilt, and mobile apps showcase"
```

---

### Task 10: Assemble the English home page

**Files:**
- Create: `src/components/pages/HomePage.astro`
- Modify: `src/pages/index.astro`, `src/styles/global.css` (append)

**Interfaces:**
- Consumes: everything above.
- Produces: `<HomePage lang />` (milestone 2 adds `src/pages/ar/index.astro` that renders `<HomePage lang="ar" />`).

- [ ] **Step 1: HomePage.astro**

```astro
---
import { Image } from 'astro:assets';
import Icon from '../ui/Icon.astro';
import SectionHeading from '../ui/SectionHeading.astro';
import Hero from '../home/Hero.astro';
import MobileApps from '../home/MobileApps.astro';
import Marquee from '../blocks/Marquee.astro';
import StickyTour from '../blocks/StickyTour.astro';
import Split from '../blocks/Split.astro';
import VideoCard from '../blocks/VideoCard.astro';
import Faq from '../blocks/Faq.astro';
import Stats from '../blocks/Stats.astro';
import Cta from '../blocks/Cta.astro';
import { AREAS, areaHref } from '../../data/areas';
import { CERTS } from '../../data/certs';
import { type Lang, pick } from '../../i18n/lang';
import { href } from '../../i18n/routes';
import { getHome } from '../../i18n/pages';
import { img } from '../../lib/images';

interface Props { lang: Lang }
const { lang } = Astro.props;
const c = getHome(lang);
const tour = AREAS.map((a) => ({
  title: pick(a.name, lang), text: pick(a.lead, lang), img: a.img, href: href(areaHref(a), lang),
  cta: `${c.areas.explore} ${pick(a.name, lang)}`, color: a.color, icon: a.icon, tags: a.modules,
}));
---
<Hero lang={lang} />

<section class="pb-8">
  <div class="container-x">
    <h3 class="mb-6 text-center text-base font-semibold text-muted" data-reveal>{c.certs.title}</h3>
    <Marquee duration={36}>
      {CERTS.map((cert) => (
        <div class="logo-pill">
          <Image src={img(cert.img)} alt={cert.title} width={96} />
          <span><b>{cert.title}</b><small>{pick(cert.sub, lang)}</small></span>
        </div>
      ))}
    </Marquee>
  </div>
</section>

<section class="section">
  <div class="container-x">
    <SectionHeading title={c.areas.title} sub={c.areas.sub} />
    <StickyTour items={tour} />
    <div class="mt-12 text-center" data-reveal>
      <a class="btn btn-ghost" href={href('modules', lang)}>{c.areas.all}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
    </div>
  </div>
</section>

<section class="section bg-soft-grad">
  <div class="container-x">
    <SectionHeading title={c.video.title} sub={c.video.sub} />
    <div class="mx-auto max-w-5xl" data-reveal="zoom"><VideoCard id="home" lang={lang} /></div>
  </div>
</section>

<section class="section">
  <div class="container-x">
    <SectionHeading title={c.serve.title} sub={c.serve.sub} />
    <div class="grid gap-6 md:grid-cols-3" data-stagger>
      {c.serve.items.map((s) => (
        <a class="card serve-card overflow-hidden" href={href(s.key, lang)} data-spotlight>
          <Image src={img(s.img)} alt={s.label} widths={[400, 720]} sizes="(max-width: 767px) 92vw, 400px" loading="lazy" />
        </a>
      ))}
    </div>
  </div>
</section>

<section class="section bg-soft-grad">
  <div class="container-x">
    <Split img="aboutDB.png" title={c.about.title} desc={c.about.desc} checks={c.about.checks} badges={c.about.badges} cta={{ href: href('about', lang), label: c.about.cta }} />
  </div>
</section>

<section class="section">
  <div class="container-x">
    <SectionHeading title={c.features.title} sub={c.features.sub} />
    <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-stagger>
      {c.features.items.map((f) => (
        <article class="card feature-card" data-spotlight>
          <div class="feature-media"><Image src={img(f.img)} alt="" widths={[400, 720]} sizes="(max-width: 767px) 92vw, 380px" loading="lazy" /></div>
          <h3 class="mt-6">{f.title}</h3>
          <p class="mt-2">{f.text}</p>
        </article>
      ))}
    </div>
    <div class="mt-12 text-center" data-reveal>
      <a class="link-arrow" href={href('features', lang)}>{c.features.cta}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
    </div>
  </div>
</section>

<section class="section bg-soft-grad">
  <div class="container-x">
    <SectionHeading title={c.apps.title} sub={c.apps.sub} />
    <MobileApps lang={lang} />
    <div class="mt-12 text-center" data-reveal>
      <a class="link-arrow" href={href('mobile-app', lang)}>{c.apps.cta}<Icon name="arrow" class="size-4 rtl:-scale-x-100" /></a>
    </div>
  </div>
</section>

<section class="section dark-band">
  <div class="dark-glow" aria-hidden="true"></div>
  <div class="container-x relative">
    <SectionHeading title={c.tools.title} dark />
    <Marquee duration={38}>{c.tools.items.map((tool) => <span class="tool-pill"><i></i>{tool}</span>)}</Marquee>
    <div class="h-4"></div>
    <Marquee duration={48} reverse>{c.tools.items.map((tool) => <span class="tool-pill"><i></i>{tool}</span>)}</Marquee>
    <h3 class="mt-20 text-center text-white" data-reveal>{c.tools.globeTitle}</h3>
    <div class="mt-8 flex flex-wrap justify-center gap-3" data-stagger>
      {c.tools.locations.map((loc) => (
        <span class:list={['loc', loc === c.tools.hq && 'is-hq']}><span class="loc-pin"></span>{loc}{loc === c.tools.hq && ` · ${c.tools.hqLabel}`}</span>
      ))}
    </div>
  </div>
</section>

<section class="section">
  <div class="container-x"><SectionHeading title={c.testimonials.title} /></div>
  <Marquee duration={70}>
    {c.testimonials.items.map((tm) => (
      <figure class="tcard">
        <blockquote>“{tm.quote}”</blockquote>
        <figcaption class="mt-6 flex items-center gap-3">
          <span class="tcard-av">{tm.name[0]}</span>
          <span><b class="block text-ink">{tm.name}</b><small class="text-muted">{c.testimonials.role}</small></span>
        </figcaption>
      </figure>
    ))}
  </Marquee>
</section>

<section class="section bg-soft-grad">
  <div class="container-x">
    <SectionHeading title={c.faq.title} />
    <Faq items={c.faq.items} />
  </div>
</section>

<section class="section">
  <div class="container-x"><Stats items={c.stats} /></div>
</section>

<Cta lang={lang} />
```

- [ ] **Step 2: Page entry**

`src/pages/index.astro`:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import HomePage from '../components/pages/HomePage.astro';
import { getHome } from '../i18n/pages';
const { meta } = getHome('en');
---
<BaseLayout lang="en" active="index" title={meta.title} description={meta.description}>
  <HomePage lang="en" />
</BaseLayout>
```

- [ ] **Step 3: Append remaining home CSS**

```css
/* ---------- home sections ---------- */
.serve-card img { width: 100%; transition: transform 1s var(--ease-out-expo); }
.serve-card:hover img { transform: scale(1.04); }
.feature-card { padding: 16px 16px 28px; }
.feature-card h3, .feature-card p { padding-inline: 12px; }
.feature-media { overflow: hidden; aspect-ratio: 16 / 10; display: grid; place-items: center; padding: 18px; border-radius: 18px; background: linear-gradient(145deg, rgb(180 59 239 / .07), rgb(0 192 254 / .12)); }
.feature-media img { max-height: 100%; width: auto; object-fit: contain; transition: transform 1s var(--ease-out-expo); }
.feature-card:hover .feature-media img { transform: scale(1.05) translateY(-4px); }
.dark-band { position: relative; overflow: hidden; background: var(--color-navy); color: #c5d3ea; }
.dark-glow { position: absolute; inset: 0; background: radial-gradient(50% 60% at 15% 20%, rgb(0 122 255 / .25), transparent 70%), radial-gradient(45% 55% at 85% 80%, rgb(180 59 239 / .25), transparent 70%); }
.tool-pill { display: inline-flex; align-items: center; gap: 10px; padding: 12px 20px; border-radius: 999px; font-weight: 500; color: #fff; white-space: nowrap; background: rgb(255 255 255 / .06); outline: 1px solid rgb(255 255 255 / .12); }
.tool-pill i { width: 8px; height: 8px; border-radius: 50%; background: var(--grad); }
.loc { display: inline-flex; align-items: center; gap: 10px; padding: 10px 18px; border-radius: 999px; font-weight: 500; color: #fff; background: rgb(255 255 255 / .06); outline: 1px solid rgb(255 255 255 / .12); }
.loc.is-hq { background: var(--grad); outline: none; }
.loc-pin { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--color-cyan); }
.loc-pin::after { content: ""; position: absolute; inset: -5px; border-radius: 50%; border: 1px solid var(--color-cyan); animation: ping 2.4s var(--ease-out-expo) infinite; }
.loc.is-hq .loc-pin { background: #fff; }
.tcard { width: min(420px, 82vw); padding: 28px; border-radius: 24px; background: #fff; outline: 1px solid var(--color-line); box-shadow: 0 1px 2px rgb(11 34 64 / .04); white-space: normal; }
.tcard blockquote { color: var(--color-ink); }
.tcard-av { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; font-weight: 700; color: #fff; background: var(--grad); }
```

- [ ] **Step 4: Build and check**

Run: `npm test` → all tests PASS.
Run: `npm run build` → PASS; `check-dist` reports `0 errors` (warnings only for pending pages).

- [ ] **Step 5: Commit**

```bash
git add src/components/pages src/pages/index.astro src/styles
git commit -m "Assemble the English home page"
```

---

### Task 11: Verify in the browser, measure, hand off for review

**Files:** none new (fixes go to the files above).

- [ ] **Step 1: Desktop pass** — `preview_start {name: "educore-astro"}`. `read_console_messages {onlyErrors: true}` → none. Scroll the whole page: headline words rise in; sections reveal; the module tour's screenshot swaps as each area reaches the middle; counters run; hero clips rotate and tabs switch them; app list drives the phone screen; FAQ animates open/closed; video plays on click; marquees loop and pause on hover. Screenshot hero, tour, apps, dark band, CTA.
- [ ] **Step 2: Mobile pass** — `resize_window {preset: "mobile"}`, reload. Confirm `document.documentElement.dataset.motion === 'lite'`, tour shows inline images (no sticky column), no horizontal scroll (`document.documentElement.scrollWidth === innerWidth`), menu works. Screenshot. Reset with `preset: "desktop"`.
- [ ] **Step 3: Reduced motion** — `resize_window {preset: "desktop", colorScheme: "light"}` cannot emulate reduced motion, so test the CSS contract directly: `javascript_tool` → `document.documentElement.dataset.motion='none'; [...document.querySelectorAll('[data-reveal],[data-split]')].every(e => getComputedStyle(e).opacity !== '0' || e.style.opacity)` is `true` on a freshly loaded page before scrolling, and the 3s fallback is present in the page source (`grep -c "__motion" dist/index.html` → 1).
- [ ] **Step 4: Lighthouse (mobile)** — `npm run build && npm run preview` (background), then `npx -y lighthouse@12 http://localhost:5183/ --only-categories=performance,accessibility --form-factor=mobile --quiet --chrome-flags="--headless=new" --output=json --output-path=/tmp/claude-lh.json` and read scores. Targets: performance ≥ 90, accessibility ≥ 95. Fix regressions (usually image `sizes`, hero video preload, contrast) and re-run.
- [ ] **Step 5: Commit fixes** — `git commit -am "Polish home page after browser and Lighthouse checks"` (only if anything changed).
- [ ] **Step 6: Stop for owner review** — share screenshots + the localhost URL; ask for approval of look and motion and the Arabic font choice. Do not start milestone 2 or push until approved.
