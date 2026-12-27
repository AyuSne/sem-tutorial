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

export const SELECTOR_AXIAL_Y = {
  yAp: 1.2,
  y3: [8.4, -0.4, -9.2] as readonly number[],
  y4: [8.4, 4.2, -2.8, -7.0] as readonly number[],
  yObj: -10.6,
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
  exitR: number;
  exitAngleMrad: number;
  blocked: boolean;
  cutIdx: number;
}

export function computeSelectorOptics(input: SelectorInput): SelectorOpticsResult {
  const hole =
    SELECTOR_DISK_HOLES[Math.max(0, Math.min(SELECTOR_DISK_HOLES.length - 1, input.diskHole))];
  const { yAp, y3, y4, yObj } = SELECTOR_AXIAL_Y;
  const stages = input.stages;
  const R = hole.ring ? SELECTOR_RING_RADIUS : 0;
  const tanHolePhys = hole.ring && stages !== 4 ? 0.1 : 0;
  const overlap = circularApertureOverlap(hole.um, input.thick, tanHolePhys);
  const err = input.misalign;
  const err3d = err * 1.1;

  let nodes: [number, number][] = [];
  let ys: readonly number[] = [];
  let ratios: string[] = [];
  let exitR = 0;
  let exitAngleMrad = 0;

  if (stages === 4) {
    ys = y4;
    nodes = [
      [0, 11.2],
      [0, y4[0]],
      [R, y4[1]],
      [R, yAp],
      [R, y4[2]],
      [err3d, y4[3]],
      [err3d, yObj - 1.6],
    ];
    ratios = hole.ring ? ['+1', '−1', '−1', '+1'] : ['0', '0', '0', '0'];
    exitR = Math.round(err * 40);
    exitAngleMrad = 0;
  } else if (stages === 3) {
    ys = y3;
    const k1 = R / (y3[0] - yAp);
    const rD2 = k1 * (y3[0] - y3[1]);
    nodes = [
      [0, 11.2],
      [0, y3[0]],
      [R, yAp],
      [rD2, y3[1]],
      [err3d, y3[2]],
      [err3d, yObj - 1.6],
    ];
    ratios = hole.ring ? ['+1', '−2', '+1'] : ['0', '0', '0'];
    exitR = Math.round(err * 40);
    exitAngleMrad = 0;
  } else {
    ys = [y3[0], y3[1]];
    const k1 = R / (y3[0] - yAp);
    const rD2 = k1 * (y3[0] - y3[1]);
    const rAtObj = rD2 - k1 * (y3[1] - (yObj - 1.6));
    nodes = [
      [0, 11.2],
      [0, y3[0]],
      [R, yAp],
      [rD2, y3[1]],
      [0, y3[2]],
      [rAtObj, yObj - 1.6],
    ];
    ratios = hole.ring ? ['+1', '−2'] : ['0', '0'];
    exitR = 0;
    exitAngleMrad = hole.ring ? -100 : 0;
  }

  const blocked = overlap.trans <= 0.001;
  const cutIdx = nodes.findIndex(([, y]) => Math.abs(y - yAp) < 0.01);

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
    blocked,
    cutIdx,
  };
}
