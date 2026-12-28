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
  segs: [number, number][]; // [z_mm, r_3d]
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
  hitsSpray: [number, number, number][];
  hitsAp: [number, number, number][];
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
  rSpray: 0.86,
  rAp: 0.34,
  z2y: (z: number) => 13.2 - z * 0.1,
} as const;

export function computeCondenserOptics(input: CondenserInput): CondenserOpticsResult {
  const { u1, L12, zC1, zSpray, zC2, zAp, zEnd, zLock, rSpray, rAp, z2y } = CONDENSER_GEOMETRY;
  const ySpray = z2y(zSpray);
  const yAp = z2y(zAp);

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

  const tau = Math.PI * 2;
  const R1 = 0.16;
  const thetaMax = 0.0135;
  const tracks: CondenserRayTrack[] = [];
  const hitsSpray: [number, number, number][] = [];
  const hitsAp: [number, number, number][] = [];
  let totalRays = 0;
  let passedRays = 0;

  const rings: [number, number][] = [
    [0.022, 6],
    [0.065, 6],
    [0.26, 8],
    [0.62, 8],
    [1.0, 10],
  ];

  for (const [frac, count] of rings) {
    for (let k = 0; k < count; k++) {
      totalRays++;
      const ang = (k * tau) / count;
      const cs = Math.cos(ang);
      const sn = Math.sin(ang);
      const r0 = frac < 0.08 ? 0 : R1 * (k % 2 === 0 ? 0.6 : -0.6) * frac;
      const slope0 = thetaMax * frac;
      const segs: [number, number][] = [[0, r0]];
      const rC1 = r0 + slope0 * zC1;
      segs.push([zC1, rC1]);
      const slope1 = slope0 - rC1 / f1;
      const rAtSpray = rC1 + slope1 * (zSpray - zC1);
      if (Math.abs(rAtSpray) > rSpray) {
        segs.push([zSpray, rAtSpray]);
        hitsSpray.push([rAtSpray * cs, ySpray + 0.05, rAtSpray * sn]);
        tracks.push({ segs, cs, sn, passed: false, stoppedAt: 'spray' });
        continue;
      }
      const rC2 = rC1 + slope1 * (zC2 - zC1);
      segs.push([zC2, rC2]);
      const slope2 = slope1 - rC2 / f2;
      const rAtAp = rC2 + slope2 * (zAp - zC2);
      if (Math.abs(rAtAp) > rAp) {
        segs.push([zAp, rAtAp]);
        hitsAp.push([rAtAp * cs, yAp + 0.05, rAtAp * sn]);
        tracks.push({ segs, cs, sn, passed: false, stoppedAt: 'ap' });
        continue;
      }
      passedRays++;
      const rEnd = rC2 + slope2 * (zEnd - zC2);
      segs.push([zAp, rAtAp], [zEnd, rEnd]);
      tracks.push({ segs, cs, sn, passed: true, stoppedAt: '' });
    }
  }

  const refTheta = 0.0015;
  const edgeAtC1 = refTheta * zC1;
  const edgeSlope1 = refTheta - edgeAtC1 / f1;
  const edgeAtC2 = edgeAtC1 + edgeSlope1 * (zC2 - zC1);
  const edgeSlope2 = edgeSlope1 - edgeAtC2 / f2;
  const edgeAtAp = Math.abs(edgeAtC2 + edgeSlope2 * (zAp - zC2));
  const transRatio = Math.min(1, Math.pow(rAp / Math.max(edgeAtAp, rAp), 2));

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
    hitsSpray,
    hitsAp,
    transRatio,
    passedRays,
    totalRays,
    drift: zD3 - zLock,
  };
}
