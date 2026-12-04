import type { Lang } from '../lang';
import { defineCopy } from '../copy';
import { home as homeEn, type HomeCopy } from './home.en';
import { home as homeAr } from './home.ar';
import { about as aboutEn } from './about.en';
import { about as aboutAr } from './about.ar';
import { services as servicesEn } from './services.en';
import { services as servicesAr } from './services.ar';
import { earlyYears as earlyYearsEn } from './early-years.en';
import { earlyYears as earlyYearsAr } from './early-years.ar';
import { school as schoolEn } from './school.en';
import { school as schoolAr } from './school.ar';
import { educationGroups as educationGroupsEn } from './education-groups.en';
import { educationGroups as educationGroupsAr } from './education-groups.ar';
import { features as featuresEn } from './features.en';
import { features as featuresAr } from './features.ar';
import { modules as modulesEn } from './modules.en';
import { modules as modulesAr } from './modules.ar';
import { mobileApp as mobileAppEn } from './mobile-app.en';
import { mobileApp as mobileAppAr } from './mobile-app.ar';
import { certificates as certificatesEn } from './certificates.en';
import { certificates as certificatesAr } from './certificates.ar';
import { forms as formsEn } from './forms.en';
import { forms as formsAr } from './forms.ar';
import { legal as legalEn } from './legal.en';
import { legal as legalAr } from './legal.ar';

/** Copy for every page, English and Arabic (completeness.test.ts checks the two match). */
export const copy = {
  home: defineCopy(homeEn, homeAr),
  about: defineCopy(aboutEn, aboutAr),
  services: defineCopy(servicesEn, servicesAr),
  earlyYears: defineCopy(earlyYearsEn, earlyYearsAr),
  school: defineCopy(schoolEn, schoolAr),
  educationGroups: defineCopy(educationGroupsEn, educationGroupsAr),
  features: defineCopy(featuresEn, featuresAr),
  modules: defineCopy(modulesEn, modulesAr),
  mobileApp: defineCopy(mobileAppEn, mobileAppAr),
  certificates: defineCopy(certificatesEn, certificatesAr),
  forms: defineCopy(formsEn, formsAr),
  legal: defineCopy(legalEn, legalAr),
};

export const getHome = (lang: Lang): HomeCopy => copy.home.get(lang);
