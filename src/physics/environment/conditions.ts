import { acquire, displacement, integrate, region, standard, type Scan } from '../imaging/scan.ts';
import { schedule } from '../imaging/schedule.ts';
import { sample } from '../imaging/fourier.ts';
import { specimen, gaussian, fwhm } from '../imaging/optics.ts';

export const motionNames = {
  none: '无附加扰动',
  magnetic: '交变磁场',
  mechanical: '机械振动',
  drift: '松弛漂移',
  emission: '发射波动',
  combined: '漂移与工频',
};
export type Motion = keyof typeof motionNames;
export function motionPosition(
  scan: Scan,
  mode: Motion,
  frequency: number,
  amplitude: number,
  timeUs: number,
) {
  const base = displacement(scan, timeUs);
  const seconds = timeUs / 1e6;
  const phase = 2 * Math.PI * frequency * seconds;
  const wave = Math.sin(phase);
  const mechanical = wave * Math.exp(-seconds * 1.2) + 0.45 * Math.sin(phase * 0.37);
  const drift = amplitude * (seconds * 1.8 + 1 - Math.exp(-seconds * 3));
  const travel = mode === 'drift' || mode === 'combined' ? drift : 0;
  const offset =
    mode === 'mechanical' ? mechanical : mode === 'magnetic' || mode === 'combined' ? wave : 0;
  return { x: base.x + travel + amplitude * offset, y: base.y + travel * 0.3 };
}
export const referenceScan: Scan = { ...standard, mode: 'slow', speed: 0, total: 4, pattern: 'edge' };
export function movement(scan: Scan, mode: Motion, frequency: number, amplitude: number) {
  const clock = schedule(scan);
  const point = region(scan);
  const position = (time: number) => motionPosition(scan, mode, frequency, amplitude, time);
  const series = acquire(
    mode === 'emission' ? { ...scan, ripple: Math.min(90, amplitude * 10) } : scan,
    { position },
  );
  const rows = Array.from({ length: 128 }, (_, row) => {
    const time = clock.time(point.px, point.oy + row, 0);
    return { time, shift: position(time).x };
  });
  const advance = ((rows[1].time - rows[0].time) * frequency) / 1e6;
  const merged = integrate(series, clock.visits, scan.mode === 'dcfi');
  return {
    rows,
    image: merged.image,
    used: merged.used,
    advance,
    selected: series.frames[0][point.index],
    outside: series.outside,
  };
}

export function yieldCurve(energy: number) {
  return 0.15 + 1.68 * (energy / 0.6) * Math.exp(1 - energy / 0.6);
}
export const chargeDefaults = {
  energy: 3,
  current: 35,
  leakMs: 85,
  total: 6,
  passes: 4,
  neutral: false,
};
export function charging(
  settings: typeof chargeDefaults,
  seed = 601,
  source = gaussian(specimen(256, 0.5, 'gold'), 1.2 / fwhm / 0.5),
) {
  const scan: Scan = {
    ...standard,
    seed,
    mode: 'frame',
    passes: settings.passes,
    pA: settings.current,
    speed: 0,
    total: settings.total,
  };
  let charge = 0,
    peak = 0,
    previous = 0;
  const history: number[] = [];
  const lifetime = settings.leakMs * 1000;
  const series = acquire(scan, {
    source,
    response: (signal, column, row, time, dwell) => {
      const radius = Math.hypot(column - 64, row - 64) / 49;
      const mask = Math.max(0, 1 - radius ** 4);
      charge *= Math.exp(-(time - previous - dwell) / lifetime);
      const effective = Math.max(0.01, settings.energy + 0.12 * charge * mask);
      const balance = yieldCurve(effective) - 1;
      const rate = (mask * settings.current * balance) / 600000;
      const tau = settings.neutral && charge < 0 ? Math.min(200, lifetime) : lifetime;
      const decay = Math.exp(-dwell / tau);
      charge = charge * decay + rate * tau * (1 - decay);
      peak = Math.max(peak, Math.abs(charge));
      previous = time + dwell;
      if (column === 64) history.push(charge);
      if (mask === 0) return signal;
      const local = mask * Math.tanh(charge);
      const moved = sample(source, 256, column + 64 + local * 8, row + 64 + local * 3);
      return moved * Math.exp(-1.7 * local);
    },
  });
  return { image: integrate(series, scan.passes, false).image, peak, history };
}
