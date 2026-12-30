import type { Point } from './transport';

// Uniform cubes. Half-open bounds [-span,span) in x/y and [0,span) in depth.
export const layersZ = 56,
  side = 2 * layersZ;
export function volumeData() {
  return {
    energy: new Float32Array(side * side * layersZ),
    outside: 0,
  };
}
export type Volume = ReturnType<typeof volumeData>;
export function bin3d(v: Volume, span: number, x: number, y: number, z: number, w: number) {
  const ix = Math.floor((x * layersZ) / span) + layersZ,
    iy = Math.floor((y * layersZ) / span) + layersZ,
    iz = Math.floor((z * layersZ) / span);
  if (ix < 0 || ix >= side || iy < 0 || iy >= side || iz < 0 || iz >= layersZ) {
    v.outside += w;
    return;
  }
  const p = ix + side * iy;
  v.energy[p + side * side * iz] += w;
}
export function plane(v: Volume, index: number) {
  return v.energy.subarray(index * side * side, (index + 1) * side * side);
}
export function exits(t: Point[]) {
  const end = t[t.length - 1];
  return end[2] === 0 && end[3] > 50;
}
