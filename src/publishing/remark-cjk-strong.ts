// 修复 CommonMark 对中文标点（如「」、（）、“”）紧邻 ** 或 * 时无法形成右/左定界符的问题。
// 在 MDAST 中把同一行内跨 text / inlineMath / mdxJsxTextElement 的成对 **...** 与 *...* 还原为 strong / emphasis 节点。
import { visit } from 'unist-util-visit';

interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  [key: string]: unknown;
}

const SKIP_PARENT_TYPES = new Set(['code', 'inlineCode', 'math', 'inlineMath', 'html']);

function repairDelimited(children: MdNode[], marker: '**' | '*', nodeType: 'strong' | 'emphasis'): MdNode[] {
  // 把每个 text 节点按 marker 切成交替片段，保持非 text 节点原样。
  interface Token {
    kind: 'marker' | 'node';
    node?: MdNode;
  }

  const tokens: Token[] = [];
  for (const child of children) {
    if (child.type !== 'text' || typeof child.value !== 'string' || !child.value.includes(marker)) {
      tokens.push({ kind: 'node', node: child });
      continue;
    }

    const text = child.value;
    let cursor = 0;
    while (cursor < text.length) {
      const idx = text.indexOf(marker, cursor);
      if (idx === -1) {
        const tail = text.slice(cursor);
        if (tail) tokens.push({ kind: 'node', node: { type: 'text', value: tail } });
        break;
      }
      // 单星号处理时跳过双星号 **
      if (marker === '*' && text[idx + 1] === '*') {
        const nextEnd = idx + 2;
        const chunk = text.slice(cursor, nextEnd);
        if (chunk) tokens.push({ kind: 'node', node: { type: 'text', value: chunk } });
        cursor = nextEnd;
        continue;
      }
      if (idx > cursor) {
        tokens.push({ kind: 'node', node: { type: 'text', value: text.slice(cursor, idx) } });
      }
      tokens.push({ kind: 'marker' });
      cursor = idx + marker.length;
    }
  }

  // 快速路径：少于 2 个定界符无需重写
  const markerIndices: number[] = [];
  tokens.forEach((tok, idx) => {
    if (tok.kind === 'marker') markerIndices.push(idx);
  });
  if (markerIndices.length < 2) return children;

  const out: MdNode[] = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.kind === 'node') {
      out.push(tok.node!);
      i++;
      continue;
    }
    // 查找下一个成对的闭合 marker（不允许跨越空内容）
    let close = -1;
    for (let j = i + 1; j < tokens.length; j++) {
      if (tokens[j].kind === 'marker') {
        close = j;
        break;
      }
    }
    if (close > i + 1) {
      const innerNodes: MdNode[] = [];
      for (let k = i + 1; k < close; k++) {
        if (tokens[k].kind === 'node' && tokens[k].node) {
          innerNodes.push(tokens[k].node!);
        }
      }
      if (innerNodes.length > 0) {
        out.push({ type: nodeType, children: innerNodes });
        i = close + 1;
        continue;
      }
    }
    // 无法成对时保留原文字面量，避免丢字
    out.push({ type: 'text', value: marker });
    i++;
  }

  // 合并相邻的 text 节点
  const merged: MdNode[] = [];
  for (const node of out) {
    const prev = merged[merged.length - 1];
    if (node.type === 'text' && prev?.type === 'text') {
      prev.value = `${prev.value ?? ''}${node.value ?? ''}`;
    } else {
      merged.push(node);
    }
  }
  return merged;
}

export function remarkCjkStrong() {
  return (tree: MdNode) => {
    visit(tree, (node: MdNode) => {
      if (!Array.isArray(node.children) || SKIP_PARENT_TYPES.has(node.type)) return;
      node.children = repairDelimited(node.children, '**', 'strong');
      node.children = repairDelimited(node.children, '*', 'emphasis');
    });
  };
}
