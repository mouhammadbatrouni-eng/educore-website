export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];

/** A translatable value. Arabic is optional until milestone 2; pick() falls back to English. */
export type L<T = string> = { en: T; ar?: T };

export function pick<T>(v: L<T>, lang: Lang): T {
  return lang === 'ar' && v.ar !== undefined ? v.ar : v.en;
}

export const dir = (lang: Lang): 'ltr' | 'rtl' => (lang === 'ar' ? 'rtl' : 'ltr');
