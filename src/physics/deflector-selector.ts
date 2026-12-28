// 两级 / 三级 / 四级电子束偏转选孔折点计算与有限束径厚钼片双圆交集解析通孔率。

export interface DiskHoleSpec {
  id: number;
  um: number;
  ring: boolean;
  ang: number;
  x: number;
  z: number;
  r: number;
  label: string;
}

const TAU = Math.PI * 2;
export const SELECTOR_RING_RADIUS = 2.55;

const toSceneY = (axialUm: number) => 8.4 - axialUm * 0.00144;
const apertureUm = 5000;
const objectiveUm = 13000;
const threePlanes = [0, 6000, 12000];
const fourPlanes = [0, 3000, 9000, 12000];

export const SELECTOR_AXIAL_Y = {
  yAp: toSceneY(apertureUm),
  y3: threePlanes.map(toSceneY),
  y4: fourPlanes.map(toSceneY),
  yObj: toSceneY(objectiveUm),
} as const;

export const SELECTOR_DISK_HOLES: readonly DiskHoleSpec[] = [
  { id: 0, um: 30, ring: false, ang: 0, x: 0, z: 0, r: 0.34, label: '中心 30 μm' },
  { id: 1, um: 10, ring: true, ang: 0, x: SELECTOR_RING_RADIUS, z: 0, r: 0.2, label: '10 μm' },
  {
    id: 2,
    um: 20,
    ring: true,
    ang: TAU / 5,
    x: SELECTOR_RING_RADIUS * Math.cos(TAU / 5),
    z: SELECTOR_RING_RADIUS * Math.sin(TAU / 5),
    r: 0.26,
    label: '20 μm',
  },
  {
    id: 3,
    um: 60,
    ring: true,
    ang: (2 * TAU) / 5,
    x: SELECTOR_RING_RADIUS * Math.cos((2 * TAU) / 5),
    z: SELECTOR_RING_RADIUS * Math.sin((2 * TAU) / 5),
    r: 0.38,
    label: '60 μm',
  },
  {
    id: 4,
    um: 120,
    ring: true,
    ang: (3 * TAU) / 5,
    x: SELECTOR_RING_RADIUS * Math.cos((3 * TAU) / 5),
    z: SELECTOR_RING_RADIUS * Math.sin((3 * TAU) / 5),
    r: 0.48,
    label: '120 μm',
  },
  {
    id: 5,
    um: 7.5,
    ring: true,
    ang: (4 * TAU) / 5,
    x: SELECTOR_RING_RADIUS * Math.cos((4 * TAU) / 5),
    z: SELECTOR_RING_RADIUS * Math.sin((4 * TAU) / 5),
    r: 0.16,
    label: '7.5 μm',
  },
] as const;

export interface CircularOverlapResult {
  trans: number;
  delta: number;
  aspect: number;
}

/**
 * 有限束径斜穿厚度为 t_um、孔径为 d_um 的圆柱微孔时，上下孔口双圆交集占比。
 */
export function circularApertureOverlap(
  d_um: number,
  t_um: number,
  tanTheta: number
): CircularOverlapResult {
  const delta = t_um * Math.abs(tanTheta);
  const r = d_um / 2;
  if (delta <= 1e-6) return { trans: 1, delta: 0, aspect: 1 };
  if (delta >= 2 * r) return { trans: 0, delta, aspect: 0 };
  const area = 2 * r * r * Math.acos(delta / (2 * r)) - (delta / 2) * Math.sqrt(4 * r * r - delta * delta);
  return {
    trans: area / (Math.PI * r * r),
    delta,
    aspect: (d_um - delta) / d_um,
  };
}

export interface SelectorInput {
  stages: 2 | 3 | 4;
  diskHole: number;
  thick: number; // μm
  misalign: number; // -1..1
}

export interface SelectorOpticsResult {
  hole: DiskHoleSpec;
  stages: 2 | 3 | 4;
  nodes: [number, number][]; // [r_along_phi, y]
  ys: readonly number[];
  ratios: string[];
  tanHolePhys: number;
  overlap: CircularOverlapResult;
  exitR: number | null;
  exitAngleMrad: number | null;
  entranceSlope: number;
  blocked: boolean;
  cutIdx: number;
}

export function computeSelectorOptics(input: SelectorInput): SelectorOpticsResult {
  const hole =
    SELECTOR_DISK_HOLES[Math.max(0, Math.min(SELECTOR_DISK_HOLES.length - 1, input.diskHole))];
  const stages = input.stages;
  const ringUm = hole.ring ? 500 : 0;
  const planes = stages === 4 ? fourPlanes : threePlanes.slice(0, stages);
  const ys = planes.map(toSceneY);
  const slope = ringUm / apertureUm;
  const tanHolePhys = stages === 4 ? 0 : slope;
  const overlap = circularApertureOverlap(hole.um, input.thick, tanHolePhys);
  const blocked = overlap.trans === 0;
  const targetUm = input.misalign * 40;
  const secondUm = slope * threePlanes[1];
  const kicks = stages === 4
    ? [ringUm / planes[1], -ringUm / planes[1],
       (targetUm - ringUm) / (planes[3] - planes[2]), (ringUm - targetUm) / (planes[3] - planes[2])]
    : stages === 3
      ? [slope, (targetUm - secondUm) / (planes[2] - planes[1]) - slope,
         (secondUm - targetUm) / (planes[2] - planes[1])]
      : [slope, -2 * slope];
  const unitKick = Math.abs(kicks[0]) || Math.max(...kicks.map(Math.abs)) || 1;
  const ratios = kicks.map(kick => {
    const ratio = Number((kick / unitKick).toFixed(2));
    return (ratio > 0 ? '+' : '') + ratio;
  });
  const nodes: [number, number][] = [[0, 11.2]];
  let radialUm = 0;
  let entranceSlope = 0;
  let previousUm = 0;
  const project = (axialUm: number) => {
    radialUm += (axialUm - previousUm) * entranceSlope;
    previousUm = axialUm;
    nodes.push([radialUm * SELECTOR_RING_RADIUS / 500, toSceneY(axialUm)]);
  };
  for (const plane of [...planes, apertureUm].sort((left, right) => left - right)) {
    project(plane);
    if (plane !== apertureUm) entranceSlope += kicks[planes.indexOf(plane)];
  }
  project(objectiveUm);
  const exitR = blocked ? null : Number(radialUm.toFixed(6)) + 0;
  const exitAngleMrad = blocked ? null : Number((entranceSlope * 1000).toFixed(6)) + 0;
  project(objectiveUm + 1100);
  const cutIdx = nodes.findIndex(([, height]) => height === SELECTOR_AXIAL_Y.yAp);

  return {
    hole,
    stages,
    nodes,
    ys,
    ratios,
    tanHolePhys,
    overlap,
    exitR,
    exitAngleMrad,
    entranceSlope,
    blocked,
    cutIdx,
  };
}
