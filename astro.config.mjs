// @ts-check
import { defineConfig } from 'astro/config';

// Static multi-page build. Output in ./dist is served by Cloudflare Workers
// static assets (see wrangler.jsonc); /api/* is handled by worker/index.ts.
export default defineConfig({
  site: 'https://www.bayviewlodge.ca',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Keep source whitespace: compression drops spaces between text and links at line breaks.
  compressHTML: false,
});
