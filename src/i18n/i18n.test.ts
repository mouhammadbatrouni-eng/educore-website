import { describe, it, expect } from 'vitest';
import { pick, dir } from './lang';
import { stripLang, langFromPath, localizePath, href } from './routes';
import { ui, t } from './ui';

describe('routes', () => {
  it('localizes paths both ways', () => {
    expect(localizePath('/about', 'ar')).toBe('/ar/about');
    expect(localizePath('/', 'ar')).toBe('/ar');
    expect(localizePath('/ar/about', 'en')).toBe('/about');
    expect(localizePath('/ar', 'en')).toBe('/');
    expect(localizePath('/about', 'en')).toBe('/about');
  });
  it('normalises built file paths', () => {
    expect(localizePath('/index.html', 'ar')).toBe('/ar');
    expect(localizePath('/about.html', 'ar')).toBe('/ar/about');
    expect(localizePath('/ar.html', 'en')).toBe('/');
    expect(localizePath('/ar/school.html', 'en')).toBe('/school');
  });
  it('only treats a whole /ar segment as Arabic', () => {
    expect(langFromPath('/ar/school')).toBe('ar');
    expect(langFromPath('/architecture')).toBe('en');
    expect(stripLang('/architecture')).toBe('/architecture');
  });
  it('builds hrefs from page keys', () => {
    expect(href('index', 'en')).toBe('/');
    expect(href('index', 'ar')).toBe('/ar');
    expect(href('modules-hr', 'ar')).toBe('/ar/modules-hr');
  });
});

describe('lang', () => {
  it('pick falls back to English when Arabic is missing', () => {
    expect(pick({ en: 'Hi' }, 'ar')).toBe('Hi');
    expect(pick({ en: 'Hi', ar: 'مرحبا' }, 'ar')).toBe('مرحبا');
  });
  it('dir', () => expect(dir('ar')).toBe('rtl'));
});

describe('ui', () => {
  it('Arabic has a non-empty string for every English key', () => {
    for (const k of Object.keys(ui.en) as (keyof typeof ui.en)[]) expect(ui.ar[k], k).toBeTruthy();
  });
  it('t looks up by language', () => expect(t('ar', 'signIn')).toBe('تسجيل الدخول'));
});
