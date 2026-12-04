// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

import react from '@astrojs/react';

export default defineConfig({
  site: 'https://educore-website-cyan.vercel.app',
  trailingSlash: 'never',
  // CSS is ~10 KB gzipped: inlining it removes the only render-blocking request.
  build: { format: 'file', inlineStylesheets: 'always' },
  i18n: { locales: ['en', 'ar'], defaultLocale: 'en', routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ar: 'ar' } } }), react()],
  vite: {
    plugins: [tailwindcss()],
    // Dev server: pre-bundle React so islands hydrate (react-dom/client is CommonJS).
    optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'radix-ui', 'lucide-react'] },
  },
});