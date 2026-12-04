import type { Lang } from '../../i18n/lang';
import AboutPage from './AboutPage.astro';
import ServicesPage from './ServicesPage.astro';
import EarlyYearsPage from './EarlyYearsPage.astro';
import SchoolPage from './SchoolPage.astro';
import EducationGroupsPage from './EducationGroupsPage.astro';
import FeaturesPage from './FeaturesPage.astro';
import ModulesPage from './ModulesPage.astro';
import MobileAppPage from './MobileAppPage.astro';
import CertificatesPage from './CertificatesPage.astro';
import ContactPage from './ContactPage.astro';
import QuotePage from './QuotePage.astro';
import RegistrationPage from './RegistrationPage.astro';
import LegalTerms from './legal-terms.astro';
import LegalPrivacy from './legal-privacy.astro';
import AreaEducation from './area-education.astro';
import AreaOperations from './area-operations.astro';
import AreaHr from './area-hr.astro';
import AreaErp from './area-erp.astro';
import AreaCommunication from './area-communication.astro';
import AreaWellbeing from './area-wellbeing.astro';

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
  modules: ModulesPage,
  'modules-education': AreaEducation,
  'modules-operations': AreaOperations,
  'modules-hr': AreaHr,
  'modules-erp': AreaErp,
  'modules-communication': AreaCommunication,
  'modules-wellbeing': AreaWellbeing,
  'mobile-app': MobileAppPage,
  certificates: CertificatesPage,
  'contact-us': ContactPage,
  'get-started': QuotePage,
  registration: RegistrationPage,
  terms: LegalTerms,
  privacy: LegalPrivacy,
};

export type PageKey = keyof typeof PAGES;
