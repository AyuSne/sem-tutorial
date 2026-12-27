// 相对论带电粒子在轴对称静磁场中的四阶 Runge-Kutta 轨迹积分器。
// 坐标约定：z 沿电子束向下（mm），原点位于极靴间隙中面；沿束向俯视顺时针为正切向。
import { type LensFieldDataset, sampleLensField } from './lens-field';

export const ELECTRON_CHARGE = 1.602176634e-19;
export const ELECTRON_MASS = 9.1093837e-31;
export const SPEED_OF_LIGHT = 299792458;

export interface RaySample {
  x: number;
  y: number;
  z: number;
  r: number;
  a: number;
  b: number;
  d: number;
  t: number; // 累计飞行时间 (ps)
  bz: number; // 轴向磁场 (T)
  br: number; // 径向磁场 (T)
  vt: number; // 切向无量纲速度分量 v_θ / v
  vr: number; // 径向无量纲速度分量 v_r / v
  fr: number; // 径向无量纲洛伦兹力项
  ft: number; // 切向无量纲洛伦兹力项
  fz: number; // 轴向无量纲洛伦兹力项
  ux: number;
  uy: number;
  theta: number; // 累计拉莫尔转角 (rad)
}

export interface RayTraceResult {
  out: RaySample[];
  focus: number | null;
  maxDrift: number;
  speed: number; // 电子速率 (m/s)
}

export function traceLensRay(
  dataset: LensFieldDataset,
  r0: number,
  currentA: number,
  voltageKv: number,
  step = 0.04
): RayTraceResult {
  const gamma = 1 + (ELECTRON_CHARGE * voltageKv * 1000) / (ELECTRON_MASS * SPEED_OF_LIGHT * SPEED_OF_LIGHT);
  const speed = SPEED_OF_LIGHT * Math.sqrt(1 - 1 / (gamma * gamma));
  const q = -ELECTRON_CHARGE / (gamma * ELECTRON_MASS * speed * 1000);

  const out: RaySample[] = [];
  const rhs = (z: number, state: number[]): number[] => {
    const [x, y, a, b, d] = state;
    const r = Math.hypot(x, y);
    const [bz, br] = sampleLensField(dataset, r, z, currentA);
    const bx = (br * x) / (r || 1);
    const by = (br * y) / (r || 1);
    return [
      a / d,
      b / d,
      (q * (b * bz - d * by)) / d,
      (q * (d * bx - a * bz)) / d,
      (q * (a * by - b * bx)) / d,
      1e9 / speed / d,
    ];
  };

  let s = [r0, 0, 0, 0, 1, 0];
  let focus: number | null = null;
  let maxDrift = 0;
  let theta = 0;
  let prevPhi = 0;

  const totalSteps = Math.round(37 / step);
  for (let j = 0; j <= totalSteps; j++) {
    const z = -17 + j * step;
    const [x, y, a, b, d, t] = s;
    const r = Math.hypot(x, y);
    if (r > 1.69999 || d <= 0) break;

    const [bz, br] = sampleLensField(dataset, r, z, currentA);
    const ux = x / (r || 1);
    const uy = y / (r || 1);
    const vr = a * ux + b * uy;
    const vt = b * ux - a * uy;
    const fr = -vt * bz;
    const ft = vr * bz - d * br;
    const fz = vt * br;

    if (r > 1e-5) {
      const phi = Math.atan2(y, x);
      if (j > 0) {
        let dPhi = phi - prevPhi;
        if (dPhi > Math.PI) dPhi -= 2 * Math.PI;
        if (dPhi < -Math.PI) dPhi += 2 * Math.PI;
        theta += dPhi;
      }
      prevPhi = phi;
    }

    maxDrift = Math.max(maxDrift, Math.abs(Math.hypot(a, b, d) - 1));
    const sample: RaySample = { x, y, z, r, a, b, d, t, bz, br, vt, vr, fr, ft, fz, ux, uy, theta };

    if (focus === null && z > 0 && out.length > 2) {
      const prev = out[out.length - 1];
      const prev2 = out[out.length - 2];
      if (r >= prev.r && prev.r < prev2.r && prev.r < r0 * 0.1) {
        const delta = (prev2.r ** 2 - r ** 2) / (2 * (prev2.r ** 2 + r ** 2 - 2 * prev.r ** 2));
        focus = prev.z + delta * step;
      }
    }

    out.push(sample);
    const plus = (k: number[], hh: number) => s.map((val, idx) => val + k[idx] * hh);
    const A = rhs(z, s);
    const B = rhs(z + step / 2, plus(A, step / 2));
    const C = rhs(z + step / 2, plus(B, step / 2));
    const D = rhs(z + step, plus(C, step));
    s = s.map((val, idx) => val + (step * (A[idx] + 2 * B[idx] + 2 * C[idx] + D[idx])) / 6);
  }

  return { out, focus, maxDrift, speed };
}

export function locateRayTime(samples: readonly RaySample[], timePs: number): number {
  if (!samples.length) return 0;
  if (timePs <= samples[0].t) return 0;
  if (timePs >= samples[samples.length - 1].t) return samples.length - 1;
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].t < timePs) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
