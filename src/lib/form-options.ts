import { COUNTRIES, INTERESTS } from '../data/content';
import { type Lang, pick } from '../i18n/lang';
import { ICONS } from './icons';

const svg = (inner: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

/** Country options: value is the English name (stable), label is localized. */
export const countryOptions = (lang: Lang) => COUNTRIES.map((c) => ({ value: c.en, label: pick(c, lang) }));

export const interestOptions = (lang: Lang) =>
  INTERESTS.map((i) => ({ value: i.title.en, title: pick(i.title, lang), desc: pick(i.desc, lang), icon: svg(ICONS[i.icon]) }));
