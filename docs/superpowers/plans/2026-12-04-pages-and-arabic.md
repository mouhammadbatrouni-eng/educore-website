# Educore Astro Upgrade — Milestone 2: Remaining Pages + Arabic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the remaining 20 English pages (content ported from `build.py`), the three forms (shadcn, front-end only), the legal pages, and the complete Arabic (RTL) version of every page — then stop for owner review.

**Architecture:** Same as milestone 1. Bulk data is exported once from `build.py` into typed `src/data/*.ts` files by a script; page prose lives in `src/i18n/pages/<page>.en.ts` / `.ar.ts`. Each page is one `src/components/pages/<Name>Page.astro` taking `lang`; a page registry drives two catch-all routes (`src/pages/[...slug].astro` for English, `src/pages/ar/[...slug].astro` for Arabic) so every page exists in both languages by construction. Forms are React islands built from shadcn components.

**Tech Stack:** Milestone 1 stack + `@astrojs/react` 4.x, React 19, shadcn/ui (Radix primitives, `class-variance-authority`, `tailwind-merge`, `clsx`).

**Spec:** `docs/superpowers/specs/2026-12-04-astro-motion-upgrade-design.md` · **Previous plan:** `docs/superpowers/plans/2026-12-04-astro-foundation-home.md`

## Global Constraints

Everything in milestone 1's Global Constraints, plus:
- Owner decisions (2026-12-04): Arabic font IBM Plex Sans Arabic; full-width header; layout scales up on large screens.
- Content = `build.py` content, verbatim in English. Arabic is natural marketing Arabic; product/module names (EducoreLMS, EducoreParent…) stay in Latin script; brand written إديوكور in running text.
- Legal pages: Arabic translation carries a visible note that the English version prevails and the translation is pending legal review.
- Forms send nothing; on submit they validate and show a confirmation (same as today).
- Every English page has an Arabic twin at `/ar/<same path>`; `check-dist` `PENDING` becomes `[]`.

## Content sources (build.py)

| Page | Source |
|---|---|
| about | `pages["about"]` (lines ~674-700) |
| services | `SVCS`, `services()` |
| early-years | `COMM`, `early()` |
| school | `school()` |
| education-groups | `pages["education-groups"]` |
| features | `FEATS`, `features()` |
| modules | `modules()` |
| modules-{area} ×6 | `AREAS` (+ `PROPOSAL_FEATURES`/`PORTAL_EXTRA` merges), `area_page()` |
| mobile-app | `pages["mobile-app"]` |
| certificates | `certs()` |
| contact-us, get-started, registration | `pages[...]`, `side()`, `INTERESTS`, `COUNTRIES` |
| terms, privacy | `legal()` + `../.edu-src/terms.json` |

---

### Task 1: Export legacy data

**Files:** Create `scripts/export-legacy.py` (kept; documents provenance), generated `src/data/modules.ts` (replaces the `modules: string[]` field of `areas.ts` with full module records), `src/data/services.ts`, `src/data/features.ts`, `src/data/comm.ts`, `src/data/forms.ts` (INTERESTS, COUNTRIES), `src/data/legal.json`.

**Interfaces produced:**
- `interface Module { id: string; name: string; desc: L; icon: IconName; details: L<string[]> | null; img: string | null; link: string | null; video: VideoKey | null }`; `Area.modules: Module[]`
- `SERVICES: { title: L; bullets: L<string[]>; subs: { title: L; text: L }[] }[]`
- `FEATURE_GROUPS: { title: L; items: { img: string; title: L; text: L }[] }[]`
- `COMM_TILES: { img: string; label: L }[]`
- `INTERESTS: { icon: IconName; title: L; desc: L }[]`, `COUNTRIES: string[]`
- `legal.json`: `{ terms: Block[]; privacy: Block[] }`, `Block = { t: 'h3'|'h5'|'p'|'li'; en: string; ar?: string }` (same splitting rules as `legal()`).

- [ ] Write `scripts/export-legacy.py`: exec `build.py` data sections (as in milestone 1 Task 4) and emit the TS/JSON files with `en` values only.
- [ ] Update `areas.ts` + home (`StickyTour` tags use `a.modules.map(m => m.name)`).
- [ ] Test (`src/data/data.test.ts`): 6 areas, 42 modules, every `img` exists in `src/assets/img`, every module `video` is a `VIDEOS` key, `COUNTRIES` ends with `Other`.
- [ ] `npm test && npm run build` → pass. Commit.

### Task 2: Page registry, generic copy loader, catch-all routes, Arabic home

**Files:** Create `src/pages/registry.ts`, `src/pages/[...slug].astro`, `src/pages/ar/index.astro`, `src/pages/ar/[...slug].astro`, `src/i18n/copy.ts`; modify `src/i18n/pages/index.ts`.

```ts
// src/pages/registry.ts — every page key (= URL path) → its page component.
export const PAGES = { about: AboutPage, services: ServicesPage, /* … */ } as const;
export type PageKey = keyof typeof PAGES;
```

`[...slug].astro` → `getStaticPaths()` returns `Object.keys(PAGES).map(slug => ({ params: { slug } }))` and renders `<Page lang="en" />`; the Arabic route does the same with `lang="ar"`. Each page component renders its own `BaseLayout` (title/description come from its copy).

`src/i18n/copy.ts`: `defineCopy<T>(en: T, ar?: T)` → `(lang) => T` (falls back to `en` only while `ar` is undefined; Task 9's test asserts it is defined everywhere).

- [ ] Test: route `/ar` builds (`dist/ar.html` or `dist/ar/index.html` — `check-dist.resolveTarget` handles both); language switch on `/` links to `/ar` and back.
- [ ] Commit.

### Task 3: Shared page blocks

**Files:** Create `src/components/blocks/PageHero.astro` (breadcrumbs, title with `data-split`, lead, optional pills, optional Quote/Setup actions, optional image with float + tilt), `Breadcrumbs.astro`, `Checks.astro` (`two?`), `Defs.astro` (numbered definition list), `IconCard.astro` (icon/img + title + text + optional link, `data-spotlight`), `Bento.astro` + `.bento` spans, `IconTiles.astro`, `AreaSubnav.astro` (sticky pill nav of the 6 areas, active one highlighted, scrolls horizontally on mobile), `ModuleList.astro`, `Tabs.astro` (accessible tablist, used by certificates), `UspGrid.astro` (shared by about/mobile-app).
Reuse `Split`, `SectionHeading`, `VideoCard`, `Cta`, `Stats`, `Marquee` from milestone 1. Inner-page heroes use CSS-only entrances (`rise-in`) like the home hero (LCP).

- [ ] Build a temporary `/blocks` test page that renders every block, screenshot desktop + mobile, delete the page.
- [ ] Commit.

### Task 4: About, Services, Early Years, School, Education Groups, Features

One `*Page.astro` + `src/i18n/pages/<page>.en.ts` per page, content verbatim from the table above. Layout per page = same sections as today, rebuilt with the blocks (alternating `bg-soft-grad` bands, `Split` reversing on alternate rows, card grids with `data-stagger`). Features page: each group is a row with a sticky title column (`lg:sticky top-28`) and two image cards.

- [ ] Build, `probe.mjs` screenshots of each page (desktop 1440 + mobile 390), fix issues, commit.

### Task 5: Modules overview, 6 area pages, Mobile App, Certificates

- Modules: hero with area pills; one block per area (icon, lead, `ModuleList` linking to `/modules-<area>#<id>`, explore button); EducoreAI band (dark); Optional Services cards.
- Area pages: `src/pages/[...slug]` keys `modules-education` … rendered by one `AreaPage.astro` (`area` prop). Hero (area image) → `AreaSubnav` → module list → one `Split` per module that has (`details` and `img`) or a video (video replaces image, alternating) → card grid "More <area> modules" for the rest. Each module section has `id={module.id}` and `scroll-margin-top`.
- Mobile App: hero, `MobileApps` (reuse), `UspGrid`.
- Certificates: hero with pills, `Tabs` (Industry Certifications / Strategic Partnerships) with certificate rows.

- [ ] Build, screenshots, `/modules-operations#crm` lands on the CRM section under the header, commit.

### Task 6: Forms (shadcn, React islands)

**Files:** `npx astro add react`; `components.json` + `src/lib/utils.ts` (`cn`); shadcn `button`, `input`, `label`, `textarea`, `select`, `checkbox`, `radio-group` into `src/components/ui/shadcn/`; `src/components/react/ContactForm.tsx`, `QuoteForm.tsx` (3 steps: details → interests (≥1) → review; stepper; back/continue), `RegistrationForm.tsx`; `src/components/react/Success.tsx` (confirmation state). Strings come in as a `copy` prop from the page's copy file so they translate. `ContactSide.astro` (dark info panel). Pages `contact-us`, `get-started`, `registration` hydrate with `client:visible`.

- [ ] Vitest (jsdom + @testing-library/react): QuoteForm blocks step 1 with empty required fields, blocks step 2 with no interest, review lists entered values, submit shows success; ContactForm shows success after valid submit.
- [ ] Build, screenshots, commit.

### Task 7: Legal pages

`LegalPage.astro` (`kind: 'terms' | 'privacy'`): hero, sticky "On this page" TOC (from `h3` blocks), prose article (`.prose` styles: h3/h5/p/ul), RTL note banner on Arabic.

- [ ] Build, screenshot, commit.

### Task 8: Arabic

- [ ] Arabic `ar` values for every `L` in `src/data/*` and `legal.json`; `<page>.ar.ts` for every page copy file (home included). Translation done per file (independent units — may be parallelised with subagents; each returns only the file).
- [ ] RTL review pass on every page at 1440 and 390: mirrored layouts, arrows flipped, marquee direction, tour, forms (labels/inputs `dir`, phone/email inputs `dir="ltr"`), numbers.
- [ ] Commit.

### Task 9: Completion checks, then owner review

- [ ] `src/i18n/completeness.test.ts`: every `L` reachable from `src/data` has non-empty `ar`; every copy module has `ar`; registry keys == expected 20 keys.
- [ ] `PENDING = []` in `check-dist.mjs`; `npm run build` → 0 errors (42 pages).
- [ ] Lighthouse mobile on `/`, `/ar`, `/modules-education`, `/get-started`: performance ≥ 90, accessibility ≥ 95.
- [ ] Screenshots EN + AR desktop/mobile for review; stop for owner approval (merge to `main` is milestone 3).
