import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { rehypeChapterAssets } from './src/publishing/rehype-chapter-assets.ts';
import { rehypeSemanticHeadings } from './src/publishing/rehype-semantic-headings.ts';
import { remarkCjkStrong } from './src/publishing/remark-cjk-strong.ts';
import { remarkMathBlocks } from './src/publishing/remark-math-blocks.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const assetsDir = path.resolve(rootDir, 'assets');
const rawBase = process.env.ATLAS_BASE || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

// 显式收集已迁入章节引用的只读作者原图，避免复制 48.8 MiB assets/ 或泄露 .excalidraw.md 源文件
function collectReferencedAuthorPngs() {
  const chaptersDir = path.resolve(rootDir, 'src/content/chapters');
  if (!fs.existsSync(chaptersDir)) return [];
  const files = new Set();
  for (const name of fs.readdirSync(chaptersDir)) {
    if (!name.endsWith('.mdx') && !name.endsWith('.md')) continue;
    const text = fs.readFileSync(path.join(chaptersDir, name), 'utf8');
    for (const match of text.matchAll(/\.\/assets\/([A-Za-z0-9_.-]+\.png)/g)) {
      files.add(match[1]);
    }
  }
  return [...files].sort();
}

function readonlyAssetsBridge() {
  return {
    name: 'sem-atlas-readonly-assets',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'serve-readonly-author-assets',
                configureServer(server) {
                  server.middlewares.use((req, res, next) => {
                    const urlPath = (req.url || '').split('?')[0];
                    const prefix = `${normalizedBase}assets/`;
                    if (!urlPath.startsWith(prefix)) return next();
                    const rel = decodeURIComponent(urlPath.slice(prefix.length));
                    if (!rel.endsWith('.png') || rel.includes('..') || rel.includes('/')) return next();
                    const abs = path.join(assetsDir, rel);
                    if (!fs.existsSync(abs)) return next();
                    res.setHeader('Content-Type', 'image/png');
                    res.setHeader('Cache-Control', 'public, max-age=3600');
                    res.end(fs.readFileSync(abs));
                  });
                },
              },
            ],
          },
        });
      },
      'astro:build:done': ({ dir }) => {
        const outAssetsDir = path.join(fileURLToPath(dir), 'assets');
        fs.mkdirSync(outAssetsDir, { recursive: true });
        for (const filename of collectReferencedAuthorPngs()) {
          const src = path.join(assetsDir, filename);
          if (!fs.existsSync(src)) {
            throw new Error(`缺少章节引用的作者原图：${filename}`);
          }
          fs.copyFileSync(src, path.join(outAssetsDir, filename));
        }
      },
    },
  };
}

export default defineConfig({
  base: normalizedBase,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    svelte(),
    readonlyAssetsBridge(),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkMathBlocks,
        remarkCjkStrong,
      ],
      rehypePlugins: [
        [rehypeKatex, { strict: false, throwOnError: true }],
        [rehypeChapterAssets, { assetsDir, baseUrl: normalizedBase }],
        rehypeSemanticHeadings,
      ],
    }),
  },
  vite: {
    resolve: {
      alias: {
        '@': path.resolve(rootDir, 'src'),
      },
    },
  },
});
