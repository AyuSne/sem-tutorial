import { describe, expect, it } from 'vitest';
import { computeApertureOptics } from '../aperture-optics';
import { computeCondenserOptics } from '../condenser-optics';
import { circularApertureOverlap, computeSelectorOptics } from '../deflector-selector';

describe('镜筒光学解析模块边界验证', () => {
  it('两级聚光镜：变焦锁焦模式锁定 d3 = 232 mm，关闭联动则漂移', () => {
    const locked = computeCondenserOptics({ mode: 1, v1: 12, v2: 10, zoomLock: true });
    expect(locked.zD3).toBeCloseTo(232, 6);
    expect(Math.abs(locked.drift)).toBeLessThan(1e-6);
    expect(locked.passedRays).toBeGreaterThan(0);

    const unlocked = computeCondenserOptics({ mode: 1, v1: 12, v2: 10, zoomLock: false });
    expect(Math.abs(unlocked.drift)).toBeGreaterThan(0.5);

    const hiRes = computeCondenserOptics({ mode: 0, v1: 8, v2: 10, zoomLock: true });
    const eds = computeCondenserOptics({ mode: 0, v1: 46, v2: 32, zoomLock: true });
    expect(hiRes.mTotal).toBeGreaterThan(eds.mTotal);
    expect(eds.transRatio).toBeGreaterThan(hiRes.transRatio);
  });

  it('物镜光阑：30 μm 为 1.0× 基准，电子对中 Shift = 23 μm / Tilt = 0 精准归心', () => {
    const base = computeApertureOptics({ mode: 0, holeIdx: 2, shift: 0, tilt: 0 });
    expect(base.hole.um).toBe(30);
    expect(base.alpha_mrad).toBeCloseTo(1.5, 6);
    expect(base.relCurrent).toBeCloseTo(1, 6);

    const aligned = computeApertureOptics({ mode: 1, holeIdx: 2, shift: 23, tilt: 0 });
    expect(aligned.aligned).toBe(true);
    expect(aligned.centerPassed).toBe(true);

    const misaligned = computeApertureOptics({ mode: 1, holeIdx: 2, shift: -12, tilt: 9.5 });
    expect(misaligned.aligned).toBe(false);
  });

  it('三/四级偏转选孔：四级与中心孔垂直穿孔通孔率 100%，三级厚板斜穿双圆交集严格单调递减直至截断', () => {
    expect(circularApertureOverlap(10, 45, 0).trans).toBe(1);
    const threeMid = circularApertureOverlap(10, 45, 0.1);
    expect(threeMid.trans).toBeGreaterThan(0.3);
    expect(threeMid.trans).toBeLessThan(0.6);
    expect(circularApertureOverlap(10, 100, 0.1).trans).toBe(0);

    const s4 = computeSelectorOptics({ stages: 4, diskHole: 1, thick: 80, misalign: 0 });
    expect(s4.overlap.trans).toBe(1);
    expect(s4.exitAngleMrad).toBe(0);
    expect(s4.exitR).toBe(0);

    const s2 = computeSelectorOptics({ stages: 2, diskHole: 1, thick: 45, misalign: 0 });
    expect(s2.exitAngleMrad).toBe(-100);
  });
});
