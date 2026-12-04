# Educore website: Astro + motion upgrade (design)

Date: 2026-12-04 · Branch: `astro-upgrade` · Repo: `mouhammadbatrouni-eng/educore-website`

## Goal

Rebuild the Educore marketing site in Astro with a fresh, premium look and smooth, premium motion, in English and Arabic. Content (text, images, videos, page list) stays the same; design, layout, motion and code structure change.

## Decisions

| Topic | Decision |
|---|---|
| Motion feel | Premium & smooth (Linear / Stripe / Vercel class), not cinematic |
| Scope | Same content, new look; all ~30 pages kept |
| Languages | English + Arabic now; Arabic under `/ar/…`, RTL |
| Forms | Front-end only (validate + confirmation), built ready to wire later |
| Stack | Astro + Tailwind v4 + GSAP (ScrollTrigger) + Lenis; React islands only where needed (shadcn forms/menus, Magic UI / Aceternity showpieces) |
| Hosting | Vercel from `main`, same project and domains |

Rejected: shadcn/React for every section (too much client JS, slower on phones); Next.js (app framework, no benefit for a content site).

## 1. Architecture

- Astro project replaces `build.py` + generated `site/`. Old generator stays in git history only.
- Static output (`output: 'static'`), deployed by Vercel. `vercel.json` updated for the Astro build.
- Layout mirrors the Peekaboo site (`~/everything/pekaboo-new-website`) so both are maintained the same way.

```
src/
  data/        nav, areas (6 module areas + their modules), features, services, faq,
               testimonials, certificates, apps, videos — each entry carries en + ar
  i18n/        en.ts, ar.ts (UI strings + page copy), routes.ts, helpers
  components/  layout/ (Header, Footer, LangSwitch, MobileMenu)
               ui/ (Button, Section, SectionHeading, Card, Badge, Container)
               blocks/ (PageHero, Split, ModuleShowcase, AreaTour, Marquee,
                        FAQ, CTA, VideoCard, Stats, AppsBlock, Breadcrumbs)
               react/ (shadcn-based forms — milestone 2)
  motion/      motion.ts — single GSAP/Lenis setup, data-attribute driven
  layouts/     BaseLayout.astro (lang, dir, fonts, meta, view transitions)
  pages/       English pages at today's paths; pages/ar/ mirrors them
public/        images + videos (moved from site/assets), favicon
```

### Pages (each in EN and AR)

home, about, services, early-years, school, education-groups, features, modules, modules-{education, operations, hr, erp, communication, wellbeing}, mobile-app, certificates, contact-us, get-started, registration, terms, privacy (21 pages).

The 9 legacy files `educore-{academic, basic, communicator, crm, finance, hrm, miscellaneous, performance-analysis}-module.html` and `modules-finance.html` are forwarding stubs today; they become Vercel redirects (same targets as `build.py` lines 858-862), not pages.

### URLs

- English keeps today's paths without `.html` (e.g. `/about`). Every old `*.html` URL gets a permanent redirect to its new path.
- Arabic: `/ar/<same path>`. Header language switch links to the equivalent page.
- `hreflang` alternates, sitemap for both languages.

### Look

- Brand tokens kept: navy `#0B2240`, cyan `#00C0FE`, purple `#B43BEF`, blue `#007AFF`. Poppins for Latin; IBM Plex Sans Arabic (or Noto Kufi Arabic, chosen at the home-page review) for Arabic.
- Refreshed style: more whitespace, glass surfaces, soft gradient glows, tighter type scale.
- Images converted/optimised via Astro's image pipeline; hero videos kept, lazy-loaded with posters.

### Arabic

- All copy translated by Claude as natural marketing Arabic (not literal); brand name and module names kept consistent. Owner's team reviews before launch.
- Layout uses logical CSS properties so RTL mirrors automatically; icons with direction (arrows, chevrons) flip.
- Terms and Privacy: translated, marked for legal review.

## 2. Motion system

One module (`src/motion/motion.ts`) initialised once per page (and re-run after view transitions). Sections opt in with data attributes; no per-page animation code.

| Effect | Attribute / component | Notes |
|---|---|---|
| Smooth scroll | Lenis, global | Off on touch devices and under reduced motion |
| Page transitions | Astro View Transitions | Soft cross-fade |
| Scroll progress bar, frosted header on scroll | Header | — |
| Headline word reveal (masked slide-up) | `data-split` | Works with Arabic words (split by word, never by letter) |
| Staggered fade-up reveal | `data-reveal`, `data-stagger` | Once per element |
| Count-up numbers | `data-count` | Arabic page uses Arabic-Indic digits only if owner prefers; default Western digits |
| Hero | Home `PageHero` variant | Video bed + slow gradient mesh, word reveal, floating product shot with pointer-tilt |
| Module areas tour | `AreaTour` | Pinned on desktop; each of the 6 areas swaps in beside its screenshot as you scroll |
| Logo / certificate strip | `Marquee` | Endless loop; reverses direction in RTL |
| Spotlight + tilt cards | `data-spotlight` / `data-tilt` (Magic UI / Aceternity pattern, done in the motion module — no React needed for two CSS variables) | Pointer devices only |
| Magnetic buttons | `data-magnetic` | Pointer devices only |

Rules:
- Mobile (<768px or touch): no pinning, no tilt, no smooth scroll; simple reveals only.
- `prefers-reduced-motion`: all content visible immediately, no movement.
- RTL: horizontal directions are mirrored (x offsets, marquee, tour slide direction).
- Content must be readable with JS disabled (reveal styles only applied once JS adds a class).

## 3. Forms

Contact, Get a Quote, Setup School (registration): shadcn-based React islands with client-side validation and a confirmation state; they send nothing. Structured so a later step only needs a submit handler (Vercel function or form service).

## 4. Build order

1. Foundation: Astro scaffold, Tailwind tokens, fonts, i18n, BaseLayout, Header/Footer, motion module, data files ported from `build.py`.
2. **Home page (EN) → owner review checkpoint** on localhost. Look and motion approved before continuing.
3. Remaining English pages.
4. Arabic: translations + RTL pass. Owner's team reviews Arabic.
5. QA (below).
6. Owner previews full site locally → merge `astro-upgrade` into `main` → Vercel deploys.

## 5. Testing / QA

- `astro check` and `astro build` pass with no errors.
- Link check across all built pages (EN + AR); every old `.html` path redirects.
- Visual pass at desktop and phone widths, in both languages, in the in-app browser.
- Lighthouse on home + one module page: performance ≥ 90 on mobile, accessibility ≥ 95.
- Reduced-motion and keyboard navigation (menus, dropdowns, language switch, forms) checked.

## Out of scope

Forms sending data; content rewrites or new pages; CMS; analytics changes; custom domain setup.
