import { capture } from '../counting-statistics.ts';
import { field } from '../detector-response.ts';
import { it, expect } from 'vitest';
import { random, baseline } from '../electron-transport/model.ts';
import { point, sampleAt } from '../../data/teaching-samples/atlas01.ts';
import { plane, fft, spectrum, sample } from './fourier.ts';
import { register } from './registration.ts';
import { gaussian, specimen } from './optics.ts';
import { schedule, exposure, basic, type Mode } from './schedule.ts';
import { acquire, standard, integrate } from './scan.ts';
import { physical, response, spread } from './response.ts';
import { measure, profile } from './metrology.ts';
import { grid } from './sampling.ts';

it('连续样品和五篇像素中心一致', () => {
  for (const i of [0, 12345, 40960, 76799]) {
    const p = point(i);
    expect(sampleAt(p.x, p.y)).toEqual(p);
  }
});
it('二维 FFT 往返、Parseval、条纹频率', () => {
  const u = random(2, 3),
    a = plane(64).map(() => u()),
    b = a.slice(),
    c = plane(64);
  fft(b, c);
  const sum = a.reduce((s, x) => s + x * x, 0);
  expect(b.reduce((s, x, i) => s + x * x + c[i] * c[i], 0) / b.length).toBeCloseTo(sum, 9);
  fft(b, c, true);
  expect(Math.max(...a.map((x, i) => Math.abs(x - b[i])))).toBeLessThan(1e-9);
  const { power } = spectrum(specimen(128, 0.5, 'bars'));
  expect(Math.abs((power.indexOf(Math.max(...power)) % 128) - 64)).toBe(8);
});
it('通量与平场，两个高斯的方差相加', () => {
  const a = plane(128);
  a[64 * 128 + 64] = 1;
  const b = gaussian(gaussian(a, 2), 3);
  expect(b.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 9);
  expect(b.reduce((s, x, i) => s + x * ((i % 128) - 64) ** 2, 0)).toBeCloseTo(13, 1);
  expect(gaussian(a.fill(0.6), 2).every((x) => Math.abs(x - 0.6) < 1e-8)).toBe(true);
});
it('角向平均核保留窗外质量，宽尾压低暗背景上的小目标', () => {
  const [se1, se2, bse] = response(baseline, 1024);
  for (const kernel of [se1, se2, bse]) {
    expect(kernel.every((x) => x >= 0)).toBe(true);
    expect(kernel.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(1 + 1e-8);
    expect(spread(plane(128).fill(0.12), kernel, 0.12).every((x) => Math.abs(x - 0.12) < 1e-8)).toBe(
      true,
    );
  }
  const { probe } = physical(1, 2, 1);
  expect(Math.max(...spread(probe, se1, 0.12))).toBeGreaterThan(Math.max(...spread(probe, se2, 0.12)));
  expect(() => response({ ...baseline, tilt: 10 })).toThrow();
});
it('时序含回扫，四种策略的每点总剂量守恒', () => {
  for (const mode of ['slow', 'line', 'frame', 'dcfi'] as Mode[]) {
    const s = { ...basic, mode, lineFly: 7, frameFly: 210 };
    const a = schedule(s);
    expect(a.dwell * a.visits).toBe(30);
    expect(a.time(511, 383, a.visits - 1) + a.dwell / 2 + 217).toBeCloseTo(a.elapsed, 7);
    if (mode !== 'slow')
      expect(a.time(0, 0, 1) - a.time(0, 0, 0)).toBe(mode === 'line' ? a.line : a.frame);
  }
  const a = exposure({ ...basic, nx: 1024, ny: 768, total: 1 }, 1000, 50),
    b = exposure({ ...basic, nx: 4096, ny: 3072, total: 1 / 16 }, 1000, 50);
  expect(a.dose).toBe(b.dose);
  expect(a.elapsed).toBe(b.elapsed);
  expect(a.pitch).toBe(0.9765625);
});
it('半格改变采样相位，超奈奎斯特条纹产生混叠', () => {
  const signal = (x: number) => Math.cos(2 * Math.PI * 0.75 * x);
  const a = grid(1, 0, signal),
    b = grid(1, 0.5, signal);
  expect(a[0]).not.toEqual(b[0]);
  expect(a.every((v, i) => Math.abs(v - gridAlias(i)) < 1e-8)).toBe(true);
  function gridAlias(i: number) {
    return Math.cos(0.5 * Math.PI * Math.round(((i % 128) - 64) / 8));
  }
});
it('无真值输入的整数与亚像素配准', () => {
  const g = gaussian(specimen(256, 0.5, 'gold'), 1.2);
  const move = (x: number, y: number) =>
    plane(128).map((_, i) => sample(g, 256, (i % 128) + 64 - x, Math.floor(i / 128) + 64 - y));
  for (const [x, y] of [
    [3, -5],
    [2.35, -1.42],
    [0.25, 0.35],
    [0.75, -0.2],
    [8.44, 5.44],
  ]) {
    const a = register(move(0, 0), move(x, y));
    expect(a.ok).toBe(true);
    expect(Math.hypot(a.x - x, a.y - y)).toBeLessThan(Number.isInteger(x) ? 1e-10 : 0.1);
  }
});
it('含噪 DCFI 的误差与公共区域，纹理缺失拒绝', () => {
  const a = acquire(standard);
  expect(a.shifts.every((s) => s.ok)).toBe(true);
  const rmse = Math.sqrt(
    a.shifts
      .slice(1)
      .reduce((s, v, i) => s + (v.x - a.truth[i + 1].x) ** 2 + (v.y - a.truth[i + 1].y) ** 2, 0) / 15,
  );
  expect(rmse).toBeLessThan(0.1);
  const aligned = integrate(a, 16, true),
    raw = integrate(a, 16, false);
  expect(aligned.coverage.at(-1)).toBeLessThan(16);
  expect(aligned.coverage[64 * 128 + 64]).toBe(16);
  const error = (image: Float64Array) =>
    image.reduce(
      (s, x, i) => s + (aligned.coverage[i] === 16 ? (x - a.frames[0][i] / a.scale) ** 2 : 0),
      0,
    );
  expect(error(aligned.image)).toBeLessThan(error(raw.image));
  for (const pattern of ['flat', 'bars'] as const) {
    const r = acquire({ ...standard, pattern });
    expect(integrate(r, 16, true).used).toBe(1);
  }
});
it('高斯阶跃边缘与测量拒绝', () => {
  const line = profile(gaussian(specimen(128, 0.1, 'edge'), 4), 64, 64, 0, 2)!;
  expect(Math.abs(measure(line, 0.1)!.width / (1.34898 * 0.4) - 1)).toBeLessThan(0.01);
  expect(measure(line.fill(0.33), 1)).toBeNull();
  expect(profile(plane(128), 1, 4, 0, 0)).toBeNull();
});

it('样品 01 第五篇原始计数与第六篇各次访问在 128² 视野逐点一致', () => {
  const raw = capture(field(false).se, 4, 4, 501);
  const s = acquire({
    ...standard,
    pattern: 'atlas',
    probe: 80 * 320 + 200,
    nx: 320,
    ny: 240,
    pitch: 50,
    total: 4,
    passes: 4,
    seed: 501,
    mode: 'frame',
    speed: 0,
  });
  const mismatches = s.frames[0].filter(
    (_, i) =>
      s.frames.reduce((sum, f) => sum + f[i], 0) !==
      raw.counts[(16 + Math.floor(i / 128)) * 320 + 136 + (i % 128)],
  );
  expect(mismatches.length).toBe(0);
});
