import type { Lang } from '../lang';
import { defineCopy } from '../copy';
import { home as homeEn, type HomeCopy } from './home.en';
import { about as aboutEn } from './about.en';
import { services as servicesEn } from './services.en';
import { earlyYears as earlyYearsEn } from './early-years.en';
import { school as schoolEn } from './school.en';
import { educationGroups as educationGroupsEn } from './education-groups.en';
import { features as featuresEn } from './features.en';
import { modules as modulesEn } from './modules.en';
import { mobileApp as mobileAppEn } from './mobile-app.en';
import { certificates as certificatesEn } from './certificates.en';
import { forms as formsEn } from './forms.en';
import { legal as legalEn } from './legal.en';

/** Copy for every page, both languages. Arabic files are added in Task 8. */
export const copy = {
  home: defineCopy<HomeCopy>(homeEn),
  about: defineCopy(aboutEn),
  services: defineCopy(servicesEn),
  earlyYears: defineCopy(earlyYearsEn),
  school: defineCopy(schoolEn),
  educationGroups: defineCopy(educationGroupsEn),
  features: defineCopy(featuresEn),
  modules: defineCopy(modulesEn),
  mobileApp: defineCopy(mobileAppEn),
  certificates: defineCopy(certificatesEn),
  forms: defineCopy(formsEn),
  legal: defineCopy(legalEn),
};

export const getHome = (lang: Lang): HomeCopy => copy.home.get(lang);
