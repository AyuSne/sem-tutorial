import { describe, it, expect } from 'vitest';
import { pumping, transmission } from './vacuum';
import { charging, chargeDefaults, movement, referenceScan } from './conditions';
import { freshSurface, expose, overview } from './surface';
import { acquire, integrate, region } from '../imaging/scan';

describe('真空与采集扰动', () => {
  it('两段抽气负载守恒，缩短气层提高直达比例', () => {
    const result = pumping(80, 0.01, 20);
    expect(result.gun * 20).toBeCloseTo(result.toGun + 2e-7, 10);
    expect(result.column * 120 + result.toGun).toBeCloseTo(result.toColumn + 1e-4, 10);
    expect(pumping(80, 0.001, 20).gun).toBeLessThan(result.gun);
    expect(transmission(0, 1).fraction).toBe(1);
    expect(transmission(80, 5).fraction).toBeCloseTo(0.8331656, 6);
    expect(transmission(80, 10).fraction).toBeCloseTo(transmission(80, 5).fraction ** 2, 10);
  });
  it('零扰动复现样品 01 全部局部计数，保留 P03', () => {
    const scan = {
      ...referenceScan,
      nx: 320,
      ny: 240,
      pitch: 50,
      total: 1,
      pattern: 'atlas' as const,
      probe: 25800,
      seed: 501,
    };
    const result = movement(scan, 'none', 50, 0);
    expect(result.selected).toBe(29);
    expect(region(scan).index).toBe(8256);
    expect(result.image).toEqual(integrate(acquire(scan), 1, false).image);
  });
  it('逐行采样折叠 50 Hz，发射波动独立于位置', () => {
    const result = movement({ ...referenceScan, total: 30 }, 'magnetic', 50, 4);
    expect(result.advance).toBeCloseTo(0.768, 8);
    expect((1 - result.advance) * 384).toBeCloseTo(89.088, 6);
    const beam = movement(referenceScan, 'emission', 50, 5);
    expect(beam.rows.every((row) => row.shift === 0)).toBe(true);
    expect(beam.image).not.toEqual(movement(referenceScan, 'none', 50, 0).image);
  });
  it('电荷收支换向，等总驻留分次重访降低本例峰值', () => {
    const fast = charging(chargeDefaults);
    expect(fast.history.some((charge) => charge < 0)).toBe(true);
    expect(charging({ ...chargeDefaults, energy: 0.6 }).history.some((charge) => charge > 0)).toBe(true);
    expect(charging({ ...chargeDefaults, passes: 1 }).peak).toBeGreaterThan(fast.peak);
    expect(charging({ ...chargeDefaults, neutral: true }).peak).toBeLessThan(fast.peak);
  });
  it('表面交换守恒，停束散热并保留已发生的变化', () => {
    const surface = freshSurface();
    const input = { center: 18, intensity: 1, sensitive: true, supply: 1, spread: 0.2 };
    for (let repeat = 0; repeat < 6; repeat++) expose(surface, input);
    const sum = (field: Float64Array) => field.reduce((acc, value) => acc + value, 0);
    expect(sum(surface.mobile) + sum(surface.film)).toBeCloseTo(4096, 7);
    expect(surface.film[32 * 64 + 6]).toBeGreaterThan(surface.film[32 * 64 + 18]);
    const heat = sum(surface.heat),
      damage = sum(surface.damage),
      film = sum(surface.film);
    expose(surface, { ...input, intensity: 0 });
    expect(sum(surface.heat)).toBeLessThan(heat);
    expect(sum(surface.damage)).toBe(damage);
    expect(sum(surface.film)).toBe(film);
    expect(overview(surface).every(Number.isFinite)).toBe(true);
  });
});
