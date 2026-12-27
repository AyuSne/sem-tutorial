// 构建期把作者原稿中的 ./assets/*.png 解析为带 BASE_URL 的路径，并从 PNG 文件头注入真实宽高与可访问属性。
import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';

interface HastElement {
  type: 'element';
  tagName: string;
  properties?: Record<string, unknown>;
  children?: unknown[];
}

export interface RehypeChapterAssetsOptions {
  assetsDir: string;
  baseUrl?: string;
}

function readPngSize(filePath: string): { width: number; height: number } | null {
  if (!fs.existsSync(filePath)) return null;
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    // PNG signature check
    if (buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) return null;
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  } finally {
    fs.closeSync(fd);
  }
}

export function rehypeChapterAssets(options: RehypeChapterAssetsOptions) {
  const base = (options.baseUrl || '/').endsWith('/')
    ? options.baseUrl || '/'
    : `${options.baseUrl}/`;

  return (tree: unknown) => {
    visit(tree as never, 'element', (node: HastElement) => {
      if (node.tagName !== 'img' || !node.properties) return;
      const src = typeof node.properties.src === 'string' ? node.properties.src : '';
      const match = src.match(/^(?:\.\.?\/)*assets\/(.+\.png)$/);
      if (!match) return;

      const filename = match[1];
      const absPath = path.join(options.assetsDir, filename);
      const dims = readPngSize(absPath);

      node.properties.src = `${base}assets/${filename}`;
      node.properties.loading = 'lazy';
      node.properties.decoding = 'async';
      node.properties.tabIndex = 0;
      node.properties.role = 'button';
      node.properties['data-author-figure'] = filename;
      if (dims) {
        node.properties.width = dims.width;
        node.properties.height = dims.height;
      }
    });
  };
}
