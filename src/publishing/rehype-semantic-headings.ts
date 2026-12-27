// 为全书八篇章节标题（h1–h5）与 <details> 折叠证明写入稳定语义锚点 ID，
// 屏蔽 .katex-mathml 防止 Pagefind 重复索引数学公式，并将带「——」的主标题副标题包为 .subtitle。
import path from 'node:path';
import { visit } from 'unist-util-visit';
import {
  CHAPTER_DETAILS_SPECS,
  CHAPTER_HEADINGS,
  type ChapterHeadingSpec,
} from '../data/chapter-headings.ts';

interface MdxJsxAttribute {
  type: 'mdxJsxAttribute';
  name: string;
  value?: string | null;
}

interface HastNode {
  type: string;
  tagName?: string;
  name?: string;
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: MdxJsxAttribute[];
  children?: HastNode[];
}

interface VFileLike {
  path?: string;
  history?: string[];
}

function hasClass(node: HastNode, cls: string): boolean {
  const raw = node.properties?.className;
  if (Array.isArray(raw)) return raw.includes(cls);
  if (typeof raw === 'string') return raw.split(/\s+/).includes(cls);
  return false;
}

// 提取可读标题文本，显式跳过 .katex-mathml，防止含公式标题文本重复导致锚点匹配漂移
function extractCleanText(node: HastNode): string {
  if (node.type === 'text' && typeof node.value === 'string') return node.value;
  if (node.type === 'element' && hasClass(node, 'katex-mathml')) return '';
  if (!Array.isArray(node.children)) return '';
  return node.children.map(extractCleanText).join('');
}

function resolveChapterSlug(file?: VFileLike): string | null {
  const rawPath = file?.path || file?.history?.[0] || '';
  if (!rawPath) return null;
  const base = path.basename(rawPath).replace(/\.(mdx|md)$/i, '');
  return base in CHAPTER_HEADINGS ? base : null;
}

export function rehypeSemanticHeadings() {
  return (tree: unknown, file?: VFileLike) => {
    const slug = resolveChapterSlug(file);
    const headingTable: readonly ChapterHeadingSpec[] = slug ? CHAPTER_HEADINGS[slug] : [];
    const detailsSpecs = slug ? CHAPTER_DETAILS_SPECS[slug] || [] : [];
    const usedHeadingIdx = new Set<number>();
    let fallbackIndex = 0;

    visit(tree as never, (node: HastNode) => {
      // 1. 屏蔽 KaTeX 隐藏 MathML 层，防止全文检索把公式索引两次
      if (node.type === 'element' && hasClass(node, 'katex-mathml')) {
        node.properties = node.properties || {};
        node.properties['data-pagefind-ignore'] = 'all';
        return;
      }

      // 2. 为 <details> 折叠证明赋予稳定语义 ID（同时兼容标准 HAST element 与 MDX mdxJsxFlowElement）
      const isHtmlDetails = node.type === 'element' && node.tagName === 'details';
      const isMdxDetails = node.type === 'mdxJsxFlowElement' && node.name === 'details';
      if ((isHtmlDetails || isMdxDetails) && detailsSpecs.length) {
        const text = extractCleanText(node);
        const spec = detailsSpecs.find((d) => text.includes(d.summaryMatch));
        if (spec) {
          if (isHtmlDetails) {
            node.properties = node.properties || {};
            if (!node.properties.id) node.properties.id = spec.id;
          } else {
            node.attributes = node.attributes || [];
            if (!node.attributes.some((a) => a.name === 'id')) {
              node.attributes.push({ type: 'mdxJsxAttribute', name: 'id', value: spec.id });
            }
          }
        }
        return;
      }

      // 3. 为 h1–h5 赋予稳定语义锚点 ID
      if (node.type !== 'element' || !node.tagName || !/^h[1-5]$/.test(node.tagName)) return;
      const level = Number(node.tagName[1]);
      const text = extractCleanText(node).trim();

      const matchedIdx = headingTable.findIndex(
        (h, idx) => !usedHeadingIdx.has(idx) && h.level === level && text.includes(h.matchText)
      );

      node.properties = node.properties || {};
      if (matchedIdx >= 0) {
        usedHeadingIdx.add(matchedIdx);
        node.properties.id = headingTable[matchedIdx].id;
      } else if (!node.properties.id) {
        node.properties.id = `sec-${fallbackIndex++}`;
      }

      // 4. H1 破折号副标题排版分行（仅样式包裹，文本与标点一字不动）
      if (node.tagName === 'h1' && Array.isArray(node.children)) {
        const nextChildren: HastNode[] = [];
        for (const child of node.children) {
          if (child.type === 'text' && typeof child.value === 'string' && child.value.includes('——')) {
            const idx = child.value.indexOf('——');
            const lead = child.value.slice(0, idx);
            const sub = child.value.slice(idx);
            if (lead) nextChildren.push({ type: 'text', value: lead });
            nextChildren.push({
              type: 'element',
              tagName: 'span',
              properties: { className: ['subtitle'] },
              children: [{ type: 'text', value: sub }],
            });
          } else {
            nextChildren.push(child);
          }
        }
        node.children = nextChildren;
      }
    });
  };
}
