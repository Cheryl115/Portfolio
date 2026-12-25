import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://cherylfang.com',
  // Test builds with fixture data go to their own folder, so they never ship.
  outDir: process.env.SITE_FIXTURES ? './dist-fixture' : './dist',
  trailingSlash: 'ignore',
});
