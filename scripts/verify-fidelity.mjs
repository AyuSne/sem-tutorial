// 全书 8 篇自动化内容保真与引用完整性门禁：
// 独立解析根目录 8 篇只读原稿，与 dist 静态产物作者层逐篇逐字比对：
// 1) 纯文本、0 处残留 ** / *、h1–h5 全部 188 处稳定语义锚点；
// 2) 2,237 个 KaTeX 公式源（含 161 处块级公式、第四篇引用块公式与第八篇缩进公式）；
// 3) 全书 124 张作者原图顺序/alt/宽高及 dist/assets 精准文件集（零漏图、零多拷未引用图或 .excalidraw.md）；
// 4) 全书 26 张表格单元格、第八篇 <details><summary> 折叠证明与带圈序号；
// 5) 第三篇 42 短语锚点与 12 处交互站/图解锚点不退化；
// 6) 类型化核心术语库 Zod 校验 + 全部跨章锚点与 insideDetails 真实 DOM 存在性 + Pagefind 索引产出。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { outputDir } from './site-paths.mjs';
import { readingEdition, publishedImage } from '../src/publishing/chapter07.mjs';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { parse } from 'node-html-parser';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import {
  CHAPTER_CATALOG,
  CHAPTER_DETAILS_SPECS,
  CHAPTER_HEADINGS,
} from '../src/data/catalog.ts';
import { CORE_GLOSSARY } from '../src/data/glossary.ts';
import { validateGlossaryIntegrity } from '../src/data/glossary-schema.ts';
import { normalizeSingleLineDisplayMath } from '../src/publishing/normalize-math.ts';
import { remarkCjkStrong } from '../src/publishing/remark-cjk-strong.ts';
import { remarkMathBlocks } from '../src/publishing/remark-math-blocks.ts';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const distDir = path.resolve(rootDir, outputDir);
const distAssetsDir = path.resolve(distDir, 'assets');

const processor = await createMarkdownProcessor({
  remarkPlugins: [remarkMath, remarkMathBlocks, remarkCjkStrong],
  rehypePlugins: [[rehypeKatex, { strict: false, throwOnError: true }]],
});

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

function extractHeadingTextWithoutMathMl(el) {
  const clone = parse(el.innerHTML);
  clone.querySelectorAll('.katex-mathml').forEach((n) => n.remove());
  return normalizeText(clone.text);
}

function extractTables(root) {
  return root.querySelectorAll('table').map((tbl) =>
    tbl.querySelectorAll('tr').map((tr) =>
      tr.querySelectorAll('th, td').map((cell) => {
        const clone = parse(cell.innerHTML);
        clone.querySelectorAll('.katex-display, .katex').forEach((n) => n.remove());
        return normalizeText(clone.text);
      })
    )
  );
}

function extractCircledNumerals(text) {
  return (text.match(/[\u2460-\u2473]/g) || []).join('');
}

const failures = [];
const chapterReports = [];
const referencedPngs = new Set();
const chapterDocs = new Map();

for (const meta of CHAPTER_CATALOG) {
  const sourcePath = path.resolve(rootDir, meta.sourceFile);
  const distHtmlPath = path.resolve(distDir, 'chapters', meta.slug, 'index.html');

  if (!fs.existsSync(sourcePath)) {
    failures.push(`[${meta.slug}] 缺少只读原稿：${sourcePath}`);
    continue;
  }
  if (!fs.existsSync(distHtmlPath)) {
    failures.push(`[${meta.slug}] 缺少静态构建产物：${distHtmlPath}`);
    continue;
  }

  const rawMd = fs.readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
  const rawMdForParse = normalizeSingleLineDisplayMath(meta.number===7 ? readingEdition(rawMd) : rawMd);
  const { code: refHtml } = await processor.render(rawMdForParse);

  // 1. 解析只读原稿参考树
  const refTree = parse(refHtml);
  const refMath = extractAuthorMath(refTree);
  const refImages = [...rawMd.matchAll(/!\[([^\]]*)\]\(\.\/assets\/([^)]+\.png)\)/g)].map((m) => ({
    alt: m[1].trim(),
    file: m[2].trim(),
  }));
  refImages.forEach((img) => referencedPngs.add(img.file));

  const refHeadings = refTree.querySelectorAll('h1, h2, h3, h4, h5').map((el) => ({
    level: Number(el.tagName.slice(1)),
    text: extractHeadingTextWithoutMathMl(el),
  }));
  const refTables = extractTables(refTree);
  const refDetails = refTree.querySelectorAll('details').map((d) => ({
    summary: normalizeText(d.querySelector('summary')?.text || ''),
  }));

  refTree.querySelectorAll('.katex-display, .katex').forEach((el) => el.remove());
  const refProseNorm = normalizeText(refTree.text);
  const refCircledProse = extractCircledNumerals(refProseNorm);
  const refCircledMath = extractCircledNumerals(refMath.map((m) => m.tex).join(''));
  const rawRegexMathCount = (rawMd.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g) || []).length;

  // 2. 解析 dist 构建产物作者层
  const distHtml = fs.readFileSync(distHtmlPath, 'utf8');
  const doc = parse(distHtml);
  chapterDocs.set(meta.slug, doc);

  const article = doc.querySelector('article');
  if (meta.number===7 && /Agent|自动化控制/i.test(doc.textContent.replace(/\s+/g,''))) {
    const visible=parse(distHtml);
    visible.querySelectorAll('script,style').forEach(node=>node.remove());
    if (/Agent|自动化控制/i.test(visible.textContent)) failures.push('第七篇出版文字超出授权范围');
  }
  if (!article) {
    failures.push(`[${meta.slug}] 静态页面缺少 <article> 节点`);
    continue;
  }

  if ([1,2,4,5,6,7].includes(meta.number)) {
    const specs = {
      7: { paths: ['vacuum', 'charge', 'motion', 'surface', 'diagnosis'], expected: 19 },
      2: { paths: ["assembly","barrier","wehnelt","anodes","origin","compare"], expected: 28 },
      1: { paths: ['scale','room','birth','relief','zoom'], expected: 19 },
      4: { paths: ['spot', 'offaxis', 'tradeoff', 'deceleration'], expected: 22 },
      5: { paths: ['transport', 'chamber', 'contrast', 'counting'], expected: 16 },
      6: { paths: ['resolution', 'sampling', 'scan', 'budget', 'metrology'], expected: 18 },
    }[meta.number];
    const { paths, expected } = specs;
    const prefix = 'ch0' + meta.number;
    const ignored = '[data-atlas-added][data-pagefind-ignore="all"]';
    for (const kind of paths) {
      const id = prefix + '-' + kind + '-lab';
      if (!fs.existsSync(path.join(distDir, 'images', prefix, kind + '.png')))
        failures.push('降级图未打包 ' + kind);
      if (
        article.querySelectorAll('#' + id).length !== 1 ||
        !article.querySelector('#' + id + ignored + ' .l5-fallback img') ||
        !doc.querySelector('aside a[href="#' + id + '"]')
      )
        failures.push('实验或降级入口异常 ' + id);
    }
    const actions = article.querySelectorAll('button[data-lab-action]' + ignored);
    if (
      actions.length !== expected ||
      new Set(actions.map((a) => a.getAttribute('data-lab-action'))).size !== expected
    )
      failures.push(prefix + ' 短语联动缺失或重复');
  }
  const authorTree = parse(article.innerHTML);
  authorTree
    .querySelectorAll('[data-atlas-added], .station, .figure, astro-island, script, style, noscript')
    .forEach((el) => el.remove());

  const htmlHeadings = authorTree.querySelectorAll('h1, h2, h3, h4, h5').map((el) => ({
    level: Number(el.tagName.slice(1)),
    id: el.getAttribute('id') || '',
    text: extractHeadingTextWithoutMathMl(el),
  }));
  const htmlImages = authorTree.querySelectorAll('img[data-author-figure]').map((el) => ({
    file: el.getAttribute('data-author-figure') || '',
    src: el.getAttribute('src') || '',
    alt: (el.getAttribute('alt') || '').trim(),
    width: Number(el.getAttribute('width') || 0),
    height: Number(el.getAttribute('height') || 0),
  }));
  const htmlMath = extractAuthorMath(authorTree);
  const htmlTables = extractTables(authorTree);
  const htmlDetails = authorTree.querySelectorAll('details').map((d) => ({
    id: d.getAttribute('id') || '',
    summary: normalizeText(d.querySelector('summary')?.text || ''),
  }));

  // 确认 KaTeX 隐藏 MathML 层已挂 data-pagefind-ignore="all"，避免重复全文索引
  const mathmlNodes = authorTree.querySelectorAll('.katex-mathml');
  const unignoredMathMl = mathmlNodes.filter((n) => n.getAttribute('data-pagefind-ignore') !== 'all');
  if (unignoredMathMl.length > 0) {
    failures.push(`[${meta.slug}] 有 ${unignoredMathMl.length} 处 .katex-mathml 缺少 data-pagefind-ignore="all"`);
  }

  const phraseButtons = authorTree.querySelectorAll('button[data-phrase-action]');

  authorTree.querySelectorAll('.katex-display, .katex').forEach((el) => el.remove());
  const htmlProseRaw = authorTree.text;
  const leakedDoubleAsterisk = htmlProseRaw.includes('**');
  const leakedSingleAsterisk = /(^|[^*])\*([^*]|$)/.test(htmlProseRaw);
  const htmlProseNorm = normalizeText(htmlProseRaw);
  const htmlCircledProse = extractCircledNumerals(htmlProseNorm);
  const htmlCircledMath = extractCircledNumerals(htmlMath.map((m) => m.tex).join(''));

  // 3. 逐篇断言
  const expectedHeadings = CHAPTER_HEADINGS[meta.slug] || [];
  if (htmlHeadings.length !== refHeadings.length || htmlHeadings.length !== expectedHeadings.length) {
    failures.push(
      `[${meta.slug}] 标题数不匹配：原稿 ${refHeadings.length}，注册表 ${expectedHeadings.length}，构建 ${htmlHeadings.length}`
    );
  } else {
    const seenIds = new Set();
    for (let i = 0; i < refHeadings.length; i++) {
      if (htmlHeadings[i].level !== refHeadings[i].level || htmlHeadings[i].text !== refHeadings[i].text) {
        failures.push(
          `[${meta.slug}] 第 ${i + 1} 个标题文本或层级不一致：预期 H${refHeadings[i].level}「${refHeadings[i].text}」，实际 H${htmlHeadings[i].level}「${htmlHeadings[i].text}」`
        );
      }
      const id = htmlHeadings[i].id;
      if (!id || /^(?:s|sec-)\d+$/.test(id)) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 个标题未赋予稳定语义锚点 ID：${id}`);
      }
      if (id !== expectedHeadings[i].id) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 个标题 ID 与注册表不一致：预期 ${expectedHeadings[i].id}，实际 ${id}`);
      }
      if (seenIds.has(id)) {
        failures.push(`[${meta.slug}] 标题 ID 重复：${id}`);
      }
      seenIds.add(id);
    }
  }

  if (htmlImages.length !== refImages.length) {
    failures.push(`[${meta.slug}] 作者原图数不匹配：原稿 ${refImages.length}，构建 ${htmlImages.length}`);
  } else {
    for (let i = 0; i < refImages.length; i++) {
      if (htmlImages[i].file !== refImages[i].file) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 张原图顺序不一致：预期 ${refImages[i].file}，实际 ${htmlImages[i].file}`);
      }
      if (htmlImages[i].alt !== refImages[i].alt) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 张原图 alt 不一致：${htmlImages[i].file}`);
      }
      if (htmlImages[i].width <= 0 || htmlImages[i].height <= 0) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 张原图缺少真实宽高属性：${htmlImages[i].file}`);
      }
      if (!fs.existsSync(path.join(distAssetsDir, htmlImages[i].file))) {
        failures.push(`[${meta.slug}] dist/assets 缺少构建原图文件：${htmlImages[i].file}`);
      } else {
        const filename=htmlImages[i].file;
        const image=await publishedImage(filename,fs.readFileSync(path.join(rootDir,'assets',filename)));
        if(!image.equals(fs.readFileSync(path.join(distAssetsDir,filename)))) failures.push('出版配图与授权版本不符 '+filename);
      }
    }
  }

  if (htmlMath.length !== rawRegexMathCount || htmlMath.length !== refMath.length) {
    failures.push(
      `[${meta.slug}] 公式数不匹配：正则基准 ${rawRegexMathCount}，参考树 ${refMath.length}，构建 ${htmlMath.length}`
    );
  } else {
    for (let i = 0; i < refMath.length; i++) {
      const sameTex = refMath[i].tex.replace(/\s+/g, '') === htmlMath[i].tex.replace(/\s+/g, '');
      const sameMode = refMath[i].display === htmlMath[i].display;
      if (!sameTex || !sameMode) {
        failures.push(
          `[${meta.slug}] 第 ${i + 1} 个公式不一致（display ${refMath[i].display} vs ${htmlMath[i].display}）：${refMath[i].tex} vs ${htmlMath[i].tex}`
        );
        break;
      }
    }
  }

  if (JSON.stringify(htmlTables) !== JSON.stringify(refTables)) {
    failures.push(
      `[${meta.slug}] 表格结构或单元格内容与原稿不一致（原稿 ${refTables.length} 表，构建 ${htmlTables.length} 表）`
    );
  }

  if (htmlDetails.length !== refDetails.length) {
    failures.push(`[${meta.slug}] <details> 折叠块数量不一致：原稿 ${refDetails.length}，构建 ${htmlDetails.length}`);
  } else {
    const detailsSpecs = CHAPTER_DETAILS_SPECS[meta.slug] || [];
    for (let i = 0; i < refDetails.length; i++) {
      if (htmlDetails[i].summary !== refDetails[i].summary) {
        failures.push(`[${meta.slug}] 第 ${i + 1} 个 <details><summary> 文本不一致`);
      }
      if (detailsSpecs[i] && htmlDetails[i].id !== detailsSpecs[i].id) {
        failures.push(
          `[${meta.slug}] 第 ${i + 1} 个 <details> 语义 ID 不一致：预期 ${detailsSpecs[i].id}，实际 ${htmlDetails[i].id}`
        );
      }
    }
  }

  if (htmlCircledProse !== refCircledProse || htmlCircledMath !== refCircledMath) {
    failures.push(
      `[${meta.slug}] 带圈序号核对不一致：正文(${refCircledProse.length} vs ${htmlCircledProse.length}) 公式(${refCircledMath.length} vs ${htmlCircledMath.length})`
    );
  }

  if (leakedDoubleAsterisk) {
    const sampleIdx = htmlProseRaw.indexOf('**');
    failures.push(
      `[${meta.slug}] 正文残留未解析双星号 **：...${htmlProseRaw.slice(Math.max(0, sampleIdx - 20), sampleIdx + 40)}...`
    );
  }
  if (leakedSingleAsterisk) {
    failures.push(`[${meta.slug}] 正文残留未解析单星号 *`);
  }

  if (htmlProseNorm !== refProseNorm) {
    let diffAt = 0;
    const lim = Math.min(htmlProseNorm.length, refProseNorm.length);
    while (diffAt < lim && htmlProseNorm[diffAt] === refProseNorm[diffAt]) diffAt++;
    failures.push(
      `[${meta.slug}] 正文纯文本在第 ${diffAt} 字处存在差异（原稿 ${refProseNorm.length} 字，构建 ${htmlProseNorm.length} 字）：\n` +
        `  原稿：${refProseNorm.slice(Math.max(0, diffAt - 20), diffAt + 40)}\n` +
        `  构建：${htmlProseNorm.slice(Math.max(0, diffAt - 20), diffAt + 40)}`
    );
  }

  // 第三篇交互锚点专项回归
  if (meta.number === 3) {
    if (phraseButtons.length !== 42) {
      failures.push(`[${meta.slug}] 原文短语联动锚点数不匹配：预期 42，实际 ${phraseButtons.length}`);
    }
    for (const id of ['lens0', 'lens1', 'lens2', 'lens3', 'condense', 'aperture3d', 'sap', 'pivot']) {
      if (!doc.querySelector(`#${id}`)) failures.push(`[${meta.slug}] 缺少三维交互站锚点 #${id}`);
    }
    for (const id of ['busch', 'wobble', 'distance', 'raster']) {
      if (!doc.querySelector(`#${id}`)) failures.push(`[${meta.slug}] 缺少二维图解锚点 #${id}`);
    }
  }

  chapterReports.push({
    chapter: meta.number,
    slug: meta.slug,
    headings: htmlHeadings.length,
    math: htmlMath.length,
    displayMath: htmlMath.filter((m) => m.display).length,
    images: htmlImages.length,
    tables: htmlTables.length,
    details: htmlDetails.length,
    circled: htmlCircledProse.length + htmlCircledMath.length,
    chars: htmlProseNorm.length,
  });
}

// 4. 全书 124 张作者原图精确文件集校验（防止漏拷、多拷未引用图或泄露 .excalidraw.md）
if (referencedPngs.size !== 124) {
  failures.push(`全书引用独立 PNG 总数不匹配：预期 124，实际 ${referencedPngs.size}`);
}
if (!fs.existsSync(distAssetsDir)) {
  failures.push(`缺少构建原图目录：${distAssetsDir}`);
} else {
  const actualDistAssets = fs.readdirSync(distAssetsDir).sort();
  const expectedDistAssets = [...referencedPngs].sort();
  if (actualDistAssets.length !== expectedDistAssets.length) {
    failures.push(`dist/assets 文件数不匹配：预期 ${expectedDistAssets.length}，实际 ${actualDistAssets.length}`);
  }
  const leakedNonPng = actualDistAssets.filter((f) => !f.endsWith('.png'));
  if (leakedNonPng.length) {
    failures.push(`dist/assets 泄露非 PNG 文件：${leakedNonPng.join(', ')}`);
  }
  for (const f of expectedDistAssets) {
    if (!actualDistAssets.includes(f)) failures.push(`dist/assets 缺少文件：${f}`);
  }
  for (const f of actualDistAssets) {
    if (!referencedPngs.has(f)) failures.push(`dist/assets 多余未引用文件：${f}`);
  }
}

// 5. 类型化核心术语库 Zod 校验 + 全量跨章锚点与 insideDetails DOM 存在性校验
const glossaryCheck = validateGlossaryIntegrity();
if (!glossaryCheck.ok) {
  for (const err of glossaryCheck.errors) failures.push(`[glossary] ${err}`);
}
let verifiedTermTargets = 0;
for (const term of CORE_GLOSSARY) {
  const targets = [term.primary, ...term.related];
  for (const target of targets) {
    const doc = chapterDocs.get(target.slug);
    if (!doc) {
      failures.push(`[glossary:${term.id}] 目标章节未构建：${target.slug}`);
      continue;
    }
    const el = doc.querySelector(`#${target.anchor}`);
    if (!el) {
      failures.push(`[glossary:${term.id}] 悬空锚点：${target.slug}#${target.anchor}`);
      continue;
    }
    const actuallyInDetails = el.tagName === 'DETAILS' || !!el.closest('details');
    if (Boolean(target.insideDetails) !== actuallyInDetails) {
      failures.push(
        `[glossary:${term.id}] insideDetails 标记与真实 DOM 不一致：${target.slug}#${target.anchor}（标注 ${Boolean(target.insideDetails)}，实际 ${actuallyInDetails}）`
      );
    }
    verifiedTermTargets++;
  }
}

// 6. 检查 Pagefind 静态中文全文索引与术语索引页产出
const pagefindJs = path.resolve(distDir, 'pagefind/pagefind.js');
if (!fs.existsSync(pagefindJs)) {
  failures.push(`缺少 Pagefind 全文检索产物：${pagefindJs}（请执行 npm run index:search）`);
}
const glossaryHtml = path.resolve(distDir, 'glossary/index.html');
if (!fs.existsSync(glossaryHtml)) {
  failures.push(`缺少术语索引静态页：${glossaryHtml}`);
}

const totals = {
  chapters: chapterReports.length,
  headings: chapterReports.reduce((s, r) => s + r.headings, 0),
  math: chapterReports.reduce((s, r) => s + r.math, 0),
  displayMath: chapterReports.reduce((s, r) => s + r.displayMath, 0),
  images: chapterReports.reduce((s, r) => s + r.images, 0),
  distinctDistAssets: referencedPngs.size,
  tables: chapterReports.reduce((s, r) => s + r.tables, 0),
  details: chapterReports.reduce((s, r) => s + r.details, 0),
  circled: chapterReports.reduce((s, r) => s + r.circled, 0),
  authorChars: chapterReports.reduce((s, r) => s + r.chars, 0),
  glossaryTerms: CORE_GLOSSARY.length,
  verifiedTermTargets,
  passed: failures.length === 0,
};

console.log(JSON.stringify({ totals, chapters: chapterReports }, null, 2));
if (failures.length) {
  console.error('\n全书内容保真与引用完整性核验未通过：');
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
