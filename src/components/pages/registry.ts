import type { Lang } from '../../i18n/lang';

// Astro components are typed loosely by the compiler; this is the shape the routes call.
type PageComponent = (props: { lang: Lang }) => any;

// Every page except home: URL path (without language prefix) → page component.
// src/pages/[...slug].astro (English) and src/pages/ar/[...slug].astro (Arabic) both build from this list.
export const PAGES: Record<string, PageComponent> = {};

export type PageKey = keyof typeof PAGES;
