import { doublet } from '../../data/teaching-samples/nano';
import { computeProbePSF, convolveSpecimenWithPSF, type ProbeOpticalSpec } from './psf';

const n = 128,
  pitchNm = 0.25;
const pair = Float64Array.from({ length: n * n }, (_, i) =>
  doublet(((i % n) - n / 2) * pitchNm, (Math.floor(i / n) - n / 2) * pitchNm, 2),
);

export function focusImage(spec: ProbeOpticalSpec) {
  const q = computeProbePSF(spec, { grid: n, pitchNm, rings: 20 });
  const image = convolveSpecimenWithPSF(pair, q, 0.12);
  const psf = q.psf.map((v) => Math.log1p((80 * v) / q.peak) / Math.log(81));
  return {
    psf,
    image,
    d50: q.d50Nm,
    d80: q.d80Nm,
    mass: q.enclosedMass,
    row: image.slice(64 * n + 32, 64 * n + 96),
  };
}
