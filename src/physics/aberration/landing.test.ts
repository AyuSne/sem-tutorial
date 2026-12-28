import { describe, expect, it } from 'vitest';
import { computeDeceleration, stageProfile } from './deceleration.ts';
import { simulation } from '../electron-transport/transport.ts';
import { baseline, transportNote } from '../electron-transport/model.ts';

const setup = {
  vColKv: 5, biasKv: 4, wdMm: 3, alphaColMrad: 3,
  csMagMm: 2, ccMagMm: 4, deltaEEv: 0.7, reducedBrightness: 1e8, currentPa: 10,
};

describe('轴向着陆、临界和反射', () => {
  it.each([4.97, 4.99, 4.99995, 5, 5.01, 6])('偏压幅值 %s kV', biasKv => {
    const result = computeDeceleration({ ...setup, biasKv });
    const ray = result.gapTrajectories.rays[2];
    const end = ray.at(-1)!;
    const chart = stageProfile(result).at(-1)!;
    expect(result.state).toBe(biasKv < 5 ? 'landed' : biasKv === 5 ? 'critical' : 'reflected');
    expect(result.transportReady).toBe(false);
    expect(result.signalReady).toBe(false);
    expect(result.eLandingKeV).toBeCloseTo(Math.max(0, 5 - biasKv), 12);
    expect(end.zMm).toBe(biasKv > 5 ? 0 : 3);
    expect(end.energyKeV).toBeCloseTo(biasKv > 5 ? 5 : 5 - biasKv, 12);
    expect(chart.stageDecelKeV).toBe(result.eLandingKeV);
    expect(chart.s).toBeCloseTo(0.82 + 0.18 * Math.min(1, 5 / biasKv), 12);
    expect(Math.max(...ray.map(point => point.zMm))).toBeCloseTo(Math.min(3, 15 / biasKv), 12);
    for (const point of ray) {
      expect(point.energyKeV).toBeCloseTo(5 - biasKv * point.zMm / 3, 11);
    }
  });

  it('改变电压时更新转折点', () => {
    for (const [voltage, height] of [[5, 0.5], [5.5, 0.25]]) {
      const state = computeDeceleration({ ...setup, vColKv: voltage, chargeShiftKv: 2 });
      expect(state.mirrorTurnHeightMm).toBeCloseTo(height, 12);
      expect(state.decelBudget).toBeNull();
    }
  });

  it('区分可着陆、可输运和倾斜场示意', () => {
    for (const [voltage, bias, charge, energy] of [[10,9.5,0.4,0.1],[10,9.5,0,0.5],[5.1,3.9,0.2,1],[10,8.5,0,1.5]]) {
      const result = computeDeceleration({ ...setup, vColKv: voltage, biasKv: bias, chargeShiftKv: charge });
      expect(result.state).toBe('landed');
      expect(result.eLandingKeV).toBe(energy);
      expect(result.transportReady).toBe(energy >= 1);
    }
    expect(computeDeceleration({ ...setup, tiltDeg: 25 }).transportReady).toBe(false);
    expect(computeDeceleration({ ...setup, tiltDeg: 25, biasKv: 0 }).transportReady).toBe(true);
    expect(transportNote('Au', 20)).toContain('偏差');
  });
});

describe('跨章保留非整数能量', () => {
  it.each([['Si', 1.5, false], ['Si', 2, true], ['Cu', 8.5, false], ['Cu', 9, true]] as const)(
    '%s 在 %s keV 的特征线激发', (element, energy, excited) => {
      const { eLandingKeV } = computeDeceleration({ ...setup, vColKv: 10, biasKv: 10 - energy });
      const stats = simulation({ ...baseline, element, keV: eLandingKeV }).run(128);
      expect(stats.failed).toBe(0);
      expect(stats.layers[4].emitted.some(weight => weight > 0)).toBe(excited);
    });
});
