import type { Lang } from '../lang';
import { home as homeEn, type HomeCopy } from './home.en';

// Arabic copies are added in milestone 2; until then English is served for every language.
const homeCopies: Partial<Record<Lang, HomeCopy>> = { en: homeEn };

export const getHome = (lang: Lang): HomeCopy => homeCopies[lang] ?? homeEn;
