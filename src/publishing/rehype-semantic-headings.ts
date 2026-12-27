// 为章节标题写入稳定语义锚点 ID，并将第三篇主标题破折号副标题包为 .subtitle 保持原文一字不动。
import { toString as hastToString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { CH03_HEADINGS } from '../data/catalog';

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

export function rehypeSemanticHeadings() {
  return (tree: unknown) => {
    let fallbackIndex = 0;
    visit(tree as never, 'element', (node: HastNode) => {
      if (!node.tagName || !/^h[1-4]$/.test(node.tagName)) return;
      const level = Number(node.tagName[1]);
      const text = hastToString(node as never).trim();
      const matched = CH03_HEADINGS.find((h) => h.level === level && text.includes(h.matchText));

      node.properties = node.properties || {};
      if (matched) {
        node.properties.id = matched.id;
      } else if (!node.properties.id) {
        node.properties.id = `sec-${fallbackIndex++}`;
      }

      // 第三篇 H1 副标题排版分行（仅样式包裹，文本与标点一字不动）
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
