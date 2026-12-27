import {
  CH03_HEADINGS,
  CH03_SIDEBAR_GROUPS,
  CHAPTER_DETAILS_SPECS,
  CHAPTER_HEADINGS,
  type ChapterHeadingSpec,
  type ChapterTocEntry,
  type SidebarGroup,
  type SidebarItem,
  getChapterSidebarGroups,
  getChapterTocEntries,
} from './chapter-headings.ts';

export {
  CH03_HEADINGS,
  CH03_SIDEBAR_GROUPS,
  CHAPTER_DETAILS_SPECS,
  CHAPTER_HEADINGS,
  getChapterSidebarGroups,
  getChapterTocEntries,
};
export type { ChapterHeadingSpec, ChapterTocEntry, SidebarGroup, SidebarItem };

export interface ChapterMeta {
  number: number;
  zhNum: string;
  slug: string;
  sourceFile: string;
  shortTitle: string;
  fullTitle: string;
  group: 'main' | 'appendix';
  migrated: boolean;
  summary: string;
  columnRegionId: string;
  columnHint: string;
}

export const CHAPTER_CATALOG: readonly ChapterMeta[] = [
  {
    number: 1,
    zhNum: '一',
    slug: '01-imaging-intuition',
    sourceFile: '01-成像直觉与核心原理.md',
    shortTitle: '成像直觉与核心原理',
    fullTitle: '第一阶段：SEM 是怎么「看见」微观世界的？',
    group: 'main',
    migrated: true,
    summary: '从手电筒与格子纸建立逐点扫描成像直觉，理解电子束、样品、探测器与屏幕像素之间的对应关系。',
    columnRegionId: 'beam-chain',
    columnHint: '电子源 → 镜筒 → 样品 → 探测器与像素画面的整条成像链',
  },
  {
    number: 2,
    zhNum: '二',
    slug: '02-electron-source-and-gun',
    sourceFile: '02-电子源与电子束的诞生.md',
    shortTitle: '电子源与电子束的诞生',
    fullTitle: '第二阶段：电子从哪来？——电子源与电子束的诞生',
    group: 'main',
    migrated: true,
    summary: '比较热发射、热场发射与冷场发射的物理机制，拆解电子枪如何把自由电子拉出、加速并汇聚成交叉点。',
    columnRegionId: 'gun',
    columnHint: '镜筒顶部电子枪：发射体、控制极与阳极形成第一处电子源交叉点',
  },
  {
    number: 3,
    zhNum: '三',
    slug: '03-electromagnetic-lens-and-scan',
    sourceFile: '03-电磁透镜与扫描系统.md',
    shortTitle: '电磁透镜与扫描系统',
    fullTitle: '第三阶段：怎么把电子束「捏细」并「满场挪动」？——电磁透镜与扫描系统',
    group: 'main',
    migrated: true,
    summary: '深入电磁透镜铁壳与极靴窄缝磁场、三步螺旋聚焦、两级聚光镜、物镜光阑、三/四级偏转选孔与双偏转扫描。',
    columnRegionId: 'condenser-column',
    columnHint: '中段镜筒：聚光镜 C1/C2、物镜光阑、对中/选孔偏转器与扫描线圈',
  },
  {
    number: 4,
    zhNum: '四',
    slug: '04-aberrations-and-low-voltage',
    sourceFile: '04-六大像差与低电压破局.md',
    shortTitle: '六大像差与低电压破局',
    fullTitle: '第四阶段：为什么电子束聚不成完美的点？——六大像差与低电压破局',
    group: 'main',
    migrated: true,
    summary: '剖析球差、色差、像散与衍射极限如何共同决定最终束斑尺寸，以及低电压减速技术为何成为高分辨突破口。',
    columnRegionId: 'objective',
    columnHint: '物镜极靴下方焦区：最终会聚半角、像差束斑与工作距离',
  },
  {
    number: 5,
    zhNum: '五',
    slug: '05-beam-sample-interaction-and-detectors',
    sourceFile: '05-电子与样品相互作用及探测系统.md',
    shortTitle: '电子与样品相互作用及探测系统',
    fullTitle: '第五阶段：电子打中样品后发生了什么？——相互作用区与探测系统',
    group: 'main',
    migrated: true,
    summary: '追踪电子在样品内的水滴状作用区与 SE/BSE/X 射线逃逸深度，对比 ET 探测器、镜筒内探测器与分瓣 BSE。',
    columnRegionId: 'detectors',
    columnHint: '样品室探测区：样品相互作用体积与 ET / BSE 信号收集路径',
  },
  {
    number: 6,
    zhNum: '六',
    slug: '06-resolution-sampling-and-scan',
    sourceFile: '06-分辨率、采样与扫描策略.md',
    shortTitle: '分辨率、采样与扫描策略',
    fullTitle: '第六阶段：从「能拍到」到「拍得清」——分辨率、采样与扫描策略',
    group: 'main',
    migrated: true,
    summary: '厘清束斑、采样网格、信噪比、漂移与空放大之间的边界，掌握帧平均、行积分与驻留时间选择策略。',
    columnRegionId: 'stage',
    columnHint: '样品台与样品微区：视场 HFW、逐点采样网格与电子束落点',
  },
  {
    number: 7,
    zhNum: '七',
    slug: '07-vacuum-artifacts-and-automation',
    sourceFile: '07-真空伪影与SEM-Agent自动化控制.md',
    shortTitle: '真空伪影与 SEM Agent 自动化控制',
    fullTitle: '第七阶段：从理想物理走向真实实验室——真空、常见伪影与 SEM Agent 自动化控制',
    group: 'main',
    migrated: true,
    summary: '理解差分抽气真空体系与荷电、碳沉积、漂移等五类典型实验室伪影的物理成因与规避思路。',
    columnRegionId: 'vacuum',
    columnHint: '镜筒与样品室真空腔壁、限流孔与侧向抽气法兰分区',
  },
  {
    number: 8,
    zhNum: '八',
    slug: '08-lens-mathematics',
    sourceFile: '08-电磁透镜完整数学推导.md',
    shortTitle: '电磁透镜完整数学推导',
    fullTitle: '电磁透镜完整数学推导',
    group: 'appendix',
    migrated: true,
    summary: '可独立查阅的数学专题：从近轴轨迹方程推至布施薄透镜公式、球差、衍射优化、Wobble 对中与减速物镜。',
    columnRegionId: 'objective-math',
    columnHint: '磁透镜极靴间隙与近轴聚焦几何：随时可从主线跳转的数学推导专题',
  },
] as const;

export function getChapterMeta(slug: string): ChapterMeta | undefined {
  return CHAPTER_CATALOG.find((c) => c.slug === slug);
}

export function getAdjacentChapters(chapterNumber: number): {
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
} {
  const idx = CHAPTER_CATALOG.findIndex((c) => c.number === chapterNumber);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? CHAPTER_CATALOG[idx - 1] : null,
    next: idx < CHAPTER_CATALOG.length - 1 ? CHAPTER_CATALOG[idx + 1] : null,
  };
}

export function getChapterPath(slug: string, baseUrl = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}chapters/${slug}/`;
}

export function withBase(relativePath: string, baseUrl = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export const CH03_QUICK_JUMPS = [
  { id: 'lens0', label: '三维透镜结构' },
  { id: 'lens1', label: '轴上磁场探针' },
  { id: 'lens2', label: '单电子受力' },
  { id: 'lens3', label: '聚焦与球差截面' },
  { id: 'busch', label: '布施焦距公式' },
  { id: 'condense', label: '三维两级聚光镜' },
  { id: 'aperture3d', label: '三维物镜光阑与对中' },
  { id: 'wobble', label: 'Wobble 对中' },
  { id: 'sap', label: '三维三级与四级选孔' },
  { id: 'objective-lens', label: '物镜' },
  { id: 'distance', label: '工作距离 WD' },
  { id: 'raster', label: '光栅扫描' },
  { id: 'pivot', label: '双偏转扫描' },
] as const;
