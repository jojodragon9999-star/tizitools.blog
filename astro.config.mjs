import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const buildMode = process.env.TIZI_BUILD_MODE === 'production' ? 'production' : 'preview';
const outDir = buildMode === 'production' ? './dist-production' : './dist-preview';

export default defineConfig({
  site: 'https://tizitools.blog',
  trailingSlash: 'always',
  output: 'static',
  outDir,
  build: {
    format: 'directory',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        if (page.includes('/404')) return false;
        if (page.includes('/search/')) return false;
        return true;
      },
      lastmod: new Date(),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
  },
  server: {
    host: '127.0.0.1',
    port: 4321,
  },
});
