// 从只读作者原稿生成可维护的 MDX 工作稿，不修改原稿一个字。
// 支持单章（如 `node scripts/convert-chapter.mjs 08`）或全书（`--all`）。
// 处理：单行/缩进/引用块内 `$$...$$` 块级规范化；第三篇保留 8 三维站、4 二维图、宽屏并读与 42 处短语锚定。
import { enhanceChapter02 } from './enhance-chapter02.mjs';
import { enhanceChapter01 } from './enhance-chapter01.mjs';
import { enhanceChapter04 } from './enhance-chapter04.mjs';
import { enhanceChapter05 } from './enhance-chapter05.mjs';
import { enhanceChapter06 } from './enhance-chapter06.mjs';
import { readingEdition } from '../src/publishing/chapter07.mjs';
import { enhanceChapter07 } from './enhance-chapter07.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHAPTER_CATALOG } from '../src/data/catalog.ts';
import { normalizeSingleLineDisplayMath } from '../src/publishing/normalize-math.ts';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const chaptersOutDir = path.resolve(rootDir, 'src/content/chapters');

function replaceOnce(text, needle, replacement, label) {
  const idx = text.indexOf(needle);
  if (idx < 0) {
    throw new Error(`转换第三篇失败：未找到锚点 [${label}] -> ${needle}`);
  }
  return text.slice(0, idx) + replacement + text.slice(idx + needle.length);
}

function insertBeforeLineContaining(text, marker, block, label) {
  const idx = text.indexOf(marker);
  if (idx < 0) {
    throw new Error(`转换第三篇失败：未找到插图/标题锚点 [${label}] -> ${marker}`);
  }
  const lineStart = text.lastIndexOf('\n', idx) + 1;
  return text.slice(0, lineStart) + block + '\n\n' + text.slice(lineStart);
}

function insertAfterLineContaining(text, marker, block, label) {
  const idx = text.indexOf(marker);
  if (idx < 0) {
    throw new Error(`转换第三篇失败：未找到行后锚点 [${label}] -> ${marker}`);
  }
  const lineEnd = text.indexOf('\n', idx);
  const pos = lineEnd < 0 ? text.length : lineEnd;
  return text.slice(0, pos) + '\n\n' + block + text.slice(pos);
}

function enhanceChapter03(initialMdx) {
  let mdx = initialMdx;

  // 插入 8 个三维交互站与 4 个二维教学图解（位置严格对齐第三篇精修基准）
  mdx = insertAfterLineContaining(
    mdx,
    '# 第三阶段：怎么把电子束「捏细」并「满场挪动」？——电磁透镜与扫描系统',
    '<StationWorkbench client:idle id="lens0" kind="lens" seed={0} still="images/ch03/still0.png" label="电磁透镜三维结构交互图" />',
    'lens0'
  );

  mdx = insertBeforeLineContaining(
    mdx,
    'fig03_02_',
    '<StationWorkbench client:idle id="lens1" kind="lens" seed={1} still="images/ch03/still1.png" label="电磁透镜磁场探针交互图" />',
    'lens1'
  );

  // 第二节 4 步列表与 #lens2 组成宽屏并读（原列表内容一字不改）
  {
    const listStartMarker = '1. **第一步（进门先转圈）**';
    const figMarker = '![三步螺旋聚焦';
    const startIdx = mdx.indexOf(listStartMarker);
    const figIdx = mdx.indexOf(figMarker);
    if (startIdx < 0 || figIdx < 0 || figIdx <= startIdx) {
      throw new Error('转换第三篇失败：无法定位第二节四步列表与 lens2 并读区块');
    }
    const listBlock = mdx.slice(startIdx, figIdx).trimEnd();
    const wrapped = `<SingleElectronNarrative>\n\n${listBlock}\n\n<StationWorkbench client:idle id="lens2" kind="lens" seed={2} still="images/ch03/still2.png" label="单电子受力三维交互图" />\n\n</SingleElectronNarrative>\n\n`;
    mdx = mdx.slice(0, startIdx) + wrapped + mdx.slice(figIdx);
  }

  mdx = insertBeforeLineContaining(
    mdx,
    'fig03_04b_',
    '<StationWorkbench client:idle id="lens3" kind="lens" seed={3} still="images/ch03/still3.png" label="电磁透镜聚焦与球差交互图" />',
    'lens3'
  );

  mdx = insertBeforeLineContaining(mdx, '这个关系直接解释', '<BuschFigure client:visible />', 'busch');

  mdx = insertBeforeLineContaining(
    mdx,
    '### 2. 物镜光阑（Objective Aperture）',
    '<StationWorkbench client:idle id="condense" kind="condense" seed={4} still="images/ch03/still4.png" label="两级聚光镜三维装配与缩倍交互图" />',
    'condense'
  );

  mdx = insertBeforeLineContaining(
    mdx,
    'fig03_08_',
    '<StationWorkbench client:idle id="aperture3d" kind="aperture" seed={5} still="images/ch03/still5.png" label="物镜光阑与双级对中线圈三维交互图" />',
    'aperture3d'
  );

  mdx = insertBeforeLineContaining(mdx, 'fig03_09b_', '<WobbleFigure client:visible />', 'wobble');

  mdx = insertBeforeLineContaining(
    mdx,
    'fig03_09d_',
    '<StationWorkbench client:idle id="sap" kind="selector" seed={6} still="images/ch03/still6.png" label="三级与四级偏转选孔三维交互图" />',
    'sap'
  );

  mdx = insertBeforeLineContaining(mdx, 'fig03_12_wd', '<WorkingDistanceFigure client:visible />', 'distance');

  mdx = insertBeforeLineContaining(mdx, '### 2. 为什么必须用「双偏转', '<RasterScanFigure client:visible />', 'raster');

  mdx = insertBeforeLineContaining(mdx, 'fig03_14_', '<StationWorkbench client:idle id="pivot" kind="scan" seed={7} still="images/ch03/still7.png" label="扫描线圈、双偏转支点与逐行扫描三维实验" />', 'pivot');

  // 42 处原文短语语义锚定（仅包裹原短语，不增删改原句任何一个字）
  const phraseBindings = [
    ['环形通电线圈', 'tour', '0:0', '在三维透镜中观察环形通电线圈'],
    ['磁轭（Yoke）', 'tour', '0:1', '在三维透镜中观察磁轭（Yoke）'],
    ['极靴（Pole Piece）', 'tour', '0:2', '在三维透镜中观察极靴（Pole Piece）'],
    ['走极靴窄缝', 'tour', '1:1', '在三维透镜中观察走极靴窄缝'],
    ['轴向分量', 'tour', '1:1', '在三维透镜中观察轴向分量'],
    ['径向分量', 'tour', '2:0', '在三维透镜中观察径向分量'],
    ['进门先转圈', 'narrative-step', '0', '在三维透镜中观察进门先转圈'],
    ['转起来就被往中间拉', 'narrative-step', '1', '在三维透镜中观察转起来就被往中间拉'],
    ['出门刹住旋转，留下转角', 'narrative-step', '3', '在三维透镜中观察出门刹住旋转，留下转角'],
    ['线圈电流反向', 'tour', '3:1', '在三维透镜中观察线圈电流反向'],
    ['**球差**', 'spherical-slice', '', '拖动观察面，比较外圈与近轴焦点', '球差', '**'],
    ['拉莫尔旋转', 'tour', '3:2', '在三维透镜中观察拉莫尔旋转'],
    ['聚光镜电流调大', 'condense-preset', 'hiRes', '在三维聚光镜中对比强激励高分辨状态'],
    ['聚光镜电流调小', 'condense-preset', 'eds', '在三维聚光镜中对比弱激励大束流状态'],
    ['第一级聚光镜 C1', 'condense-preset', 'd2', '跟随第一束腰，改变 C1 像距'],
    ['第二级聚光镜 C2', 'condense-preset', 'd3', '看 C2 怎样把第一束腰再次成像'],
    ['金属推拉杆（光阑杆）', 'aperture-preset', 'strip', '沿五孔条换孔，观察电子在哪里停下'],
    ['变焦聚光镜', 'condense-preset', 'zoomLock', '体验 C1+C2 联动锁住 d₃ 不失焦'],
    ['喷射光阑', 'condense-preset', 'spray', '在三维装配中查看喷射光阑位置'],
    ['换小孔', 'aperture-preset', 'small', '切到 10 μm 小孔观察光圈与景深变化'],
    ['换大孔', 'aperture-preset', 'large', '切到 120 μm 大孔观察大束流与球差变化'],
    ['做成**加热自清洁光阑（Heated Aperture）**', 'aperture-preset', 'heater', '查看钼片夹持座与陶瓷加热电极', '加热自清洁光阑', 'strong'],
    ['+ Wobble 摆动法**', 'jump-figure', 'wobble', '查看对应图解', 'Wobble', null],
    ['纯平移（Beam Shift）', 'aperture-preset', 'shift', '在三维对中线圈中演示纯平移'],
    ['纯倾角（Beam Tilt）', 'aperture-preset', 'tilt', '在三维对中线圈中演示纯倾角'],
    ['**两级偏转（D1 + D2）**', 'selector-stage', '2', '在三维偏转选孔中观察两级偏转', '两级偏转', null],
    ['**三级偏转（D1 + D2 + D3）**', 'selector-stage', '3', '在三维偏转选孔中观察三级偏转', '三级偏转', null, 3],
    ['**四级偏转（上游双偏转', 'selector-stage', '4', '在三维偏转选孔中观察四级偏转', '四级偏转', null, 4],
    ['选用不在中心的光阑孔本身并不叫「偏心」', 'selector-preset', 'eccentricity', '验证选非中心孔归轴后不偏心'],
    ['中心孔 + 外围等半径环形排布', 'selector-preset', 'ringDisk', '在三维多孔钼盘上查看环形孔排布'],
    ['为什么光阑厚度怕斜入射', 'selector-preset', 'thickSlope', '调厚钼片观察三级斜穿导致的束斑截断'],
    ['拉近工作距离', 'distance-preset', '4', '查看对应图解'],
    ['X 方向偏转线圈', 'scan-preset', 'X', '沿入射方向对照磁场和 X 向受力'],
    ['Y 方向偏转线圈', 'scan-preset', 'Y', '切换到垂直的另一组线圈'],
    ['光栅扫描（Raster Scan）', 'scan-preset', 'raster', '跟随束斑，看行末回扫和下一行的写入'],
    ['只在物镜上方装一组扫描线圈', 'scan-preset', 'single', '检查单偏转在视野边缘是否碰到孔板'],
    ['固定支点（Pivot Point）', 'scan-preset', 'pivot', '改变扫描目标，看多条束路共用的支点'],
    ['扫描线圈的电流幅度', 'magnification', 'drive', '调节扫描电流，对照样品扫描范围和固定画幅'],
    ['100 μm × 100 μm', 'magnification', 'hundred', '看 100 μm 扫宽如何映射到 10 cm 画幅'],
    ['10 μm × 10 μm', 'magnification', 'ten', '扫描电流降到十分之一，比较同一画幅'],
    ['高倍率并不自动等于高分辨率', 'magnification', 'empty', '先增加倍率，再固定倍率对照 50 nm 和 2 nm 束斑'],
    ['拉远工作距离', 'distance-preset', '15', '查看对应图解'],
  ];

  for (const entry of phraseBindings) {
    const [needle, action, arg, help, innerOverride, wrapMarker, deflectStage] = entry;
    const inner = innerOverride || needle;
    const stageAttr = deflectStage !== undefined ? ` deflectStage={${deflectStage}}` : '';
    const tag = `<PhraseAction action="${action}" arg="${arg}" help="${help}"${stageAttr}>${inner}</PhraseAction>`;

    if (wrapMarker === '**') {
      mdx = replaceOnce(mdx, needle, `**${tag}**`, inner);
    } else if (wrapMarker === 'strong') {
      const idx = mdx.indexOf(needle);
      if (idx < 0) throw new Error(`未找到上下文短语 [${needle}]`);
      const replaced = needle
        .replace(/\*\*([\s\S]+?)\*\*/, '<strong>$1</strong>')
        .replace(inner, tag);
      mdx = mdx.slice(0, idx) + replaced + mdx.slice(idx + needle.length);
    } else if (innerOverride) {
      const idx = mdx.indexOf(needle);
      if (idx < 0) throw new Error(`未找到上下文短语 [${needle}]`);
      const subIdx = needle.indexOf(inner);
      if (subIdx < 0) throw new Error(`上下文中不含短语 [${inner}]`);
      const replaced = needle.slice(0, subIdx) + tag + needle.slice(subIdx + inner.length);
      mdx = mdx.slice(0, idx) + replaced + mdx.slice(idx + needle.length);
    } else {
      mdx = replaceOnce(mdx, needle, tag, needle);
    }
  }

  const imports = `import PhraseAction from '@/components/PhraseAction.astro';
import SingleElectronNarrative from '@/components/SingleElectronNarrative.astro';
import StationWorkbench from '@/experiments/ch03/workbench/StationWorkbench.svelte';
import BuschFigure from '@/experiments/ch03/figures/BuschFigure.svelte';
import WobbleFigure from '@/experiments/ch03/figures/WobbleFigure.svelte';
import WorkingDistanceFigure from '@/experiments/ch03/figures/WorkingDistanceFigure.svelte';
import RasterScanFigure from '@/experiments/ch03/figures/RasterScanFigure.svelte';

`;

  return { body: imports + mdx, phraseBindings: phraseBindings.length };
}

function convertChapter(meta) {
  const sourcePath = path.resolve(rootDir, meta.sourceFile);
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`未找到只读原稿：${sourcePath}`);
  }
  const raw = fs.readFileSync(sourcePath, 'utf8');
  const sha256 = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  const authorFigureCount = (raw.match(/!\[[^\]]*\]\(\.\/assets\/[^)]+\.png\)/g) || []).length;
  const mathCount = (raw.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g) || []).length;

  const normalized = normalizeSingleLineDisplayMath(raw).trimEnd() + '\n';
  let body = normalized;
  let phraseBindings = 0;

  if(meta.number===2){ ({body,phraseBindings}=enhanceChapter02(normalized)); } else if (meta.number === 1) {
    ({ body, phraseBindings } = enhanceChapter01(normalized));
  } else if (meta.number === 7) {
    ({ body, phraseBindings } = enhanceChapter07(readingEdition(normalized)));
  } else if (meta.number === 6) {
    ({ body, phraseBindings } = enhanceChapter06(normalized));
  } else if (meta.number === 5) {
    ({ body, phraseBindings } = enhanceChapter05(normalized));
  } else if (meta.number === 4) {
    ({ body, phraseBindings } = enhanceChapter04(normalized));
  } else if (meta.number === 3) {
    const enhanced = enhanceChapter03(normalized);
    body = enhanced.body;
    phraseBindings = enhanced.phraseBindings;
  }

  const frontmatter = `---
chapterNumber: ${meta.number}
slug: ${JSON.stringify(meta.slug)}
shortTitle: ${JSON.stringify(meta.shortTitle)}
fullTitle: ${JSON.stringify(meta.fullTitle)}
group: ${JSON.stringify(meta.group)}
sourceFile: ${JSON.stringify(meta.sourceFile)}
sourceSha256: ${JSON.stringify(sha256)}
authorFigureCount: ${authorFigureCount}
mathCount: ${mathCount}
---

`;

  const targetPath = path.resolve(chaptersOutDir, `${meta.slug}.mdx`);
  fs.mkdirSync(chaptersOutDir, { recursive: true });
  fs.writeFileSync(targetPath, frontmatter + body, 'utf8');

  return {
    chapter: meta.number,
    slug: meta.slug,
    sourceFile: meta.sourceFile,
    targetPath: path.relative(rootDir, targetPath),
    sha256: sha256.slice(0, 12),
    authorFigureCount,
    mathCount,
    phraseBindings,
  };
}

const args = process.argv.slice(2);
let targets = [];
if (!args.length || args.includes('--all')) {
  targets = [...CHAPTER_CATALOG];
} else {
  for (const arg of args) {
    const num = Number(arg);
    const found = CHAPTER_CATALOG.find((c) => c.number === num || c.slug === arg);
    if (!found) {
      console.error(`未识别的章节参数：${arg}`);
      process.exit(1);
    }
    targets.push(found);
  }
}

const summary = targets.map(convertChapter);
console.log(JSON.stringify(summary, null, 2));
