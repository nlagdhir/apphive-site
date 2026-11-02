import { defineConfig } from 'astro/config';
import { siteUrl } from './site.config.ts';

// Static output only: every page is prerendered to dist/ and served by
// GitHub Pages or Cloudflare Pages. No client JavaScript is shipped.
export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
