import { expect, it } from 'vitest';
import { circularApertureOverlap } from '@/physics/deflector-selector';
import { traceBore } from './bore-section';

it('stops on the cylindrical wall and reproduces the overlap of the two openings', () => {
  for (const thickness of [10, 45, 80, 100, 120]) {
    for (const slope of [0, .1]) {
      const travel = thickness * slope / 5;
      let count = 0, through = 0, error = 0;
      for (let i = -100; i <= 100; i++) {
        for (let j = -100; j <= 100; j++) {
          const x = i / 100, z = j / 100;
          if (x*x + z*z >= 1) continue;
          count++;
          const ray = traceBore(x, z, travel);
          if (ray.passed) through++;
          else error = Math.max(error, Math.abs(Math.hypot(ray.end, z) - 1));
        }
      }
      expect(error).toBeLessThan(1e-12);
      expect(through / count).toBeCloseTo(circularApertureOverlap(10, thickness, slope).trans, 2);
    }
  }
});
