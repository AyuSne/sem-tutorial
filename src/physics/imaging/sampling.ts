import { plane, sample, type ImagePlane } from './fourier.ts';
import { random } from '../electron-transport/model.ts';
import { poisson } from '../counting-statistics.ts';
import { nanoSide as n } from '../../data/teaching-samples/nano.ts';
import { pitch } from './response.ts';
import { sampleAt, point } from '../../data/teaching-samples/atlas01.ts';
import { gray, sectorIntegrator, type Setup } from '../segmented-bse.ts';
import { responseAt } from '../detector-response.ts';

export function grid(
  p: number,
  phase: number,
  at: (x: number, y: number) => number,
  counts = 0,
  seed = 601,
  field = 16,
) {
  const step = field / n;
  const u = random(seed, 0),
    pixels = new Map<number, number>();
  const image = plane(n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = Math.round(((i - n / 2) * step) / p - phase),
        b = Math.round(((j - n / 2) * step) / p);
      const key = b * 65536 + a;
      if (!pixels.has(key)) {
        const mean = at((a + phase) * p, b * p);
        pixels.set(key, counts ? poisson(mean * counts, u) / counts : mean);
      }
      image[j * n + i] = pixels.get(key)!;
    }
  return image;
}
export function continuous(input: ImagePlane) {
  return (x: number, y: number) => {
    const a = x / pitch + n / 2,
      b = y / pitch + n / 2;
    return a < 0 || a > n - 1 || b < 0 || b > n - 1 ? 0.12 : sample(input, n, a, b);
  };
}
export function atlas(probe: number, channel: number, ideal: boolean, swap: boolean, detector?: Setup) {
  const integrate = detector && sectorIntegrator(detector.wd);
  const ref = point(probe);
  return (x: number, y: number) => {
    const px = ref.x + x / 1000,
      py = ref.y + y / 1000;
    if (px < 0 || py < 0 || px >= 16 || py >= 12) return 0;
    if (integrate && detector && channel) return gray(integrate(sampleAt(px, py), detector.ideal), channel, detector);
    const { l, r, se } = responseAt(sampleAt(px, py), ideal);
    const a = swap ? r : l,
      b = swap ? l : r;
    return [
      se,
      a / 0.32,
      b / 0.32,
      (a + b) / 0.64,
      0.5 + a - b,
      0.5 + (a + b ? (a - b) / (a + b) : 0) / 2,
    ][channel];
  };
}

export function bseGrid(input: { probe: number; channel: number; detector: Setup; span: number; pitch: number; phase: number }) {
  const { probe, channel, detector, span, pitch, phase } = input;
  const measure = atlas(probe, channel, detector.ideal, detector.swap, detector);
  return { input: grid(span / 128, 0, measure, 0, 0, span), output: grid(pitch, phase, measure, 0, 0, span) };
}
