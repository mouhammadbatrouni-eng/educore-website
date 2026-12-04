// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://educore-website-cyan.vercel.app',
  trailingSlash: 'never',
  // CSS is ~10 KB gzipped: inlining it removes the only render-blocking request.
  build: { format: 'file', inlineStylesheets: 'always' },
  i18n: { locales: ['en', 'ar'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } } })],
  vite: { plugins: [tailwindcss()] },
});
