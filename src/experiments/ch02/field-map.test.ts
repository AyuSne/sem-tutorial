import { it, expect } from 'vitest';
import { fieldMap, contours } from './field-map';

it('电势镜像对称，热枪杯压翻转近轴电子受力', () => {
  for (const alt of [false, true]) {
    const m = fieldMap('tungsten', alt);
    expect(m.sample(0.6, 0.2)).toBe(alt ? -500 : -200);
    expect(m.sample(0.8, 3)).toBe(10000);
    expect(m.vector(0, 0.025).ez > 0).toBe(alt);
    expect(m.vector(-0.2, 0.3).er).toBeCloseTo(-m.vector(0.2, 0.3).er);
  }
});
it('针尖枪的引出电势不变，第二间隙轴向场可反转', () => {
  for (const id of ['schottky', 'cold-feg'] as const)
    for (const alt of [false, true]) {
      const m = fieldMap(id, alt);
      expect(m.residual).toBeLessThan(0.00001);
      expect(m.sample(0.5, 1.5)).toBe(4000);
      expect(m.sample(0.8, 3)).toBe(alt ? 1000 : 20000);
      expect(m.vector(0, 1).ez).toBeLessThan(0);
      expect(m.vector(0, 2.25).ez > 0).toBe(alt);
      const refined = fieldMap(id, alt, 0.0125);
      expect(refined.vector(0, 2.25).ez > 0).toBe(alt);
      expect(refined.vector(0, 1).ez).toBeLessThan(0);
      expect(Math.abs(refined.sample(0, 2.25) / m.sample(0, 2.25) - 1)).toBeLessThan(0.03);
      expect(m.metals.some((p) => p.id === 'guard')).toBe(id === 'schottky');
    }
});
it('减速构型保留相同等势值的两个轴向交点', () => {
  const m = fieldMap('schottky', true);
  const hits = contours(m, [2500])[0].lines.flatMap(([r, z, s, w]) => [
    ...(r === 0 ? [z] : []),
    ...(s === 0 ? [w] : []),
  ]);
  expect(hits).toHaveLength(2);
  expect(hits[0]).toBeLessThan(1.45);
  expect(hits[1]).toBeGreaterThan(1.6);
  for (const z of hits) expect(m.sample(0, z)).toBeCloseTo(2500, 6);
});
