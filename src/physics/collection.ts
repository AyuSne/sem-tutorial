import { annulus, mount } from './chamber.ts';
export type Path = [number, number, number][];
export const gridX = mount.grid;
export const collectorHeight = mount.lensHeight;
// 用 mm、ns 和 V 表示的电子荷质比。
const q = 0.175882;
export function sidePath(bias: number, angle: number, wd: number, energy = 4) {
  const v = Math.sqrt(2 * q * energy),
    vx = -v * Math.cos(angle),
    vy = v * Math.sin(angle);
  const acc = (-q * bias) / gridX;
  const path: Path = [];
  for (let i = 0; i <= 320; i++) {
    const t = (i * 0.08) / v,
      x = vx * t + 0.5 * acc * t * t,
      y = vy * t;
    if (x <= -gridX) {
      const [last, h] = path.at(-1)!;
      path.push([-gridX, h + ((y - h) * (-gridX - last)) / (x - last), 0]);
      break;
    }
    if (x > 6 || y > wd - annulus.offset) break;
    path.push([x, y, 0]);
  }
  return path;
}
export function lensPath(wd: number, phi: number) {
  const omega = 175.882 * 0.021,
    v = Math.sqrt(2 * q * 3),
    vy = Math.sqrt(2 * q),
    a = q * 10;
  const tEnd = (Math.sqrt(vy ** 2 + 2 * a * (wd + collectorHeight)) - vy) / a;
  const path: Path = [];
  for (let i = 0; i <= 180; i++) {
    const t = (tEnd * i) / 180,
      angle = phi + omega * t;
    path.push([
      (v / omega) * (Math.sin(angle) - Math.sin(phi)),
      vy * t + 0.5 * a * t * t,
      (v / omega) * (Math.cos(angle) - Math.cos(phi)),
    ]);
  }
  return path;
}
