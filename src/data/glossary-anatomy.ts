// 全书索引分类体系与扫描电镜纵剖光路区段定义。
// 区段顺序沿电子束从电子枪到样品室与真空系统自上而下排列，供索引页剖面图与检索筛选共用。

export type IndexKind = 'component' | 'concept' | 'artifact' | 'method' | 'formula';

export const INDEX_KIND_ORDER: readonly IndexKind[] = [
  'component',
  'concept',
  'artifact',
  'method',
  'formula',
] as const;

export const INDEX_KIND_LABELS: Record<IndexKind, string> = {
  component: '设备部件',
  concept: '物理概念',
  artifact: '像差与伪影',
  method: '成像方法',
  formula: '核心公式',
};

export type BeamZoneId =
  | 'gun'
  | 'condenser'
  | 'aperture'
  | 'scan'
  | 'objective'
  | 'detectors'
  | 'stage'
  | 'vacuum'
  | 'full-chain';

export interface BeamZoneSpec {
  id: Exclude<BeamZoneId, 'full-chain'>;
  label: string;
  shortLabel: string;
  rangeText: string;
  /** 对应 SVG 纵剖图（viewBox 0 0 240 520）中的纵向起止坐标 */
  yStart: number;
  yEnd: number;
  homeQuery?: string;
}

export const BEAM_ZONES: readonly BeamZoneSpec[] = [
  {
    id: 'gun',
    label: '电子源与电子枪',
    shortLabel: '电子枪',
    rangeText: '发射、引出与加速',
    yStart: 18,
    yEnd: 94,
    homeQuery: '?gun=1',
  },
  {
    id: 'condenser',
    label: '两级聚光与喷射光阑',
    shortLabel: '聚光镜',
    rangeText: 'C1、喷射光阑、C2',
    yStart: 102,
    yEnd: 178,
    homeQuery: '?column=mechanical',
  },
  {
    id: 'aperture',
    label: '对中与物镜光阑选孔',
    shortLabel: '对中选孔',
    rangeText: '双级对中、五孔片 / 偏转选孔',
    yStart: 186,
    yEnd: 244,
    homeQuery: '?column=mechanical',
  },
  {
    id: 'scan',
    label: '扫描线圈与八极消像散',
    shortLabel: '扫描消像散',
    rangeText: '双偏转支点、八极磁极',
    yStart: 252,
    yEnd: 306,
    homeQuery: '?column=mechanical',
  },
  {
    id: 'objective',
    label: '物镜极靴与焦区',
    shortLabel: '物镜焦区',
    rangeText: '磁轭、极靴、WD 与减速场',
    yStart: 314,
    yEnd: 376,
    homeQuery: '?column=mechanical',
  },
  {
    id: 'detectors',
    label: '探测系统',
    shortLabel: '探测器',
    rangeText: 'In-lens、四瓣 BSE、ET、SDD',
    yStart: 382,
    yEnd: 432,
    homeQuery: '?chamber=1',
  },
  {
    id: 'stage',
    label: '样品与样品台',
    shortLabel: '样品台',
    rangeText: '作用体积、倾转台、视场采样',
    yStart: 434,
    yEnd: 472,
    homeQuery: '?chamber=1',
  },
  {
    id: 'vacuum',
    label: '腔体与真空系统',
    shortLabel: '真空腔体',
    rangeText: '三级泵接力与差分抽气',
    yStart: 476,
    yEnd: 506,
  },
] as const;

export const BEAM_ZONE_LABELS: Record<BeamZoneId, string> = {
  gun: '电子枪',
  condenser: '聚光镜',
  aperture: '对中与光阑',
  scan: '扫描与消像散',
  objective: '物镜与焦区',
  detectors: '探测系统',
  stage: '样品与台体',
  vacuum: '真空与腔体',
  'full-chain': '整条成像链',
};

export const BEAM_ZONE_ORDER: Record<BeamZoneId, number> = {
  gun: 1,
  condenser: 2,
  aperture: 3,
  scan: 4,
  objective: 5,
  detectors: 6,
  stage: 7,
  vacuum: 8,
  'full-chain': 9,
};
