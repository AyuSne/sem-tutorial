import { describe, expect, it } from 'vitest';
import { computeApertureOptics } from '../aperture-optics';
import { computeCondenserOptics } from '../condenser-optics';
import { computeSelectorOptics, SELECTOR_AXIAL_Y } from '../deflector-selector';

describe('镜筒显示与物理边界', () => {
  it('五档孔径 × 71 档平移，分别判断束心和束边', () => {
    for (const [holeIdx, diameter] of [10, 20, 30, 60, 120].entries()) {
      for (let shift = -35; shift <= 35; shift++) {
        const result = computeApertureOptics({ mode: 1, holeIdx, shift, tilt: 0 });
        const left = shift - 23 - 4;
        const right = shift - 23 + 4;
        const radius = diameter / 2;
        expect(result.centerPassed).toBe(Math.abs(shift - 23) <= radius);
        expect(result.clipping).toBe(left >= radius || right <= -radius ? 'blocked'
          : left >= -radius && right <= radius ? 'clear' : 'partial');
        expect(result.aligned).toBe(shift === 23);
      }
    }
    const tilted = computeApertureOptics({ mode: 1, holeIdx: 2, shift: 23, tilt: 0.5 });
    expect(tilted.centerPassed).toBe(true);
    expect(tilted.aligned).toBe(false);
  });

  it('三种构型 × 六孔 × 111 档板厚，核对切线极限和入口轨迹', () => {
    for (const stages of [2, 3, 4] as const) {
      for (const [diskHole, diameter] of [30, 10, 20, 60, 120, 7.5].entries()) {
        for (let thick = 10; thick <= 120; thick++) {
          const result = computeSelectorOptics({ stages, diskHole, thick, misalign: 0 });
          const slope = diskHole === 0 || stages === 4 ? 0 : 0.1;
          const blocked = thick * slope >= diameter;
          expect(result.blocked).toBe(blocked);
          expect(result.overlap.trans > 0).toBe(!blocked);
          if (blocked) {
            expect(result.exitR).toBeNull();
            expect(result.exitAngleMrad).toBeNull();
            continue;
          }
          const [radius, height] = result.nodes[result.nodes.length - 2];
          expect(height).toBe(SELECTOR_AXIAL_Y.yObj);
          expect(radius * 500 / 2.55).toBeCloseTo(result.exitR!, 8);
          expect(result.exitR).toBe(stages === 2 && diskHole ? -100 : 0);
          expect(result.exitAngleMrad).toBe(stages === 2 && diskHole ? -100 : 0);
        }
      }
    }
  });

  it('回正量只改变入口位置，互不改变孔口与倾角', () => {
    for (const stages of [3, 4] as const) {
      for (const misalign of [-1, -0.75, 0, 0.9, 1]) {
        const result = computeSelectorOptics({ stages, diskHole: 1, thick: 45, misalign });
        expect(result.exitR).toBeCloseTo(40 * misalign, 8);
        expect(result.exitAngleMrad).toBe(0);
        expect(result.overlap.delta).toBe(stages === 4 ? 0 : 4.5);
      }
    }
  });

  it('用逐条弦长积分交叉核对双圆交集', () => {
    const slices = 20000;
    for (const thick of [11, 45, 75, 99]) {
      const result = computeSelectorOptics({ stages: 3, diskHole: 1, thick, misalign: 0 });
      let area = 0;
      for (let index = 0; index < slices; index++) {
        const height = (index + 0.5) * 10 / slices - 5;
        area += Math.max(0, 2 * Math.sqrt(25 - height ** 2) - thick / 10) * 10 / slices;
      }
      expect(result.overlap.trans).toBeCloseTo(area / (25 * Math.PI), 6);
    }
  });

  it('轴上点源的放大率和两孔电流均与独立解析解相符', () => {
    for (const v1 of [8, 10, 26, 46, 50, 52, 56]) {
      for (const v2 of [8, 10, 22, 32, 38]) {
        const result = computeCondenserOptics({ mode: 0, v1, v2, zoomLock: false });
        const sprayEdge = Math.abs(150 * (1 - 52 / v1));
        const apEdge = Math.abs(150 * (110 - v1) / v1 * (1 - 52 / v2));
        const spray = Math.min(1, (50 / sprayEdge) ** 2);
        expect(result.sprayRatio).toBeCloseTo(spray, 12);
        expect(result.transRatio).toBeCloseTo(Math.min(spray, (15 / apEdge) ** 2), 12);
        expect(result.d3).toBeCloseTo(20 * v1 * v2 / 100 / (110 - v1), 10);
        expect(result.tracks.reduce((sum, ray) => sum + ray.weight, 0)).toBeCloseTo(1, 12);
        expect(result.tracks.filter(ray => ray.passed).reduce((sum, ray) => sum + ray.weight, 0))
          .toBeCloseTo(result.transRatio, 12);
        for (const ray of result.tracks) {
          const sprayHit = ray.segs.find(([axial]) => axial === 152)!;
          const apHit = ray.segs.find(([axial]) => axial === 262);
          expect(Math.abs(sprayHit[1]) <= 50).toBe(!!apHit);
          if (apHit) expect(Math.abs(apHit[1]) <= 15).toBe(ray.passed);
          expect(ray.segs.at(-1)?.[0]).toBe(ray.passed ? 286 : apHit ? 262 : 152);
        }
      }
    }
  });
});
