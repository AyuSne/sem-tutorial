import { field } from '../detector-response.ts';
import { random } from '../electron-transport/model.ts';
import { poisson, emissionFactor } from '../counting-statistics.ts';
import { plane, sample, type ImagePlane } from './fourier.ts';
import { register, type Shift } from './registration.ts';
import { schedule, basic, type Schedule } from './schedule.ts';
import { gaussian, specimen, fwhm, type Pattern } from './optics.ts';
import { nanoSide as n } from '../../data/teaching-samples/nano.ts';

export type Scan = Schedule & {
  pitch: number;
  pA: number;
  seed: number;
  speed: number;
  hz: number;
  read: number;
  curved: boolean;
  pattern: Pattern | 'atlas';
  probe?: number;
  ripple?: number;
  gun?: string;
  voltageKv?:number;
  alphaMrad?:number;
};
export const standard: Scan = {
  ...basic,
  pitch: 0.5,
  pA: 50,
  seed: 601,
  speed: 1,
  hz: 0,
  read: 0,
  curved: false,
  pattern: 'gold',
};
export function displacement(s: Scan, us: number) {
  const t = us / 1e6,
    d = (t * s.speed) / s.pitch;
  return {
    x: d + (s.curved ? 0.6 * Math.sin(3 * t) : 0) + (s.hz ? 1.4 * Math.sin(2 * Math.PI * s.hz * t) : 0),
    y: 0.3 * d,
  };
}
export const identity: Shift = { x: 0, y: 0, ok: true, score: 0 };
export function region(s: Scan) {
  const px = s.pattern === 'atlas' ? (s.probe ?? 0) % s.nx : s.nx / 2;
  const py = s.pattern === 'atlas' ? Math.floor((s.probe ?? 0) / s.nx) : s.ny / 2;
  const ox = Math.max(0, Math.min(s.nx - n, px - n / 2)),
    oy = Math.max(0, Math.min(s.ny - n, py - n / 2));
  return { ox, oy, px, py, index: px - ox + (py - oy) * n };
}
export interface ScanEnvironment {
  source?: ImagePlane;
  position?: (timeUs: number) => {x: number; y: number};
  response?: (signal: number, column: number, row: number, timeUs: number, dwell: number) => number;
}
export function acquire(s: Scan, environment: ScanEnvironment = {}) {
  const clock = schedule(s),
    scale = ((s.pA * clock.dwell) / 0.1602176634) * 0.2;
  const size = 2 * n;
  const atlas = s.pattern === 'atlas';
  const source =
    s.pattern === 'atlas'
      ? Float64Array.from(field(false).se)
      : environment.source ?? gaussian(specimen(size, s.pitch, s.pattern), 1.2 / fwhm / s.pitch);
  const position = environment.position ?? ((time: number) => displacement(s, time));
  const { ox, oy, px, py } = region(s);
  const w = atlas ? s.nx : size,
    h = atlas ? s.ny : size;
  const frames: ImagePlane[] = [],
    shifts: Shift[] = [],
    truth: { x: number; y: number }[] = [];
  const t0 = position(clock.time(px, py, 0));
  let outside = false;
  for (let k = 0; k < clock.visits; k++) {
    const u = random(s.seed, k),
      read = random(s.seed ^ 0xa4351, k);
    const raw = plane(n);
    // 样品 01 遍历完整帧，随机流与第五篇逐像素相同。
    for (let i = 0; i < (atlas ? w * h : raw.length); i++) {
      const x = atlas ? (i % w) - ox : i % n,
        y = atlas ? Math.floor(i / w) - oy : Math.floor(i / n);
      const time = clock.time(x + ox, y + oy, k);
      const d = position(time);
      const a = x + (atlas ? ox : n / 2) - d.x,
        b = y + (atlas ? oy : n / 2) - d.y;
      const inside = x >= 0 && y >= 0 && x < n && y < n;
      if (a < 0 || b < 0 || a > w - 1 || b > h - 1) {
        if (inside) outside = true;
        continue;
      }
      const signal = sample(source, w, a, b);
      const response = environment.response?.(signal, x - d.x, y - d.y, time, clock.dwell) ?? signal;
      const expected = response * scale * emissionFactor(time,s.ripple??0);
      const count =
        poisson(expected, u) +
        (s.read ? s.read * Math.sqrt(-2 * Math.log(read())) * Math.cos(2 * Math.PI * read()) : 0);
      if (inside) raw[y * n + x] = count;
    }
    frames.push(raw);
    // 配准只接收两帧像素，真值由独立的时间模型记录。
    shifts.push(k && s.mode === 'dcfi' ? register(frames[0], raw) : identity);
    const d = position(clock.time(px, py, k));
    truth.push({ x: d.x - t0.x, y: d.y - t0.y });
  }
  const expected = plane(n).map(
    (_, i) => source[(i % n) + (atlas ? ox : n / 2) + (Math.floor(i / n) + (atlas ? oy : n / 2)) * w],
  );
  return { frames, shifts, truth, scale, outside, expected };
}
export type Series = ReturnType<typeof acquire>;
export function integrate(series: Series, upto: number, align: boolean, average = true) {
  const { frames, shifts, scale } = series,
    n = Math.sqrt(frames[0].length);
  const image = plane(n),
    coverage = plane(n);
  let used = 0;
  for (let k = 0; k < upto; k++) {
    const shift = align ? shifts[k] : identity;
    if (!shift.ok) continue;
    used++;
    for (let i = 0; i < image.length; i++) {
      const x = (i % n) + shift.x,
        y = Math.floor(i / n) + shift.y;
      if (x < 0 || y < 0 || x > n - 1 || y > n - 1) continue;
      coverage[i]++;
      image[i] += sample(frames[k], n, x, y);
    }
  }
  for (let i = 0; i < image.length; i++) image[i] /= scale * (average ? Math.max(1, coverage[i]) : 1);
  return { image, coverage, used };
}
