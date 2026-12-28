import { sample, type ImagePlane, spectrum } from './fourier.ts';
import { fwhm, gaussian, specimen } from './optics.ts';
import { spread } from './response.ts';
import { computeProbePSF, type ProbeOpticalSpec } from '../aberration/psf.ts';
import { random } from '../electron-transport/model.ts';
import { poisson } from '../counting-statistics.ts';
import { nanoSide as n } from '../../data/teaching-samples/nano.ts';
export const diagnostic = {
  effect: 0,
  focus: 0,
  amount: 1,
  noise: 0,
  seed: 91,
  edge: false,
  gain: 1,
  offset: 0,
  probeSpec: undefined as ProbeOpticalSpec | undefined,
};
export function diagnose(v: typeof diagnostic) {
  const pitch = !v.probeSpec && v.effect === 5 ? 0.25 : 0.5;
  const source = specimen(n, pitch, v.edge ? 'edge' : 'gold');
  let data: ImagePlane;
  if (v.probeSpec) {
    const shiftedSpec: ProbeOpticalSpec = {
      ...v.probeSpec,
      defocusNm: v.probeSpec.defocusNm + v.focus * 250,
    };
    const psf = computeProbePSF(shiftedSpec, { grid: n, pitchNm: pitch, rings: 16 });
    data = spread(source, psf.fftKernel, v.edge ? 0.49 : 0.14);
  } else {
    const sigma = (a: number) => Math.hypot((v.effect === 5 ? 4.5 : 1) / fwhm, v.focus - a) / pitch;
    data = gaussian(
      source,
      sigma(v.effect === 1 ? v.amount : 0),
      sigma(v.effect === 1 ? -v.amount : 0),
    );
    if (v.effect === 2) {
      const k = Math.round(2 + v.amount * 3);
      data = data.map((_, i) => data[Math.floor((i % n) / k) * k + Math.floor(i / n / k) * k * n]);
    }
    if (v.effect === 3)
      data = data.map((_, i) =>
        sample(
          data,
          n,
          Math.max(0, Math.min(n - 1, (i % n) - (Math.floor(i / n) - n / 2) * 0.14 * v.amount)),
          Math.floor(i / n),
        ),
      );
  }

  const u = random(v.seed, 0),
    dose = v.noise > 0 ? 100 / v.noise ** 2 : 0;
  const raw = data.map((x) => (dose ? poisson(x * dose, u) / dose : x));
  const image = raw.map((x) => Math.min(1, Math.max(0, x * v.gain + v.offset / 255)));
  return { pitch, image, ...spectrum(image) };
}
export function profile(image: ImagePlane, x: number, y: number, angle: number, band: number) {
  const c = Math.cos((angle * Math.PI) / 180),
    s = Math.sin((angle * Math.PI) / 180);
  const line = new Float64Array(33);
  for (let i = 0; i < 33; i++)
    for (let j = -band; j <= band; j++) {
      const a = x + (i - 16) * c - j * s,
        b = y + (i - 16) * s + j * c;
      if (a < 0 || b < 0 || a > n - 1 || b > n - 1) return null;
      line[i] += sample(image, n, a, b) / (band * 2 + 1);
    }
  return line;
}
export function measure(line: ImagePlane, pitch: number) {
  const left = line.slice(0, 5),
    right = line.slice(-5);
  const mean = (a: ImagePlane) => a.reduce((s, x) => s + x, 0) / a.length;
  const lo = mean(left),
    hi = mean(right),
    contrast = Math.abs(hi - lo);
  if (contrast < 0.1 || line.some((x) => x <= 0 || x >= 1)) return null;
  const norm = line.map((x) => (x - lo) / (hi - lo));
  function cross(threshold: number) {
    const hits = [];
    for (let i = 1; i < line.length; i++) {
      if (norm[i - 1] < threshold !== norm[i] < threshold)
        hits.push(i - 1 + (threshold - norm[i - 1]) / (norm[i] - norm[i - 1]));
    }
    return hits.length === 1 ? hits[0] : NaN;
  }
  const a = cross(0.25),
    b = cross(0.75);
  if (!(b - a >= 1 && a >= 4 && b <= line.length - 5)) return null;
  return { a, b, width: (b - a) * pitch, lo, hi };
}
