import { it, expect } from 'vitest';
import { preset, study } from './barrier-model';
it('keeps the vacuum level fixed while increasing the high energy tail', () => {
  const a = study(preset('hot')),
    b = study(preset('hotter'));
  expect(a.wall.peak).toBe(b.wall.peak);
  expect(b.count).toBeGreaterThan(a.count);
  expect(b.tail).toBeGreaterThan(a.tail);
  const custom = study({ ...preset('hot'), temperature: 3100, phi: 3.1 });
  expect(custom.same).toBeCloseTo(4.25, 2);
  expect(custom.tail * 1e6).toBeCloseTo(9.125, 2);
});
it('separates field slope and image lowering at the same normal energy', () => {
  const v = preset('schottky');
  expect(study({ ...v, mirror: false }).pass).toBe(false);
  expect(study({ ...v, field: 0 }).pass).toBe(false);
  expect(study(v).wall.lowering).toBeCloseTo(0.37946, 4);
  expect(study(v).pass).toBe(true);
});
it('narrows a triangular barrier and attenuates amplitude, not probability', () => {
  const v = preset('cold'),
    a = study(v),
    b = study({ ...v, field: 1.5 });
  expect(a.wall.width).toBe(1.5);
  expect(b.wall.width).toBe(3);
  expect(a.wave.at(-1)! ** 2 / a.wall.transmission).toBeCloseTo(1);
  expect(a.wall.transmission).toBeGreaterThan(b.wall.transmission);
  expect(study({ ...v, field: 0 }).wave).toHaveLength(0);
});
