import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Link previews need an absolute image URL. Vercel provides the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL ?? (domain ? `https://${domain}` : '');

export default defineConfig({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl) },
  ],
  server: { port: 5173, host: true },
});
