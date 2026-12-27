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
    migrated: false,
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
    migrated: false,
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
    migrated: false,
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
    migrated: false,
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
    migrated: false,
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
    migrated: false,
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
    migrated: false,
    summary: '可独立查阅的数学专题：从近轴轨迹方程推至布施薄透镜公式、球差、衍射优化、Wobble 对中与减速物镜。',
    columnRegionId: 'objective-math',
    columnHint: '磁透镜极靴间隙与近轴聚焦几何：随时可从主线跳转的数学推导专题',
  },
] as const;

export function getChapterPath(slug: string, baseUrl = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}chapters/${slug}/`;
}

export function withBase(relativePath: string, baseUrl = '/'): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export interface ChapterHeadingSpec {
  level: 1 | 2 | 3 | 4;
  id: string;
  matchText: string;
  shortLabel: string;
}

export const CH03_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch03-top', matchText: '第三阶段：', shortLabel: '开篇' },
  { level: 2, id: 'lens-structure', matchText: '一、电磁透镜长什么样', shortLabel: '透镜结构' },
  { level: 3, id: 'bare-coil-field', matchText: '1. 从一圈电线开始', shortLabel: '闭合磁场' },
  { level: 3, id: 'yoke-and-pole-piece', matchText: '2. 如果只用裸线圈', shortLabel: '磁轭与极靴' },
  { level: 3, id: 'flux-and-reluctance', matchText: '3. 核心概念：为什么磁感线', shortLabel: '磁通与磁阻' },
  { level: 2, id: 'magnetic-focusing', matchText: '二、最反直觉的物理', shortLabel: '磁场聚焦' },
  { level: 3, id: 'paraxial-focus-lock', matchText: '一个很自然的疑问', shortLabel: '近轴聚焦' },
  { level: 4, id: 'paraxial-proof', matchText: '通俗证明：为什么离轴远近不同', shortLabel: '通俗证明' },
  { level: 4, id: 'busch-derivation', matchText: '进阶补充：常数', shortLabel: '布施公式推导' },
  { level: 3, id: 'larmor-and-hysteresis', matchText: '由此直接带来的两个', shortLabel: '旋转与磁滞' },
  { level: 2, id: 'column-three-stages', matchText: '三、镜筒里的三道关卡', shortLabel: '镜筒与光阑' },
  { level: 3, id: 'condenser-lens', matchText: '1. 聚光镜（Condenser Lens）', shortLabel: '聚光镜' },
  { level: 4, id: 'spot-current-noise', matchText: '顺手厘清：束斑、束流', shortLabel: '束斑与噪点' },
  { level: 4, id: 'dual-condenser-c1-c2', matchText: '为什么实际 SEM 普遍要用两级聚光镜', shortLabel: '两级聚光镜' },
  { level: 3, id: 'objective-aperture', matchText: '2. 物镜光阑（Objective Aperture）', shortLabel: '物镜光阑' },
  { level: 4, id: 'deflection-aperture-switch', matchText: '进阶拆解：电子束偏转式光阑切换', shortLabel: '偏转选孔' },
  { level: 3, id: 'objective-lens', matchText: '3. 物镜（Objective Lens）', shortLabel: '物镜' },
  { level: 2, id: 'wd-and-diffraction', matchText: '四、两个核心权衡', shortLabel: '工作距离与衍射' },
  { level: 3, id: 'working-distance', matchText: '1. 工作距离（Working Distance, WD）', shortLabel: '工作距离' },
  { level: 4, id: 'depth-of-field', matchText: '什么是景深', shortLabel: '景深原理' },
  { level: 3, id: 'diffraction-limit', matchText: '2. 既然小光阑能让像差变小', shortLabel: '衍射极限' },
  { level: 2, id: 'scan-and-magnification', matchText: '五、怎么让电子束满场挪动', shortLabel: '扫描与倍率' },
  { level: 3, id: 'xy-scan-coils', matchText: '1. XY 扫描线圈', shortLabel: '扫描线圈' },
  { level: 3, id: 'dual-deflection', matchText: '2. 为什么必须用「双偏转', shortLabel: '双偏转' },
  { level: 3, id: 'magnification-truth', matchText: '3. 破除直觉误区', shortLabel: '放大倍率' },
] as const;

export const CH03_SIDEBAR_GROUPS = [
  {
    id: 'lens-structure',
    label: '透镜结构',
    children: [
      { id: 'bare-coil-field', label: '线圈' },
      { id: 'yoke-and-pole-piece', label: '磁轭与极靴' },
      { id: 'flux-and-reluctance', label: '磁通与磁阻' },
    ],
  },
  {
    id: 'magnetic-focusing',
    label: '磁场聚焦',
    children: [
      { id: 'lens2', label: '单电子' },
      { id: 'lens3', label: '聚焦对照' },
      { id: 'paraxial-focus-lock', label: '近轴证明' },
    ],
  },
  {
    id: 'column-three-stages',
    label: '镜筒与光阑',
    children: [
      { id: 'condense', label: '两级聚光镜' },
      { id: 'aperture3d', label: '物镜光阑' },
      { id: 'wobble', label: 'Wobble 对中' },
      { id: 'sap', label: '偏转选孔' },
      { id: 'objective-lens', label: '物镜' },
    ],
  },
  {
    id: 'wd-and-diffraction',
    label: '工作距离与衍射',
    children: [
      { id: 'distance', label: '工作距离' },
      { id: 'diffraction-limit', label: '衍射极限' },
    ],
  },
  {
    id: 'scan-and-magnification',
    label: '扫描与倍率',
    children: [
      { id: 'raster', label: '光栅扫描' },
      { id: 'pivot', label: '双偏转' },
      { id: 'magnification-truth', label: '放大倍率' },
    ],
  },
] as const;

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
