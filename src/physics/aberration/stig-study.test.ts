import { expect, it } from 'vitest';
import { compensation, quadrupole, stigStudy } from './stig-study';

it('X crossing leaves a Y line, with a broad circular midplane', () => {
  const m = stigStudy(100, 0, 0, 0);
  expect(m.r).toBe(1);
  expect(m.ray(-1, 0)).toEqual([0, 0]);
  expect(m.ray(-1, Math.PI / 2)[1]).toBe(2);
  expect([-1, 0, 1].map((z) => m.slice(z).long)).toEqual([90, null, 0]);
  expect(m.slice(0).u).toBe(1);
});
it('rotates both lines together and cancels in double angle space', () => {
  for (const angle of [0, 30, 45, 67, 90, 135, 179]) {
    const [x, y] = compensation(100, angle);
    const m = stigStudy(100, angle, 0, 0);
    expect(m.slice(1).long).toBeCloseTo(angle);
    expect(Math.abs(m.slice(-1).long! - angle)).toBeCloseTo(90);
    const fixed = stigStudy(100, angle, x, y);
    expect(fixed.r).toBe(0);
    expect(fixed.slice(0).u).toBe(0);
    expect(fixed.slice(1).long).toBeNull();
  }
  expect(stigStudy(100, 30, -50, 0).r).toBeCloseTo(Math.sqrt(0.75));
});
it('normal and skew fields squeeze along 0 and 45 degrees for positive drives', () => {
  expect(quadrupole(1, 0, 1, 0)).toMatchObject({ by: 1, fx: -1 });
  expect(quadrupole(0, 1, 1, 1)).toMatchObject({ fx: -1, fy: -1 });
  for (const [x, y] of [
    [1, 0],
    [0.5, 0.6],
    [-1, 1],
  ]) {
    const { bx, by, fx, fy } = quadrupole(0.5, -0.8, x, y);
    expect(bx * fx + by * fy).toBeCloseTo(0);
  }
});
