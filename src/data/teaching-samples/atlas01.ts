import type { ElementId } from '../../physics/electron-transport/model.ts';
export const width = 320,
  height = 240;
export const elements: ElementId[] = ['C', 'Si', 'Cu', 'Au'];
export const defaultProbe = 80 * width + 200;
// 视野 16 × 12 µm，坐标原点在左上，表面高度向上为正。
export function relief(x: number, y: number) {
  const r = Math.hypot(x - 13, y - 8);
  const ridge = Math.max(0, 1 - Math.abs(x - 3) / 2) * Math.max(0, Math.min(1, 2 - Math.abs(y - 8)));
  const step = Math.min(
    1,
    Math.max(0, (x - 6.4) * 8),
    Math.max(0, (9.6 - x) * 8),
    Math.max(0, (1.4 - Math.abs(y - 8)) * 8),
  );
  const pit = Math.max(0, 1 - (r * r) / 3);
  const grooves = y > 10.4 && y < 11.6 ? 0.05 * Math.sin(12 * x) : 0;
  return ridge + step * 0.45 - pit * 0.68 + grooves;
}
export function point(index: number) {
  const x = ((index % width) + 0.5) / 20,
    y = (Math.floor(index / width) + 0.5) / 20;
  return sampleAt(x,y)
}
export function sampleAt(x:number,y:number){
  const column = Math.floor(x / 4),
    inlay = Math.hypot(x - 2 - column * 4, y - 3.4) < 1.52;
  const material: ElementId = inlay ? elements[column] : y < 5.65 ? (x < 8 ? 'Cu' : 'C') : 'Cu';
  const id = inlay
    ? 'P0' + (column + 1)
    : y < 5.65
      ? '平面'
      : y > 10
        ? '沟槽'
        : x < 5
          ? '凸脊'
          : x < 11
            ? '平台'
            : '凹坑';
  const h = relief(x, y),
    dx = (relief(x + 0.05, y) - relief(x - 0.05, y)) * 10,
    dy = (relief(x, y + 0.05) - relief(x, y - 0.05)) * 10;
  const len = Math.hypot(dx, dy, 1);
  return { x, y, h, id, material, nx: -dx / len, ny: -dy / len, nz: 1 / len };
}
export function visible(x: number, y: number, h: number, side: number) {
  for (let i = 1; i <= 25; i++) if (relief(x + side * i * 0.08, y) > h + i * 0.04 + 1e-12) return false;
  return true;
}
