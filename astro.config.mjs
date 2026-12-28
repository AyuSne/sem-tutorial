import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { publishedImage } from './src/publishing/chapter07.mjs';
import { rehypeChapterAssets } from './src/publishing/rehype-chapter-assets.ts';
import { rehypeSemanticHeadings } from './src/publishing/rehype-semantic-headings.ts';
import { remarkCjkStrong } from './src/publishing/remark-cjk-strong.ts';
import { remarkMathBlocks } from './src/publishing/remark-math-blocks.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const assetsDir = path.resolve(rootDir, 'assets');
const distPagefindDir = path.resolve(rootDir, 'dist/pagefind');
const rawBase = process.env.ATLAS_BASE || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

const PAGEFIND_MIME = {
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

// 显式收集已迁入章节引用的只读作者原图，避免复制多余未引用图或泄露 .excalidraw.md 源文件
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
                    const assetsPrefix = `${normalizedBase}assets/`;
                    if (urlPath.startsWith(assetsPrefix)) {
                      const rel = decodeURIComponent(urlPath.slice(assetsPrefix.length));
                      if (!rel.endsWith('.png') || rel.includes('..') || rel.includes('/')) return next();
                      const abs = path.join(assetsDir, rel);
                      if (!fs.existsSync(abs)) return next();
                      res.setHeader('Content-Type', 'image/png');
                      res.setHeader('Cache-Control', 'public, max-age=3600');
                      publishedImage(rel,fs.readFileSync(abs)).then(image=>res.end(image),next);
                      return;
                    }

                    // 开发态桥接已生成的 dist/pagefind 静态索引，便于本地 dev 直接联调全站中文检索
                    const pfPrefix = `${normalizedBase}pagefind/`;
                    if (urlPath.startsWith(pfPrefix)) {
                      const rel = decodeURIComponent(urlPath.slice(pfPrefix.length));
                      if (!rel || rel.includes('..')) return next();
                      const abs = path.resolve(distPagefindDir, rel);
                      if (!abs.startsWith(distPagefindDir) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
                        return next();
                      }
                      const ext = path.extname(abs);
                      res.setHeader('Content-Type', PAGEFIND_MIME[ext] || 'application/octet-stream');
                      res.end(fs.readFileSync(abs));
                      return;
                    }

                    return next();
                  });
                },
              },
            ],
          },
        });
      },
      'astro:build:done': async ({ dir }) => {
        const outAssetsDir = path.join(fileURLToPath(dir), 'assets');
        fs.mkdirSync(outAssetsDir, { recursive: true });
        for (const filename of collectReferencedAuthorPngs()) {
          const src = path.join(assetsDir, filename);
          if (!fs.existsSync(src)) {
            throw new Error(`缺少章节引用的作者原图：${filename}`);
          }
          fs.writeFileSync(path.join(outAssetsDir,filename),await publishedImage(filename,fs.readFileSync(src)));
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
