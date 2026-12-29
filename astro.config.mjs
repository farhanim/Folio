import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Test-only page with sample projects and a neutral video. Set by playwright.config.ts.
const testing = Boolean(process.env.TEST_FIXTURES);
const fixtures = {
  name: 'test-fixtures',
  hooks: {
    'astro:config:setup': ({ injectRoute }) =>
      injectRoute({ pattern: '/fixtures', entrypoint: './tests/fixtures/work.astro' }),
  },
};

export default defineConfig({
  site: 'https://example.com', // replace before launch
  output: 'static',
  // The dev toolbar adds a "Learn more" link that lowers the Lighthouse SEO score.
  devToolbar: { enabled: false },
  // Loads a page when its link is hovered or touched, so the change feels instant.
  prefetch: { prefetchAll: true },
  outDir: testing ? './dist-test' : './dist',
  integrations: [mdx(), sitemap(), ...(testing ? [fixtures] : [])],
  vite: { plugins: [tailwindcss()] },
});
