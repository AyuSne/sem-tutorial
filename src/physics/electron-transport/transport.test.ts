import reference from '../../../simulation/transport/reference.json';
import { describe, it, expect } from 'vitest';
import { simulation } from './transport.ts';
import { baseline, materials, rangeKO, random, cosine, type ElementId } from './model.ts';
import { measures, depthAt } from './statistics.ts';

describe('半无限平面输运', () => {
  it('重复、续算和轨迹抽样独立', () => {
    const a = simulation(baseline),
      b = simulation(baseline, { shown: 1 });
    a.run(64);
    const s = a.run(256),
      t = b.run(256);
    expect(s.traces[0]).toEqual(t.traces[0]);
    expect(s.layers.every((l, i) => l.map.every((v, k) => v === t.layers[i].map[k]))).toBe(true);
    expect(measures(s)).toEqual(measures(t));
    expect(simulation(baseline).run(256).traces[2]).toEqual(s.traces[2]);
    expect(simulation({ ...baseline, seed: 7 }).run(1).traces[0]).not.toEqual(s.traces[0]);
  });
  it('指数自由程、散射角分布', () => {
    const u = random(20, 42);
    let sum = 0,
      c = 0;
    for (let i = 0; i < 50000; i++) {
      sum -= Math.log(u());
      if (cosine(0.1, u()) <= 0) c++;
    }
    expect(Math.abs(sum / 50000 - 1)).toBeLessThan(0.02);
    expect(Math.abs(c / 50000 - 0.1 / 1.2)).toBeLessThan(0.006);
  });
  it('边界、计数、能量与趋势矩阵', () => {
    const prev = new Map<number, number>();
    for (const element of Object.keys(materials) as ElementId[]) {
      let d = 0;
      for (const keV of [1, 3, 5, 10, 15, 20, 30]) {
        const input = { ...baseline, element, keV },
          s = simulation(input).run(2048),
          { D, eta } = measures(s);
        expect(s.failed).toBe(0);
        expect(s.maxResidual).toBeLessThan(keV * 1e-5);
        expect((s.out + s.deposited) / s.count).toBeCloseTo(keV * 1000, 6);
        expect(s.layers[0].map.reduce((a, b) => a + b) + s.layers[0].overflow).toBeCloseTo(
          s.deposited,
          2,
        );
        expect(
          s.traces.every(
            (t) =>
              t.every(
                ([x, y, z, e], i) =>
                  Number.isFinite(x + y + z + e) && z >= 0 && e >= 0 && (!i || e <= t[i - 1][3]),
              ) &&
              (t.at(-1)![2] === 0 || t.at(-1)![3] === 0),
          ),
        ).toBe(true);
        expect(D).toBeGreaterThan(d);
        d = D;
        if (keV >= 10) {
          expect(D / rangeKO(input)).toBeGreaterThan(0.15);
          expect(D / rangeKO(input)).toBeLessThan(1.2);
        }
        if (element === 'C') prev.set(keV, eta);
        if (element === 'Au') expect(eta).toBeGreaterThan(prev.get(keV)! + 0.25);
        const x = s.layers[4];
        expect(x.source.some((v) => v > 0)).toBe(keV * 1000 > materials[element].edge);
        expect(x.emitted.every((v, i) => v <= x.source[i])).toBe(true);
      }
    }
  }, 30000);
  it('倾斜、低能截止与异常终止', () => {
    const s = simulation({ ...baseline, tilt: 70 }).run(2048);
    expect(measures(s).D).toBeLessThan(measures(simulation(baseline).run(2048)).D);
    const a = simulation(baseline, { limit: 1 }).run(5);
    expect(a.failed).toBe(5);
    expect(a.deposited + a.unresolved).toBeCloseTo(100000, 6);
    expect(() => simulation({ ...baseline, tilt: 85 })).toThrow();
  });
  it('加密步长和网格，检查表层与体积分布', () => {
    const a = simulation(baseline).run(4096),
      b = simulation(baseline, { step: 0.015, grid: 256 }).run(4096);
    for (const k of [0, 1, 2, 3, 4]) {
      const d = (s: typeof a) => depthAt(s.layers[k].emitted, s.span)!;
      expect(Math.abs(d(a) / d(b) - 1)).toBeLessThan(k === 0 ? 0.04 : 0.12);
    }
  });
  it('30 keV 与经验背散射曲线对照', () => {
    for (const element of Object.keys(materials) as ElementId[]) {
      const { Z } = materials[element];
      const empirical = -0.0254 + 0.016 * Z - 1.86e-4 * Z ** 2 + 8.3e-7 * Z ** 3;
      const eta = measures(simulation({ ...baseline, element, keV: 30 }).run(4096)).eta;
      expect(Math.abs(eta - empirical)).toBeLessThan(0.09);
    }
  });
  it('多种子收敛与独立回归区间', () => {
    const errors = [0, 0, 0];
    const row = reference.rows.find((r) => r.element === 'Si' && r.keV === 20)!.values.at(-1)!;
    const targetD = row.D[0],
      targetEta = row.eta[0];
    for (let seed = 1; seed <= 8; seed++) {
      const sim = simulation({ ...baseline, seed }, { shown: 0 });
      [256, 1024, 4096].forEach((n, j) => {
        const { eta, D } = measures(sim.run(n));
        errors[j] += (eta - targetEta) ** 2 + ((D - targetD) / targetD) ** 2;
        if (j === 2) {
          expect(eta).toBeGreaterThan(0.13);
          expect(eta).toBeLessThan(0.21);
          expect(D).toBeGreaterThan(2450);
          expect(D).toBeLessThan(2850);
        }
      });
    }
    expect(errors[2]).toBeLessThan(errors[0] * 0.5);
  }, 15000);
});

it('Cu K 壳层临界能量两侧可分辨', () => {
  for (const keV of [8.978, 8.979, 8.980]) {
    const s = simulation({ ...baseline, element: 'Cu', keV }).run(128);
    expect(s.layers[4].source.some((v) => v > 0)).toBe(keV > 8.979);
  }
});
