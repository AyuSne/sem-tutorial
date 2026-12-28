import { describe, it, expect } from 'vitest';
import { solve, shoot, triode } from '../gun.ts';
import { fluxSpectrum, barrier, richardson, coldCurrent, anode, planarLimit } from '../emission.ts';
import { available, probe, ids } from '../source.ts';
import { computeCondenserOptics } from '../condenser-optics.ts';
import { field } from '../detector-response.ts';
import { acquire, standard, region } from '../imaging/scan.ts';
import { capture } from '../counting-statistics.ts';
describe('电子源', () => {
  it('钨升温与平板极限', () => {
    expect(richardson(3000, 4.5) / richardson(2800, 4.5)).toBeCloseTo(3.98018, 4);
    expect(richardson(1800, 2.69, 120e4) * 177e-12 * 1e6).toBeCloseTo(20.23, 2);
    expect(planarLimit(100, 1)).toBeCloseTo(2334, 0);
  });
  it('三角势垒的解析积分', () => {
    for (const field of [0.1, 1, 3]) {
      const result = barrier(4.5, field, false);
      expect(result.width).toBeCloseTo(4.5 / field, 9);
      expect(result.action() / ((6.83089 * 4.5 ** 1.5) / field)).toBeCloseTo(1, 3);
    }
  });
  it('镜像势两个根与电流', () => {
    const result = barrier(2.7, 0.1, true);
    expect(result.lowering).toBeCloseTo(0.37947, 5);
    expect(result.potential(result.left)).toBeCloseTo(0, 9);
    expect(result.potential(result.right)).toBeCloseTo(0, 9);
    expect(coldCurrent(4.5, 3, true)).toBeGreaterThan(coldCurrent(4.5, 3, false)!);
  });
  it('供应谱积分与零场热尾', () => {
    expect(fluxSpectrum(2800, 4.5, 0, false).under).toEqual(0);
    expect(fluxSpectrum(300, 4.5, 3, true).under).toBeGreaterThan(0.99);
    expect(fluxSpectrum(1800, 2.7, 0.1, true).under).toBeLessThan(0.5);
  });
  it('双阳极首尾电势与能量', () => {
    for (const exit of [1, 20]) {
      expect(anode(exit, 4, 0.4).energy).toBe(4);
      expect(anode(exit, 4, 1).energy).toBe(exit);
      expect(anode(exit, 4, 1).potential).toBe(0);
    }
  });
  it('旋转对称场收敛与分环收支', () => {
    const coarse = solve(triode),
      fine = solve(triode, 0.0125);
    expect(Math.abs(coarse.cutoff / fine.cutoff - 1)).toBeLessThan(0.02);
    for (const field of [coarse, fine]) {
      expect(shoot(field, -500, 10000).share('返回')).toBeCloseTo(1);
      const beam = shoot(field, -200, 10000);
      expect(beam.share('通过')).toBeCloseTo(1);
      expect(Math.max(...beam.rays.map((ray) => ray.error))).toBeLessThan(15);
      expect(beam.read(0.1, 0.8)).toEqual(beam.read(-0.1, 0.8));
    }
  });
  it('亮度关系逆解、热源与虚源缩倍', () => {
    for (const id of ids)
      expect(available(id, 10, 5, probe(id, 10, 5, 50).dgNm)).toBeCloseTo(50, 8);
    expect(
      computeCondenserOptics({ mode: 0, sourceUm: 0.008, v1: 10, v2: 10, zoomLock: false }).d3,
    ).toBeCloseTo(0.00008, 7);
  });
  it('跨章波动与四帧逐像素复算', () => {
    const config = {
      ...standard,
      pattern: 'atlas' as const,
      probe: 25800,
      nx: 320,
      ny: 240,
      pA: 23,
      ripple: 15,
      passes: 4,
      mode: 'frame' as const,
      total: 2,
      speed: 0,
    };
    const raw = capture(field(false).se, config.total, 4, config.seed, 23, 15);
    const series = acquire(config);
    const { ox, oy } = region(config);
    const center = (80 - oy) * 128 + 200 - ox;
    expect(series.frames.reduce((sum, frame) => sum + frame[center], 0)).toBe(raw.counts[25800]);
  });
  it('同剂量计数与单像素期望', () => {
    const data = new Float32Array(12000).fill(0.5);
    const first = capture(data, 1, 1, 501, 50);
    expect(first.counts).toEqual(capture(data, 2, 1, 501, 25).counts);
    expect(first.counts.reduce((sum, item) => sum + item, 0) / data.length).toBeCloseTo(31.2, 0);
  });
});
