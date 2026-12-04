import type { Lang } from '../lang';
import { defineCopy } from '../copy';
import { home as homeEn, type HomeCopy } from './home.en';
import { about as aboutEn } from './about.en';
import { services as servicesEn } from './services.en';
import { earlyYears as earlyYearsEn } from './early-years.en';
import { school as schoolEn } from './school.en';
import { educationGroups as educationGroupsEn } from './education-groups.en';
import { features as featuresEn } from './features.en';

/** Copy for every page, both languages. Arabic files are added in Task 8. */
export const copy = {
  home: defineCopy<HomeCopy>(homeEn),
  about: defineCopy(aboutEn),
  services: defineCopy(servicesEn),
  earlyYears: defineCopy(earlyYearsEn),
  school: defineCopy(schoolEn),
  educationGroups: defineCopy(educationGroupsEn),
  features: defineCopy(featuresEn),
};

export const getHome = (lang: Lang): HomeCopy => copy.home.get(lang);
