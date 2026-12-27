// 配合 remark-math，确保原稿中单行双美元 `$$...$$`（含列表项内缩进公式）始终按块级数学（displayMode）输出。
import { visit } from 'unist-util-visit';

interface MdNode {
  type: string;
  value?: string;
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
    hChildren?: unknown[];
    [key: string]: unknown;
  };
  children?: MdNode[];
}

export function remarkMathBlocks() {
  return (tree: MdNode) => {
    visit(tree, 'paragraph', (node: MdNode, index: number | undefined, parent: MdNode | undefined) => {
      if (!parent || index === undefined || !Array.isArray(node.children) || node.children.length !== 1) return;
      const only = node.children[0];
      if (only.type !== 'inlineMath') return;
      const classes = only.data?.hProperties?.className;
      const isDouble = Array.isArray(classes) && classes.includes('math-display');
      if (!isDouble) return;

      parent.children![index] = {
        type: 'math',
        value: only.value ?? '',
        data: {
          hName: 'pre',
          hChildren: [
            {
              type: 'element',
              tagName: 'code',
              properties: { className: ['language-math', 'math-display'] },
              children: [{ type: 'text', value: only.value ?? '' }],
            },
          ],
        },
      };
    });
  };
}
