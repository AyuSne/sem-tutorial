import { type Input } from '../electron-transport/model.ts';
import { simulation } from '../electron-transport/transport.ts';
import { computeProbePSF, type ProbeOpticalSpec } from '../aberration/psf.ts';
import { fft, plane, type ImagePlane } from './fourier.ts';
import { gaussian, fwhm } from './optics.ts';
import { doublet, nanoSide as n } from '../../data/teaching-samples/nano.ts';

export const pitch = 0.125;
// 统计相对于入射位置的横向贡献。窗外权重保留在归一化分母中。
export function response(input: Input, particles = 4096) {
  if (input.tilt !== 0) throw Error('径向核限正入射');
  const sim = simulation(input, { shown: 0 });
  const rings = [new Float64Array(192), new Float64Array(192), new Float64Array(192)];
  const totals = [0, 0, 0];
  sim.stats.project = (k, x, y, w) => {
    if (k < 1 || k > 3 || !w) return;
    const bin = Math.round(Math.sqrt(x * x + y * y) / pitch);
    totals[k - 1] += w;
    if (bin < 192) rings[k - 1][bin] += w;
  };
  const s = sim.run(particles);
  if (s.failed || totals.some((x) => !(x > 0))) throw Error('统计不足');
  return rings.map((ring, k) => {
    const result = plane(2 * n);
    for (let j = 0; j < ring.length; j++) {
      if (!ring[j]) continue;
      const count = j === 0 ? 1 : Math.ceil(8 * j);
      for (let a = 0; a < count; a++) {
        const angle = (2 * Math.PI * a) / count;
        const x = Math.round(j * Math.cos(angle)),
          y = Math.round(j * Math.sin(angle));
        if (Math.abs(x) >= n || Math.abs(y) >= n) continue;
        result[((x + 2 * n) % (2 * n)) + ((y + 2 * n) % (2 * n)) * 2 * n] += ring[j] / totals[k] / count;
      }
    }
    return result;
  });
}
export function spread(input: ImagePlane, kernel: ImagePlane, bg: number) {
  const data = plane(n * 2),
    im = plane(n * 2),
    kr = kernel.slice(),
    ki = plane(n * 2);
  input.forEach((v, i) => (data[(i % n) + 2 * n * Math.floor(i / n)] = v - bg));
  fft(data, im);
  fft(kr, ki);
  for (let i = 0; i < data.length; i++) {
    const r = data[i] * kr[i] - im[i] * ki[i];
    im[i] = data[i] * ki[i] + im[i] * kr[i];
    data[i] = r;
  }
  fft(data, im, true);
  return input.map((_, i) => Math.max(0, bg + data[(i % n) + 2 * n * Math.floor(i / n)]));
}
export function target(gap = 2, contrast = 1) {
  return plane(n).map(
    (_, i) =>
      0.12 +
      contrast * (doublet(((i % n) - n / 2) * pitch, (Math.floor(i / n) - n / 2) * pitch, gap) - 0.12),
  );
}
export function physical(beam: number, gap: number, contrast: number, probeSpec?: ProbeOpticalSpec) {
  const truth = target(gap, contrast);
  if (probeSpec) {
    const psf = computeProbePSF(probeSpec, { grid: n, pitchNm: pitch, rings: 16 });
    const probe = spread(truth, psf.fftKernel, 0.12);
    return { truth, probe };
  }
  const probe = gaussian(truth, beam / fwhm / pitch);
  return { truth, probe };
}
