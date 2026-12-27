import { it, expect } from 'vitest';
import { annulus, solidAngle, mix, field } from './detector-response';
import { sidePath, lensPath } from './collection';
import { capture, poisson, mapGray } from './counting-statistics';
import { random, baseline, modelVersion } from './electron-transport/model';
import { simulation } from './electron-transport/transport';
import { accept, protocolVersion, type Result } from '../workers/transport-protocol';

it('环形立体角独立面积求积及主孔净空', () => {
  for (let wd = 5; wd <= 12; wd += 0.5) {
    const h = wd - annulus.offset,
      dr = (annulus.outer - annulus.inner) / 1000;
    let omega = 0;
    for (let j = 0; j < 1000; j++) {
      const r = annulus.inner + (j + 0.5) * dr;
      omega += (2 * Math.PI * r * h * dr) / (r * r + h * h) ** 1.5;
    }
    expect(omega).toBeCloseTo(solidAngle(wd), 5);
    expect(lensPath(wd, 0).every(([x, , z]) => Math.hypot(x, z) < annulus.inner)).toBe(true);
  }
  expect(sidePath(250, 0.8, 7).at(-1)![0]).toBe(-10);
  expect(sidePath(-50, 0.8, 7).at(-1)![0]).toBeGreaterThan(0);
  expect(sidePath(-50, 0.23, 7, 15000).at(-1)![0]).toBe(-10);
});
it('分瓣交换及理想算例', () => {
  expect(mix(80, 20)).toEqual({ sum: 100, diff: 60, ratio: 0.6 });
  expect(mix(0, 0).ratio).toBeNull();
  const f = field(true);
  for (const i of [1000, 160 * 320 + 45, 160 * 320 + 80]) {
    const a = mix(f.left[i], f.right[i]),
      b = mix(f.right[i], f.left[i]);
    expect(a.sum).toBe(b.sum);
    expect(a.diff + b.diff).toBe(0);
    expect(Math.abs(a.ratio!)).toBeLessThanOrEqual(1);
    if (i === 1000) expect(a.diff).toBe(0);
  }
});
it('泊松均值、方差与等剂量', () => {
  for (const mean of [0.1, 4, 10, 100, 1200]) {
    const u = random(501, 0),
      n = 50000;
    let sum = 0,
      sq = 0;
    for (let i = 0; i < n; i++) {
      const x = poisson(mean, u);
      sum += x;
      sq += (x - mean) ** 2;
    }
    expect(Math.abs(sum / n - mean)).toBeLessThan(5 * Math.sqrt(mean / n));
    expect(Math.abs(sq / n / mean - 1)).toBeLessThan(0.06);
  }
  const signal = new Float32Array(20000).fill(0.5);
  const a = capture(signal, 1, 1, 5),
    b = capture(signal, 4, 1, 5),
    c = capture(signal, 4, 4, 5);
  expect(Math.sqrt(b.scale / a.scale)).toBe(2);
  expect(b.scale).toBe(c.scale);
  expect(Math.abs(b.counts.reduce((s, v, i) => s + v - c.counts[i], 0) / signal.length)).toBeLessThan(
    0.5,
  );
});
it('映射保留计数，端点与越界分开统计', () => {
  const raw = { counts: Uint32Array.of(0, 1, 2, 3), scale: 2 };
  const m = mapGray(raw, 1, 0);
  expect([m.dark, m.light, m.bins[255]]).toEqual([0, 1, 2]);
  expect(mapGray(raw, 2, -10).dark).toBe(1);
  expect([...raw.counts]).toEqual([0, 1, 2, 3]);
});
it('过期、重挂载、重复预览与协议不匹配', () => {
  const job = {
    revision: 43,
    instanceId: 'a',
    modelVersion,
    protocolVersion,
    input: baseline,
    target: 4096,
  };
  const r: Result = { ...job, phase: 'preview', stats: simulation(baseline).run(256) };
  expect(accept(job, r, 0)).toBe(true);
  expect(accept(job, r, 256)).toBe(false);
  expect(accept(job, r, 4096)).toBe(false);
  for (const change of [
    { instanceId: 'b' },
    { revision: 42 },
    { protocolVersion: 0 },
    { modelVersion: 'old' },
  ])
    expect(accept(job, { ...r, ...change }, 0)).toBe(false);
});
