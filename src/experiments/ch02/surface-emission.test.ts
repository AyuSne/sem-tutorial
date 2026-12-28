import { expect, it } from 'vitest';
import { surfaceModel } from './surface-emission';

it('升温只改变热发射供给，不降低热枪功函数', () => {
  const initial = surfaceModel('tungsten', 2800);
  const hot = surfaceModel('tungsten', 3000);
  expect(initial.relative).toBe(1);
  expect(hot.relative).toBeCloseTo(3.98, 2);
  expect(hot.wall.peak).toEqual(initial.wall.peak);
});
it('冷场压薄三角势垒，肖特基降低含镜像项的势垒顶', () => {
  expect(surfaceModel('cold-feg', 3).wall.width).toBe(1.5);
  expect(surfaceModel('cold-feg', 5).wall.width).toBe(0.9);
  expect(surfaceModel('schottky', 0.1).wall.lowering).toBeCloseTo(0.37947, 5);
});
