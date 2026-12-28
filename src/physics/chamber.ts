export const annulus = { inner: 1.35, outer: 5, offset: 1.2, thickness: 0.31, gap: 0.024 };
export const mount = {
  poleBore: 1.4, holder: 4.25, grid: 10, gridHeight: 2.2, meshRadius: 1.65,
  lensBore: 0.11, lensOuter: 3.5, lensHeight: 5, edsAngle: 35, edsDistance: 9,
};
export const segments = ['A', 'B', 'C', 'D'] as const;
export const quadrants = [
  { horizontal: -1, depth: -1, start: 2 },
  { horizontal: -1, depth:  1, start: 3 },
  { horizontal:  1, depth: -1, start: 1 },
  { horizontal:  1, depth:  1, start: 0 },
];
export const defaultWD = 8.5;
export const radians = Math.PI / 180;

export function clearance(wd: number, tilt: number, inserted: boolean) {
  const height = wd - (inserted ? annulus.offset : 0.24);
  return height - mount.holder * Math.abs(Math.sin(tilt * radians));
}

export function solidAngle(wd: number) {
  const height = wd - annulus.offset;
  if (!(height > 0)) throw RangeError('样品须位于探测面下方');
  return 2 * Math.PI * (height / Math.hypot(height, annulus.inner)
    - height / Math.hypot(height, annulus.outer));
}

export function activeAngle(wd: number, mask: number) {
  const span = Math.PI / 2 - annulus.gap;
  return quadrants.reduce((sum, _, index) => sum + ((mask & (1 << index)) ? 0 : span), 0)
    * solidAngle(wd) / (2 * Math.PI);
}
