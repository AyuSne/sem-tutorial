// 内容保真自动门禁：使用官方 Markdown 处理器独立解析只读原稿 03-电磁透镜与扫描系统.md，
// 与 dist 静态 HTML 的作者层逐字比对纯文本、标题、374 公式源与行内/块级模式、27 张作者原图与 30 处短语锚点。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { parse } from 'node-html-parser';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { remarkCjkStrong } from '../src/publishing/remark-cjk-strong.ts';
import { remarkMathBlocks } from '../src/publishing/remark-math-blocks.ts';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = path.resolve(rootDir, '03-电磁透镜与扫描系统.md');
const distHtmlPath = path.resolve(rootDir, 'dist/chapters/03-electromagnetic-lens-and-scan/index.html');
const distAssetsDir = path.resolve(rootDir, 'dist/assets');

if (!fs.existsSync(distHtmlPath)) {
  console.error(`未找到构建输出：${distHtmlPath}，请先执行 npm run build`);
  process.exit(1);
}

const rawMd = fs.readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');

// 与转换器一致的仅格式级预处理：只把原稿单行双美元 `$$...$$` 展开为多行块级以便 remark-math 解析
const rawMdForParse = rawMd
  .split('\n')
  .flatMap((line) => {
    const m = line.match(/^([ \t]*)\$\$(.+?)\$\$([ \t]*)$/);
    if (!m) return [line];
    return ['', `${m[1]}$$`, `${m[1]}${m[2].trim()}`, `${m[1]}$$`, ''];
  })
  .join('\n');

const processor = await createMarkdownProcessor({
  remarkPlugins: [remarkMath, remarkMathBlocks, remarkCjkStrong],
  rehypePlugins: [[rehypeKatex, { strict: false, throwOnError: true }]],
});
const { code: refHtml } = await processor.render(rawMdForParse);

const normalizeText = (s) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, '').trim();

function extractAuthorMath(root) {
  const list = [];
  for (const el of root.querySelectorAll('.katex-display, .katex')) {
    if (el.classList.contains('katex') && el.parentNode?.classList?.contains('katex-display')) continue;
    const ann = el.querySelector('annotation[encoding="application/x-tex"]');
    list.push({
      display: el.classList.contains('katex-display'),
      tex: (ann?.text || '').trim(),
    });
  }
  return list;
}

// 1. 解析只读原稿参考树
const refTree = parse(refHtml);
const refMath = extractAuthorMath(refTree);
const refImages = [...rawMd.matchAll(/!\[([^\]]*)\]\(\.\/assets\/([^)]+\.png)\)/g)].map((m) => ({
  alt: m[1].trim(),
  file: m[2].trim(),
}));
const refHeadings = refTree.querySelectorAll('h1, h2, h3').map((el) => ({
  level: Number(el.tagName.slice(1)),
  text: normalizeText(el.text),
}));
refTree.querySelectorAll('.katex-display, .katex').forEach((el) => el.remove());
const refProseNorm = normalizeText(refTree.text);

// 同时从原稿原文直接计数正则公式，防止参考解析器漏式
const rawRegexMathCount = (rawMd.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g) || []).length;

// 2. 解析 dist 构建产物作者层（剔除明确标识的新增交互节点）
const distHtml = fs.readFileSync(distHtmlPath, 'utf8');
const doc = parse(distHtml);
const article = doc.querySelector('article');
if (!article) {
  console.error('静态页面缺少 <article> 节点');
  process.exit(1);
}

const authorTree = parse(article.innerHTML);
authorTree
  .querySelectorAll('[data-atlas-added], .station, .figure, astro-island, script, style, noscript')
  .forEach((el) => el.remove());

const phraseButtons = authorTree.querySelectorAll('button[data-phrase-action]');
const htmlHeadings = authorTree.querySelectorAll('h1, h2, h3').map((el) => ({
  level: Number(el.tagName.slice(1)),
  id: el.getAttribute('id') || '',
  text: normalizeText(el.text),
}));
const htmlImages = authorTree.querySelectorAll('img[data-author-figure]').map((el) => ({
  file: el.getAttribute('data-author-figure') || '',
  src: el.getAttribute('src') || '',
  alt: (el.getAttribute('alt') || '').trim(),
  width: Number(el.getAttribute('width') || 0),
  height: Number(el.getAttribute('height') || 0),
}));
const htmlMath = extractAuthorMath(authorTree);

authorTree.querySelectorAll('.katex-display, .katex').forEach((el) => el.remove());
const htmlProseRaw = authorTree.text;
const leakedDoubleAsterisk = htmlProseRaw.includes('**');
const htmlProseNorm = normalizeText(htmlProseRaw);

// 3. 断言核验
const failures = [];

if (htmlHeadings.length !== refHeadings.length) {
  failures.push(`标题数不匹配：原稿 ${refHeadings.length}，构建 ${htmlHeadings.length}`);
} else {
  for (let i = 0; i < refHeadings.length; i++) {
    if (htmlHeadings[i].level !== refHeadings[i].level || htmlHeadings[i].text !== refHeadings[i].text) {
      failures.push(`第 ${i + 1} 个标题文本或层级不一致`);
    }
    if (!htmlHeadings[i].id || /^s\d+$/.test(htmlHeadings[i].id)) {
      failures.push(`标题未赋予稳定语义锚点 ID：${htmlHeadings[i].id}`);
    }
  }
}

if (htmlImages.length !== refImages.length) {
  failures.push(`作者原图数不匹配：原稿 ${refImages.length}，构建 ${htmlImages.length}`);
} else {
  for (let i = 0; i < refImages.length; i++) {
    if (htmlImages[i].file !== refImages[i].file) {
      failures.push(`第 ${i + 1} 张原图顺序不一致：预期 ${refImages[i].file}，实际 ${htmlImages[i].file}`);
    }
    if (htmlImages[i].alt !== refImages[i].alt) {
      failures.push(`第 ${i + 1} 张原图 alt 不一致：${htmlImages[i].file}`);
    }
    if (htmlImages[i].width <= 0 || htmlImages[i].height <= 0) {
      failures.push(`第 ${i + 1} 张原图缺少真实宽高属性：${htmlImages[i].file}`);
    }
    if (!fs.existsSync(path.join(distAssetsDir, htmlImages[i].file))) {
      failures.push(`dist/assets 缺少构建原图文件：${htmlImages[i].file}`);
    }
  }
}

if (htmlMath.length !== rawRegexMathCount || htmlMath.length !== refMath.length) {
  failures.push(
    `公式数不匹配：正则基准 ${rawRegexMathCount}，参考树 ${refMath.length}，构建 ${htmlMath.length}`
  );
} else {
  for (let i = 0; i < refMath.length; i++) {
    const sameTex = refMath[i].tex.replace(/\s+/g, '') === htmlMath[i].tex.replace(/\s+/g, '');
    const sameMode = refMath[i].display === htmlMath[i].display;
    if (!sameTex || !sameMode) {
      failures.push(`第 ${i + 1} 个公式不一致：${refMath[i].tex} vs ${htmlMath[i].tex}`);
      break;
    }
  }
}

if (leakedDoubleAsterisk) {
  const sampleIdx = htmlProseRaw.indexOf('**');
  failures.push(
    `正文残留未解析双星号 **：...${htmlProseRaw.slice(Math.max(0, sampleIdx - 20), sampleIdx + 40)}...`
  );
}

if (htmlProseNorm !== refProseNorm) {
  let diffAt = 0;
  const lim = Math.min(htmlProseNorm.length, refProseNorm.length);
  while (diffAt < lim && htmlProseNorm[diffAt] === refProseNorm[diffAt]) diffAt++;
  failures.push(
    `正文纯文本在第 ${diffAt} 字处存在差异（原稿 ${refProseNorm.length} 字，构建 ${htmlProseNorm.length} 字）：\n` +
      `  原稿：${refProseNorm.slice(Math.max(0, diffAt - 20), diffAt + 40)}\n` +
      `  构建：${htmlProseNorm.slice(Math.max(0, diffAt - 20), diffAt + 40)}`
  );
}

if (phraseButtons.length !== 30) {
  failures.push(`原文短语联动锚点数不匹配：预期 30，实际 ${phraseButtons.length}`);
}

for (const id of ['lens0', 'lens1', 'lens2', 'lens3', 'condense', 'aperture3d', 'sap']) {
  if (!doc.querySelector(`#${id}`)) failures.push(`缺少三维交互站锚点 #${id}`);
}
for (const id of ['busch', 'wobble', 'distance', 'raster', 'pivot']) {
  if (!doc.querySelector(`#${id}`)) failures.push(`缺少二维图解锚点 #${id}`);
}

const report = {
  headings: htmlHeadings.length,
  mathExpressions: htmlMath.length,
  displayMath: htmlMath.filter((m) => m.display).length,
  authorImages: htmlImages.length,
  phraseActions: phraseButtons.length,
  authorChars: htmlProseNorm.length,
  leakedDoubleAsterisk,
  passed: failures.length === 0,
};

console.log(JSON.stringify(report, null, 2));
if (failures.length) {
  console.error('\n保真核验未通过：');
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
