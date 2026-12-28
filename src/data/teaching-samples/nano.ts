import { random } from '../../physics/electron-transport/model.ts';
export const nanoSide = 128;
// nm，确定性教学标样，中心有一条已知的金颗粒边缘。
const u = random(6301, 0);
export const grains = [{ x: 11, y: 0, r: 11 }];
for (let j = -6; j <= 6; j++)
  for (let i = -6; i <= 6; i++) {
    const x = i * 15 + (u() - 0.5) * 8,
      y = j * 15 + (u() - 0.5) * 8,
      r = 1.5 + 5 * u();
    if (grains.every((g) => Math.hypot(x - g.x, y - g.y) > r + g.r + 0.8)) grains.push({ x, y, r });
  }
export function gold(x: number, y: number) {
  return grains.some((g) => (x - g.x) ** 2 + (y - g.y) ** 2 <= g.r ** 2) ? 0.84 : 0.14;
}
export function doublet(x: number, y: number, gap = 2) {
  return (Math.abs(x) - gap / 2 - 1) ** 2 + y * y <= 1 ? 0.88 : 0.12;
}
