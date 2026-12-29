import { expect, it } from 'vitest';
import { traceScan, rasterAt, lastTick, grayAt } from '../scan-optics';

it('returns to the pivot with a larger opposite kick and reaches the requested point', () => {
  for (const dual of [true, false]) {
    for (let x = -100; x <= 100; x++) {
      for (const y of [-65, 0, 65]) {
        const p = traceScan(x, y, dual);
        const slope = p.a + p.b;
        const hole = 73 * p.a + 72 * slope;
        expect(Math.abs(hole - p.atHole)).toBeLessThan(1e-12);
        expect(Math.abs(hole + 106 * slope - 1)).toBeLessThan(1e-12);
        expect(p.blocked).toBe(!dual && Math.hypot(x, y) * 145 / 251 > 16);
        if (dual) {
          expect(p.a).toBeLessThan(0);
          expect(p.b).toBeGreaterThan(-p.a);
          expect(p.displacement).toBe(0);
        }
      }
    }
  }
});

it('writes each pixel once with no writes on the 15 return strokes', () => {
  let written = 0, blanks = 0;
  for (let t = 0; t <= lastTick; t++) {
    const c = rasterAt(t);
    if (c.returning) {
      expect(c.gray).toBeNull();
      expect(c.x).toBeLessThan(rasterAt(t - 1).x);
      blanks++;
    } else {
      expect(c.row * 24 + c.col).toBe(written++);
      expect(c.gray).toBe(grayAt(c.col, c.row));
      expect(c.x).toBe(c.col - 11.5);
      expect(c.y).toBe(c.row - 7.5);
    }
    expect(c.completed).toBe(written);
  }
  expect([written, blanks]).toEqual([384, 75]);
});
