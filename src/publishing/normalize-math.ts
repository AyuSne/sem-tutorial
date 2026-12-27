// 仅格式级预处理：将原稿中单行双美元 `$$...$$`（含列表项缩进与引用块 `>` 前缀）
// 展开为多行块级公式，保留缩进、引用前缀与原数学表达式一字不改，供 remark-math 准确识别为 displayMode。
export function normalizeSingleLineDisplayMath(rawMarkdown: string): string {
  const lines = rawMarkdown.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];

  for (const line of lines) {
    const match = line.match(/^([ \t]*(?:>[ \t]*)?)\$\$(.+?)\$\$([ \t]*)$/);
    if (!match) {
      out.push(line);
      continue;
    }

    const prefix = match[1];
    const expr = match[2].trim();
    const isBlockquote = prefix.includes('>');
    const separator = isBlockquote ? prefix.replace(/[ \t]+$/, '') : '';

    out.push(separator, `${prefix}$$`, `${prefix}${expr}`, `${prefix}$$`, separator);
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
