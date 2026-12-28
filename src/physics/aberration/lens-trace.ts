// 基于第三篇轴对称软铁极靴磁场（lens-field.json）的通用三维 RK4 像差追迹器。
// 证据层级：轴对称静磁场与相对论洛伦兹方程为数值解；像散与八极消像散器为叠加在缝隙区的解析无散磁四极微扰场。
// 坐标约定：z 沿电子束向下（mm），原点位于极靴缝隙中面；沿束向俯视顺时针为正切向。
import { type LensFieldDataset, sampleLensField } from '../lens-field.ts';

const ELECTRON_CHARGE = 1.602176634e-19;
const ELECTRON_MASS = 9.1093837e-31;
const SPEED_OF_LIGHT = 299792458;

export interface GeneralRayInit {
  x0: number; // 初始 x (mm)
  y0: number; // 初始 y (mm)
  slopeX?: number; // 初始 dx/dz (rad)
  slopeY?: number; // 初始 dy/dz (rad)
  zStart?: number; // 起始 z (mm，默认 -17)
  zEnd?: number; // 终止 z (mm，默认 20)
}

export interface QuadrupolePerturbation {
  /** Stig X 通道梯度 (T/mm)：磁极位于 ±45°/±135°，沿 0°/90° 施加挤压/拉伸力 */
  gx: number;
  /** Stig Y 通道梯度 (T/mm)：磁极位于 0°/90°/180°/270°，沿 ±45° 施加挤压/拉伸力 */
  gy: number;
  /** 轴向高斯包络中心 (mm，默认 0) */
  zCenter?: number;
  /** 轴向高斯包络半宽 (mm，默认 2.2) */
  zWidth?: number;
}

export interface GeneralRaySample {
  x: number;
  y: number;
  z: number;
  r: number;
  a: number;
  b: number;
  d: number;
  bz: number;
  br: number;
  speed: number;
  lorentzForceN: number; // 局部磁洛伦兹力幅值 (N)
  curvatureRadiusMm: number | null; // 瞬时轨道曲率半径 (mm)
}

export interface GeneralRayResult {
  points: GeneralRaySample[];
  maxDrift: number;
  speed: number;
  /** 若入射点在轴外且穿过某轴向最细点，记录最近轴 z (mm) */
  closestZ: number | null;
  closestR: number;
  exitSlopeR: number;
}

/**
 * 采样解析磁四极微扰场 [Bx, By]（单位 T）。
 * 物理校验：磁标势 Φ_m = e(z)[gx·x·y + 0.5·gy·(x² − y²)]，B = −∇Φ_m 满足 ∇·B⊥ = 0 且 (∇×B⊥)_z = 0。
 * 由 F = −e(v×B) 及 v_z > 0，gx > 0 沿 x 轴向内挤压、沿 y 轴向外拉伸，磁极与力主轴天然相差 45°。
 */
export function sampleQuadrupoleField(
  x: number,
  y: number,
  z: number,
  quad?: QuadrupolePerturbation,
): [number, number] {
  if (!quad || (quad.gx === 0 && quad.gy === 0)) return [0, 0];
  const zc = quad.zCenter ?? 0;
  const zw = quad.zWidth ?? 2.2;
  const env = Math.exp(-(((z - zc) / zw) ** 2));
  const bx = env * (-quad.gx * y - quad.gy * x);
  const by = env * (-quad.gx * x + quad.gy * y);
  return [bx, by];
}

export function traceGeneralRay(
  dataset: LensFieldDataset,
  init: GeneralRayInit,
  currentA: number,
  voltageKv: number,
  options: { step?: number; quadrupole?: QuadrupolePerturbation } = {},
): GeneralRayResult {
  const step = options.step ?? 0.04;
  const zStart = init.zStart ?? -17;
  const zEnd = init.zEnd ?? 20;
  const sx = init.slopeX ?? 0;
  const sy = init.slopeY ?? 0;
  const norm = Math.hypot(sx, sy, 1);

  const gamma = 1 + (ELECTRON_CHARGE * voltageKv * 1000) / (ELECTRON_MASS * SPEED_OF_LIGHT * SPEED_OF_LIGHT);
  const speed = SPEED_OF_LIGHT * Math.sqrt(1 - 1 / (gamma * gamma));
  const q = -ELECTRON_CHARGE / (gamma * ELECTRON_MASS * speed * 1000);

  const fieldAt = (x: number, y: number, z: number): [number, number, number] => {
    const r = Math.hypot(x, y);
    const [bz, br] = sampleLensField(dataset, r, z, currentA);
    let bx = (br * x) / (r || 1);
    let by = (br * y) / (r || 1);
    if (options.quadrupole) {
      const [qx, qy] = sampleQuadrupoleField(x, y, z, options.quadrupole);
      bx += qx;
      by += qy;
    }
    return [bx, by, bz];
  };

  const rhs = (z: number, s: number[]): number[] => {
    const [x, y, a, b, d] = s;
    const [bx, by, bz] = fieldAt(x, y, z);
    return [
      a / d,
      b / d,
      (q * (b * bz - d * by)) / d,
      (q * (d * bx - a * bz)) / d,
      (q * (a * by - b * bx)) / d,
    ];
  };

  let s = [init.x0, init.y0, sx / norm, sy / norm, 1 / norm];
  const points: GeneralRaySample[] = [];
  let maxDrift = 0;
  let closestZ: number | null = null;
  let closestR = Infinity;

  const totalSteps = Math.round((zEnd - zStart) / step);
  for (let j = 0; j <= totalSteps; j++) {
    const z = zStart + j * step;
    const [x, y, a, b, d] = s;
    const r = Math.hypot(x, y);
    if (r > 1.69999 || d <= 0.05) break;

    const [bx, by, bz] = fieldAt(x, y, z);
    const [, br] = sampleLensField(dataset, r, z, currentA);
    // 磁洛伦兹力 F = -e (v × B) 幅值
    const vx = a * speed;
    const vy = b * speed;
    const vz = d * speed;
    const fx = -ELECTRON_CHARGE * (vy * bz - vz * by);
    const fy = -ELECTRON_CHARGE * (vz * bx - vx * bz);
    const fz = -ELECTRON_CHARGE * (vx * by - vy * bx);
    const lorentzForceN = Math.hypot(fx, fy, fz);
    // 瞬时曲率半径 R = γ m v² / |F| (转为 mm)
    const curvatureRadiusMm =
      lorentzForceN > 1e-24 ? ((gamma * ELECTRON_MASS * speed * speed) / lorentzForceN) * 1000 : null;

    maxDrift = Math.max(maxDrift, Math.abs(Math.hypot(a, b, d) - 1));
    points.push({ x, y, z, r, a, b, d, bz, br, speed, lorentzForceN, curvatureRadiusMm });

    if (z > 0 && points.length > 2) {
      const prev = points[points.length - 2];
      const prev2 = points[points.length - 3];
      if (closestZ === null && r >= prev.r && prev.r < prev2.r) {
        const denom = 2 * (prev2.r ** 2 + r ** 2 - 2 * prev.r ** 2);
        const delta = denom > 1e-18 ? (prev2.r ** 2 - r ** 2) / denom : 0;
        closestZ = prev.z + delta * step;
        closestR = prev.r;
      }
    }

    const plus = (k: number[], hh: number) => s.map((val, idx) => val + k[idx] * hh);
    const A = rhs(z, s);
    const B = rhs(z + step / 2, plus(A, step / 2));
    const C = rhs(z + step / 2, plus(B, step / 2));
    const D = rhs(z + step, plus(C, step));
    s = s.map((val, idx) => val + (step * (A[idx] + 2 * B[idx] + 2 * C[idx] + D[idx])) / 6);
  }

  const last = points[points.length - 1];
  const exitSlopeR = last ? Math.hypot(last.a, last.b) / last.d : 0;
  return { points, maxDrift, speed, closestZ, closestR, exitSlopeR };
}

/** 在给定平面 zPlane 线性插值轨迹落点 [x, y]（mm） */
export function intersectRayAtZ(
  points: readonly { x: number; y: number; z: number }[],
  zPlane: number,
): [number, number] | null {
  if (points.length < 2) return null;
  if (zPlane < points[0].z || zPlane > points[points.length - 1].z) return null;
  let lo = 0;
  let hi = points.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].z <= zPlane) lo = mid;
    else hi = mid;
  }
  const p0 = points[lo];
  const p1 = points[hi];
  const t = p1.z === p0.z ? 0 : (zPlane - p0.z) / (p1.z - p0.z);
  return [p0.x + (p1.x - p0.x) * t, p0.y + (p1.y - p0.y) * t];
}

export interface RadialFieldSample {
  rMm: number;
  bzNumericalT: number;
  bzLaplaceApproxT: number;
}

/**
 * 采样极靴中面（z=0）沿径向的轴向磁场 Bz(r,0)，并与静磁拉普拉斯二阶展开 Bz(0,0) - (r²/4)Bz''(0,0) 对照。
 * 直接验证舍尔策球差物理解：越靠极靴铁壁磁场必然越强（Bz'' < 0 => 减负数变加正数）。
 */
export function sampleMidplaneFieldEnhancement(
  dataset: LensFieldDataset,
  currentA: number,
  count = 24,
): { bz0T: number; bzz0TPerMm2: number; samples: RadialFieldSample[] } {
  const dz = Math.max(dataset.h * 2, 0.1);
  const [bz0] = sampleLensField(dataset, 0, 0, currentA);
  const [bzPlus] = sampleLensField(dataset, 0, dz, currentA);
  // 轴对称镜像：Bz(0, -dz) === Bz(0, +dz)
  const bzz0 = (2 * (bzPlus - bz0)) / (dz * dz);
  const samples: RadialFieldSample[] = [];
  const rMax = 1.6;
  for (let i = 0; i <= count; i++) {
    const r = (rMax * i) / count;
    const [bzNum] = sampleLensField(dataset, r, 0, currentA);
    const bzLap = bz0 - 0.25 * r * r * bzz0;
    samples.push({ rMm: r, bzNumericalT: bzNum, bzLaplaceApproxT: bzLap });
  }
  return { bz0T: bz0, bzz0TPerMm2: bzz0, samples };
}

export interface NumericalLensCalibration {
  currentA: number;
  voltageKv: number;
  paraxialFocusMm: number;
  outerFocusMm: number;
  longitudinalShiftMm: number;
  /** 近轴至中孔径拟合的实测球差系数 Cs (mm) */
  csNumericalMm: number;
  /** 从电压微扰提取的实测色差系数 Cc (mm) */
  ccFromVoltageMm: number;
  /** 从电流微扰提取的等效 Cc (mm)（按 Δf/f = -2 ΔI/I 折算） */
  ccFromCurrentMm: number;
  /** 实测 (Δf/f)/(ΔI/I) 与 (Δf/f)/(ΔV/V) 比值，理论为 -2 */
  currentToVoltageRatio: number;
  /** 给定最大入射半径下的高斯焦面半径与最小弥散圆位置/半径 */
  gaussRadiusMm: number;
  dlcZMm: number;
  dlcRadiusMm: number;
  /** 最小弥散圆相对高斯焦面的欠焦占比 (z_parax - z_dlc) / (z_parax - z_outer)，三阶理论为 0.75 */
  dlcUnderfocusFraction: number;
  /** 半径缩小倍率 r_gauss / r_dlc，三阶理论为 4.0 */
  dlcShrinkRatio: number;
}

function traceAxisymmetricFocus(
  dataset: LensFieldDataset,
  r0: number,
  currentA: number,
  voltageKv: number,
  step = 0.04,
) {
  const res = traceGeneralRay(dataset, { x0: r0, y0: 0 }, currentA, voltageKv, { step });
  return { out: res.points, focus: res.closestZ };
}

/**
 * 直接从第三篇真实磁场表数值反演教学透镜的球差、色差、电流 2× 灵敏度与最小弥散圆。
 */
export function calibrateNumericalLens(
  dataset: LensFieldDataset,
  currentA = 1.8,
  voltageKv = 15,
  rMaxMm = 1.0,
): NumericalLensCalibration {
  const step = 0.04;
  const parax = traceAxisymmetricFocus(dataset, 0.08, currentA, voltageKv, step);
  const mid = traceAxisymmetricFocus(dataset, 0.5, currentA, voltageKv, step);
  const outer = traceAxisymmetricFocus(dataset, rMaxMm, currentA, voltageKv, step);
  if (parax.focus === null || mid.focus === null || outer.focus === null) {
    throw new Error('标定工况未在计算域内聚焦');
  }

  // 在 mid 焦点处读出会聚半角 θ = |v_r / v_z|，由 Δz = Cs θ² 估算近轴三阶 Cs
  const midFocusSample = mid.out.reduce((best, cur) =>
    Math.abs(cur.z - mid.focus!) < Math.abs(best.z - mid.focus!) ? cur : best,
  );
  const thetaMid = Math.hypot(midFocusSample.a, midFocusSample.b) / midFocusSample.d;
  const csNumericalMm = (parax.focus - mid.focus) / (thetaMid * thetaMid);

  // 扫描多圈射线在 [outer.focus, parax.focus] 间搜索真实最小弥散圆
  const radii = Array.from({ length: 16 }, (_, i) => (rMaxMm * (i + 1)) / 16);
  const rays = radii.map((r0) => traceAxisymmetricFocus(dataset, r0, currentA, voltageKv, step));
  const envelopeAt = (zPlane: number) => {
    let maxR = 0;
    for (const ray of rays) {
      const hit = intersectRayAtZ(ray.out, zPlane);
      if (hit) maxR = Math.max(maxR, Math.hypot(hit[0], hit[1]));
    }
    return maxR;
  };
  const gaussRadiusMm = envelopeAt(parax.focus);
  let dlcZMm = parax.focus;
  let dlcRadiusMm = gaussRadiusMm;
  const zLo = outer.focus;
  const zHi = parax.focus;
  for (let i = 0; i <= 160; i++) {
    const z = zLo + ((zHi - zLo) * i) / 160;
    const rad = envelopeAt(z);
    if (rad < dlcRadiusMm) {
      dlcRadiusMm = rad;
      dlcZMm = z;
    }
  }

  // 中心差分数值提取色差系数与电流 2× 系数
  const dV = 0.005;
  const fVPlus = traceAxisymmetricFocus(dataset, 0.08, currentA, voltageKv * (1 + dV), step).focus!;
  const fVMinus = traceAxisymmetricFocus(dataset, 0.08, currentA, voltageKv * (1 - dV), step).focus!;
  const dfOverDv = (fVPlus - fVMinus) / (2 * dV);

  const dI = 0.005;
  const fIPlus = traceAxisymmetricFocus(dataset, 0.08, currentA * (1 + dI), voltageKv, step).focus!;
  const fIMinus = traceAxisymmetricFocus(dataset, 0.08, currentA * (1 - dI), voltageKv, step).focus!;
  const dfOverDi = (fIPlus - fIMinus) / (2 * dI);

  const longitudinalShiftMm = parax.focus - outer.focus;
  return {
    currentA,
    voltageKv,
    paraxialFocusMm: parax.focus,
    outerFocusMm: outer.focus,
    longitudinalShiftMm,
    csNumericalMm,
    ccFromVoltageMm: dfOverDv,
    ccFromCurrentMm: -dfOverDi / 2,
    currentToVoltageRatio: dfOverDi / dfOverDv,
    gaussRadiusMm,
    dlcZMm,
    dlcRadiusMm,
    dlcUnderfocusFraction: (parax.focus - dlcZMm) / longitudinalShiftMm,
    dlcShrinkRatio: gaussRadiusMm / dlcRadiusMm,
  };
}

/**
 * 在真实磁场中追迹斜入射多环射线，直接展示离轴彗差同心环与场曲焦移。
 */
export function traceNumericalComaRings(
  dataset: LensFieldDataset,
  currentA: number,
  voltageKv: number,
  fieldSlopeRad: number,
  apertureRadiusMm = 0.65,
): {
  zFocusMm: number;
  chiefHit: [number, number];
  rings: { rho: number; hits: [number, number][]; center: [number, number]; radiusMm: number }[];
} {
  const step = 0.05;
  const parax = traceAxisymmetricFocus(dataset, 0.08, currentA, voltageKv, step);
  const zFocusMm = parax.focus ?? 9.62;
  // 让主光线在中面 z=0 近似穿过中心（x0 = -slope * 17 使主光线在极靴附近过中心）
  const zPivot = 0;
  const zStart = -17;
  const chiefX0 = -fieldSlopeRad * (zPivot - zStart);
  const chief = traceGeneralRay(dataset, { x0: chiefX0, y0: 0, slopeX: fieldSlopeRad, zStart }, currentA, voltageKv, {
    step,
  });
  const chiefHit = intersectRayAtZ(chief.points, zFocusMm) ?? [0, 0];

  const rhos = [0.25, 0.5, 0.75, 1.0];
  const rings = rhos.map((rho) => {
    const rRing = apertureRadiusMm * rho;
    const hits: [number, number][] = [];
    const nPhi = 16;
    for (let k = 0; k < nPhi; k++) {
      const phi = (2 * Math.PI * k) / nPhi;
      const ray = traceGeneralRay(
        dataset,
        {
          x0: chiefX0 + rRing * Math.cos(phi),
          y0: rRing * Math.sin(phi),
          slopeX: fieldSlopeRad,
          zStart,
        },
        currentA,
        voltageKv,
        { step },
      );
      const hit = intersectRayAtZ(ray.points, zFocusMm);
      if (hit) hits.push([hit[0] - chiefHit[0], hit[1] - chiefHit[1]]);
    }
    const cx = hits.length ? hits.reduce((s, p) => s + p[0], 0) / hits.length : 0;
    const cy = hits.length ? hits.reduce((s, p) => s + p[1], 0) / hits.length : 0;
    const radiusMm = hits.length
      ? hits.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / hits.length
      : 0;
    return { rho, hits, center: [cx, cy] as [number, number], radiusMm };
  });

  return { zFocusMm, chiefHit, rings };
}

/**
 * 在真实磁场中追迹不同视场角的斜入射主光线，记录固定像面上的相对径向拉伸与拉莫尔螺旋旋转（真实数值畸变对照）。
 * pivotZMm 控制扫描偏转支点（默认 -10 mm，对应上游单偏转斜穿极靴外围，可与 0 mm 中心双偏转对照）。
 */
export function traceNumericalDistortionGrid(
  dataset: LensFieldDataset,
  currentA = 1.8,
  voltageKv = 15,
  maxSlopeRad = 0.055,
  halfN = 3,
  pivotZMm = -10,
): {
  zPlaneMm: number;
  paraxialScaleMmPerRad: number;
  paraxialRotationRad: number;
  nodes: { ix: number; iy: number; ideal: [number, number]; actual: [number, number]; radialErrPct: number; spiralDeg: number }[];
} {
  const step = 0.06;
  const parax = traceAxisymmetricFocus(dataset, 0.08, currentA, voltageKv, step);
  const zPlaneMm = parax.focus ?? 9.62;
  const zStart = -17;
  const lever = pivotZMm - zStart;

  // 先用极小倾角测近轴线性比例与拉莫尔转角
  const tiny = 0.004;
  const refRay = traceGeneralRay(dataset, { x0: tiny * lever, y0: 0, slopeX: -tiny, zStart }, currentA, voltageKv, {
    step,
  });
  const refHit = intersectRayAtZ(refRay.points, zPlaneMm) ?? [1, 0];
  const paraxialScaleMmPerRad = Math.hypot(refHit[0], refHit[1]) / tiny;
  const paraxialRotationRad = Math.atan2(refHit[1], refHit[0]);
  const cos0 = Math.cos(-paraxialRotationRad);
  const sin0 = Math.sin(-paraxialRotationRad);

  const nodes = [];
  for (let iy = -halfN; iy <= halfN; iy++) {
    for (let ix = -halfN; ix <= halfN; ix++) {
      const sx = -(ix / halfN) * maxSlopeRad;
      const sy = -(iy / halfN) * maxSlopeRad;
      const idealX = (ix / halfN) * maxSlopeRad * paraxialScaleMmPerRad;
      const idealY = (iy / halfN) * maxSlopeRad * paraxialScaleMmPerRad;
      if (ix === 0 && iy === 0) {
        nodes.push({ ix, iy, ideal: [0, 0] as [number, number], actual: [0, 0] as [number, number], radialErrPct: 0, spiralDeg: 0 });
        continue;
      }
      const ray = traceGeneralRay(
        dataset,
        { x0: -sx * lever, y0: -sy * lever, slopeX: sx, slopeY: sy, zStart },
        currentA,
        voltageKv,
        { step },
      );
      const hit = intersectRayAtZ(ray.points, zPlaneMm) ?? [0, 0];
      // 去旋转至近轴参考坐标系，以便清晰读出离轴额外径向伸缩与拉莫尔螺旋扭转
      const ax = hit[0] * cos0 - hit[1] * sin0;
      const ay = hit[0] * sin0 + hit[1] * cos0;
      const rIdeal = Math.hypot(idealX, idealY);
      const rActual = Math.hypot(ax, ay);
      const radialErrPct = ((rActual - rIdeal) / rIdeal) * 100;
      let dAngle = Math.atan2(ay, ax) - Math.atan2(idealY, idealX);
      if (dAngle > Math.PI) dAngle -= 2 * Math.PI;
      if (dAngle < -Math.PI) dAngle += 2 * Math.PI;
      nodes.push({
        ix,
        iy,
        ideal: [idealX, idealY] as [number, number],
        actual: [ax, ay] as [number, number],
        radialErrPct,
        spiralDeg: (dAngle * 180) / Math.PI,
      });
    }
  }
  return { zPlaneMm, paraxialScaleMmPerRad, paraxialRotationRad, nodes };
}
