// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import robotsTxt from 'astro-robots-txt';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  server: {
    port: 4322,
    host: 'localhost'
  },
  preview: {
    port: 4322,
    host: 'localhost'
  },
  integrations: [
    tailwind(), 
    robotsTxt(), 
    sitemap(),
    mdx()
  ],
  markdown: {
    syntaxHighlight: 'prism',
    remarkPlugins: [],
    rehypePlugins: [],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true
    }
  },
  
});