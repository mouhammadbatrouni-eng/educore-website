import type { Lang } from './lang';

/** A page's copy in both languages. `ar` stays undefined until translated (completeness.test.ts enforces it). */
export interface Copy<T> { en: T; ar?: T; get: (lang: Lang) => T }

export function defineCopy<T>(en: T, ar?: T): Copy<T> {
  return { en, ar, get: (lang) => (lang === 'ar' && ar ? ar : en) };
}
