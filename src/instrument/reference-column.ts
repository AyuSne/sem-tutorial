// SEM 教学参考构型部件清单与 8 篇目录空间映射。
// 声明：用于首页空间定位与结构参照的教学参考构型，不代表特定商用机型的实测 CAD 尺寸。

export type ColumnConfiguration = 'mechanical' | 3 | 4;

export type ColumnRegionId =
  | 'beam-chain'
  | 'gun'
  | 'condenser-column'
  | 'objective'
  | 'detectors'
  | 'stage'
  | 'vacuum'
  | 'objective-math';

export interface ColumnPinSpec {
  id: string;
  label: string;
  region: ColumnRegionId;
  chapterNumber: number;
  targetAnchor?: string; // 第三篇已迁入锚点，支持直达
  anchor3d: [number, number, number];
  side: -1 | 1;
}

export interface ColumnCameraTarget {
  yaw: number;
  pitch: number;
  cy: number;
  zoom: number;
}

export const HOME_COLUMN_PINS: readonly ColumnPinSpec[] = [
  {
    id: 'pin-gun',
    label: '电子枪',
    region: 'gun',
    chapterNumber: 2,
    targetAnchor: 'ch02-assembly-lab',
    anchor3d: [1.10, 13.55, 0.02],
    side: 1,
  },
  {
    id: 'pin-condenser',
    label: '聚光镜与光阑',
    region: 'condenser-column',
    chapterNumber: 3,
    targetAnchor: 'condense',
    anchor3d: [-3.2, 8.35, 0.2],
    side: -1,
  },
  {
    id: 'pin-objective',
    label: '物镜',
    region: 'objective',
    chapterNumber: 4,
    anchor3d: [2.3, -1.7, 0.2],
    side: 1,
  },
  {
    id: 'pin-detector',
    label: '探测器',
    region: 'detectors',
    chapterNumber: 5,
    targetAnchor: 'ch05-detectors',
    anchor3d: [-4.36, -5.78, 0.2],
    side: -1,
  },
  {
    id: 'pin-stage',
    label: '样品台',
    region: 'stage',
    chapterNumber: 6,
    anchor3d: [.58, -7.74, .2],
    side: 1,
  },
] as const;

export function opticalPins(configuration: ColumnConfiguration): ColumnPinSpec[] {
  const pin = (id: string, label: string, height: number, side: -1 | 1, targetAnchor: string,
    chapterNumber = 3, radius = 2.45): ColumnPinSpec => ({
    id, label, region: chapterNumber === 4 ? 'objective' : 'condenser-column',
    chapterNumber, targetAnchor, side, anchor3d: [side * radius, height, 0.05],
  });
  return [
    pin('c1', 'C1 第一聚光镜', 9.8, -1, 'condense'),
    pin('spray', '喷射光阑', 8.35, 1, 'condense', 3, 0.66),
    pin('c2', 'C2 第二聚光镜', 6.95, -1, 'condense'),
    pin('align', '双级对中', 5, 1, 'aperture3d'),
    pin('plate', configuration === 'mechanical' ? '五孔钼片'
      : configuration === 3 ? '三级偏转选孔' : '四级偏转选孔', 3.215, -1,
      configuration === 'mechanical' ? 'aperture3d' : 'sap', 3, 1.88),
    pin('scan', '上下扫描', 0.95, 1, 'pivot'),
    pin('stig', '八极消像散', 0.35, -1, 'ch04-spot-lab', 4, 0.86),
    pin('objective', '物镜极靴', -2.42, 1, 'lens0', 3, 1.5),
  ];
}

export const COLUMN_REGION_CAMERA: Record<ColumnRegionId, ColumnCameraTarget> = {
  'beam-chain': { yaw: -0.22, pitch: 0.14, cy: -0.2, zoom: 1.0 },
  gun: { yaw: -0.18, pitch: 0.18, cy: 1.4, zoom: 1.05 },
  'condenser-column': { yaw: -0.24, pitch: 0.14, cy: 0.4, zoom: 1.04 },
  objective: { yaw: -0.2, pitch: 0.12, cy: -0.6, zoom: 1.05 },
  detectors: { yaw: -0.32, pitch: 0.16, cy: -1.3, zoom: 1.04 },
  stage: { yaw: -0.16, pitch: 0.2, cy: -1.6, zoom: 1.05 },
  vacuum: { yaw: -0.28, pitch: 0.15, cy: -1.0, zoom: 1.02 },
  'objective-math': { yaw: -0.14, pitch: 0.11, cy: -0.3, zoom: 1.05 },
};

// 轴向观察位置，仅用于装配定位。孔片处的横坐标由当前构型的示意束线提供。
export const beamStops = [
  { name:'发射端', y:13.13, chapter:2, anchor:'ch02-assembly-lab', note:'从枪尖沿轴向下，找出加速阳极的中心孔。' },
  { name:'C1 第一聚光镜', y:9.8, chapter:3, anchor:'condense', note:'先看上组铜绕组，再找两组之间的喷射光阑。' },
  { name:'喷射光阑', y:8.35, chapter:3, anchor:'condense', note:'位于两级聚光镜之间，限制进入下一级的束流。' },
  { name:'C2 第二聚光镜', y:6.95, chapter:3, anchor:'condense', note:'与 C1 配合改变缩倍，下方的两级对中调节入射位置和方向。' },
  { name:'双级对中', y:4.78, chapter:3, anchor:'aperture3d', note:'上下两组配合，把束心送到选定的孔。' },
  { name:'选孔平面', y:3.215, chapter:3, anchor:'sap', note:'在镜筒近景可切换机械、三级与四级选孔。' },
  { name:'扫描偏转', y:.75, chapter:3, anchor:'pivot', note:'上下两级偏转共同控制扫描支点，八极消像散器紧邻下方。' },
  { name:'物镜极靴', y:-3.48, chapter:4, anchor:'ch04-spot-lab', note:'极靴中心留出通孔，束线在样品表面附近会聚。' },
  { name:'样品落点', y:-6.43, chapter:5, anchor:'ch05-chamber-lab', note:'入射束止于样品。青色路径示意从表面出发的二次电子。' },
] as const;
