// 两级聚光镜（C1 + C2）近轴薄透镜矩阵光学与立体角截流模型。
// 原文例值：d1 = 20 μm，u1 = 100 mm，L12 = 110 mm，zSpray = 152 mm，zAp = 262 mm。

export interface CondenserInput {
  sourceUm?: number;
  mode: number;
  v1: number; // mm
  v2: number; // mm
  zoomLock: boolean;
}

export interface CondenserRayTrack {
  segs: [number, number][];
  weight: number;
  cs: number;
  sn: number;
  passed: boolean;
  stoppedAt: '' | 'spray' | 'ap';
}

export interface CondenserOpticsResult {
  v1: number;
  v2: number;
  u2: number;
  f1: number;
  f2: number;
  zD2: number;
  zD3: number;
  zLock: number;
  m1: number;
  m2: number;
  mTotal: number;
  d1: number;
  d2: number;
  d3: number;
  tracks: CondenserRayTrack[];
  sprayRatio: number;
  transRatio: number;
  passedRays: number;
  totalRays: number;
  drift: number;
}

export const CONDENSER_GEOMETRY = {
  u1: 100,
  L12: 110,
  zC1: 100,
  zSpray: 152,
  zC2: 210,
  zAp: 262,
  zEnd: 286,
  zLock: 232,
  sprayRadiusUm: 50,
  apertureRadiusUm: 15,
  maxAngleMrad: 1.5,
} as const;

export function computeCondenserOptics(input: CondenserInput): CondenserOpticsResult {
  const { u1, L12, zC1, zSpray, zC2, zAp, zEnd, zLock, sprayRadiusUm, apertureRadiusUm, maxAngleMrad } = CONDENSER_GEOMETRY;
  const v1 = input.v1;
  const u2 = L12 - v1;
  const f1 = (u1 * v1) / (u1 + v1);
  const v2Lock = zLock - zC2;
  const f2Fixed = (84 * v2Lock) / (84 + v2Lock);

  let v2: number;
  let f2: number;
  if (input.mode === 1) {
    if (input.zoomLock) {
      v2 = v2Lock;
      f2 = (u2 * v2) / (u2 + v2);
    } else {
      f2 = f2Fixed;
      v2 = (u2 * f2) / (u2 - f2);
    }
  } else {
    v2 = input.v2;
    f2 = (u2 * v2) / (u2 + v2);
  }

  const zD2 = zC1 + v1;
  const zD3 = zC2 + v2;
  const m1 = u1 / v1;
  const m2 = u2 / v2;
  const mTotal = m1 * m2;
  const d1 = input.sourceUm ?? 20;
  const d2 = d1 / m1;
  const d3 = d2 / m2;

  const edgeC1 = maxAngleMrad * zC1;
  const slopeAfterC1 = maxAngleMrad - edgeC1 / f1;
  const edgeSpray = edgeC1 + slopeAfterC1 * (zSpray - zC1);
  const edgeC2 = edgeC1 + slopeAfterC1 * (zC2 - zC1);
  const slopeAfterC2 = slopeAfterC1 - edgeC2 / f2;
  const edgeAp = edgeC2 + slopeAfterC2 * (zAp - zC2);
  const edgeEnd = edgeC2 + slopeAfterC2 * (zEnd - zC2);
  const sprayRatio = (sprayRadiusUm / Math.max(sprayRadiusUm, Math.abs(edgeSpray))) ** 2;
  const transRatio = Math.min(sprayRatio,
    (apertureRadiusUm / Math.max(apertureRadiusUm, Math.abs(edgeAp))) ** 2);
  const tracks: CondenserRayTrack[] = [];

  function sampleBand(low: number, high: number, count: number, stoppedAt: CondenserRayTrack['stoppedAt']) {
    if (high <= low) return;
    const weight = (high - low) / count;
    for (let index = 0; index < count; index++) {
      const azimuth = index * Math.PI * (3 - Math.sqrt(5));
      const fraction = Math.sqrt(low + (index + 0.5) * weight);
      const segs: [number, number][] = [[0, 0], [zC1, edgeC1 * fraction]];
      if (zD2 < zSpray) segs.push([zD2, 0]);
      segs.push([zSpray, edgeSpray * fraction]);
      if (stoppedAt !== 'spray') {
        if (zD2 > zSpray) segs.push([zD2, 0]);
        segs.push([zC2, edgeC2 * fraction], [zD3, 0], [zAp, edgeAp * fraction]);
        if (!stoppedAt) segs.push([zEnd, edgeEnd * fraction]);
      }
      tracks.push({ segs, weight, stoppedAt, passed: !stoppedAt, cs: Math.cos(azimuth), sn: Math.sin(azimuth) });
    }
  }
  sampleBand(0, transRatio, 14, '');
  sampleBand(transRatio, sprayRatio, 12, 'ap');
  sampleBand(sprayRatio, 1, 12, 'spray');

  return {
    v1,
    v2,
    u2,
    f1,
    f2,
    zD2,
    zD3,
    zLock,
    m1,
    m2,
    mTotal,
    d1,
    d2,
    d3,
    tracks,
    sprayRatio,
    transRatio,
    passedRays: tracks.filter(track => track.passed).length,
    totalRays: tracks.length,
    drift: zD3 - zLock,
  };
}
