import { point, visible, width, height } from '../data/teaching-samples/atlas01.ts';

// 20 keV 块体参考值取输运趋势的近似量级，用于教学合成。
const eta = { C: 0.06, Si: 0.17, Cu: 0.32, Au: 0.54 };
export const signals = ['SE', '左 L', '右 R', 'COMPO', 'TOPO', '归一差'] as const;
export function mix(l: number, r: number) {
  const sum = l + r;
  return { sum, diff: l - r, ratio: sum > 0 ? (l - r) / sum : null };
}
export function responseAt(p: ReturnType<typeof point>, ideal: boolean) {
  const e = eta[p.material],
    a = visible(p.x, p.y, p.h, -1),
    b = visible(p.x, p.y, p.h, 1);
  const slope = 0.82 * p.nx;
  const l = e * 0.5 * (ideal ? 1 - slope : Math.max(0, p.nz - slope) * (a ? 1 : 0.25));
  const r = e * 0.5 * (ideal ? 1 + slope : Math.max(0, p.nz + slope) * (b ? 1 : 0.25));
  const se = 0.42 + 0.15 * e + 0.45 * (1 - p.nz) - 0.24 * p.nx - (a ? 0 : 0.23);
  return { l, r, se };
}
export function field(ideal: boolean) {
  const left = new Float32Array(width * height),
    right = left.slice(),
    se = left.slice(),
    z = left.slice();
  for (let i = 0; i < left.length; i++) {
    const p = point(i),
      { l, r, se: value } = responseAt(p, ideal);
    left[i] = l;
    right[i] = r;
    se[i] = value;
    z[i] = p.h;
  }
  return { left, right, se, z };
}
export function intensity(data: ReturnType<typeof field>, i: number, k: number, swap = false) {
  const a = data.left[i],
    b = data.right[i],
    l = swap ? b : a,
    r = swap ? a : b;
  const { sum, diff, ratio } = mix(l, r);
  return [data.se[i], l / 0.32, r / 0.32, sum / 0.64, 0.5 + diff, 0.5 + (ratio ?? 0) / 2][k];
}
export const annulus = { inner: 1.35, outer: 5, offset: 1.2 };
export function solidAngle(wd: number) {
  const { inner, outer, offset } = annulus,
    h = wd - offset;
  return 2 * Math.PI * (h / Math.hypot(h, inner) - h / Math.hypot(h, outer));
}
