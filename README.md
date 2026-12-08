# Educore website

Astro + Tailwind v4 site with GSAP/Lenis motion, in English and Arabic (`/ar`). Deployed by Vercel from `main`.

## Develop

    npm install
    npm run dev        # http://localhost:5182
    npm run build      # type-check, build to dist/, then check every link, redirect and EN/AR page pair
    npm run preview    # serve dist/ on http://localhost:5183
    npm test           # unit tests (i18n, motion helpers, forms, data, Arabic completeness)

## Where things live

- `src/components/pages/` — one component per page (each takes `lang`); `registry.ts` lists them and
  `src/pages/[...slug].astro` / `src/pages/ar/[...slug].astro` build every page in both languages.
- `src/i18n/pages/*.en.ts` / `*.ar.ts` — page text. `src/i18n/ui.ts` — shared UI strings.
- `src/data/` — menus, apps, certificates, videos; `src/data/legacy/*.json` — modules, services, features,
  forms and legal text (each value has `en` and `ar`). `node scripts/check-ar.mjs` reports missing Arabic.
- `src/motion/motion.ts` — all animation, driven by `data-reveal`, `data-split`, `data-stagger`, `data-count`,
  `data-tilt`, `data-magnetic`, `data-spotlight`, `data-tour`. Respects reduced motion.
- `src/components/react/` — Contact, Get a Quote and Setup School forms (shadcn). Front-end only: they validate
  and confirm but send nothing yet.
- Illustrations: `scripts/regen-character.py` + `scripts/cutout.mjs` (see `art/jobs.tsv`) redraw characters with Gemini.

The previous static generator (`build.py` → `site/`) lives in git history (commit f86ae2d).
