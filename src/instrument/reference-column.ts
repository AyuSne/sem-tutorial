// SEM 教学参考构型部件清单与 8 篇目录空间映射。
// 声明：用于首页空间定位与结构参照的教学参考构型，不代表特定商用机型的实测 CAD 尺寸。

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
    anchor3d: [2.1, 9.6, 0.2],
    side: 1,
  },
  {
    id: 'pin-condenser',
    label: '聚光镜与光阑',
    region: 'condenser-column',
    chapterNumber: 3,
    targetAnchor: 'condense',
    anchor3d: [-3.2, 4.9, 0.2],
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
    anchor3d: [-4.6, -5.8, 0.2],
    side: -1,
  },
  {
    id: 'pin-stage',
    label: '样品台',
    region: 'stage',
    chapterNumber: 6,
    anchor3d: [2.2, -7.8, 0.2],
    side: 1,
  },
] as const;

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
