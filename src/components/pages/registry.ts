import type { Lang } from '../../i18n/lang';
import AboutPage from './AboutPage.astro';
import ServicesPage from './ServicesPage.astro';
import EarlyYearsPage from './EarlyYearsPage.astro';
import SchoolPage from './SchoolPage.astro';
import EducationGroupsPage from './EducationGroupsPage.astro';
import FeaturesPage from './FeaturesPage.astro';

// Astro components are typed loosely by the compiler; this is the shape the routes call.
type PageComponent = (props: { lang: Lang }) => any;

// Every page except home: URL path (without language prefix) → page component.
// src/pages/[...slug].astro (English) and src/pages/ar/[...slug].astro (Arabic) both build from this list.
export const PAGES: Record<string, PageComponent> = {
  about: AboutPage,
  services: ServicesPage,
  'early-years': EarlyYearsPage,
  school: SchoolPage,
  'education-groups': EducationGroupsPage,
  features: FeaturesPage,
};

export type PageKey = keyof typeof PAGES;
