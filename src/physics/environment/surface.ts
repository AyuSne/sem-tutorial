import { plane, sample, type ImagePlane } from '../imaging/fourier.ts';
import { specimen } from '../imaging/optics.ts';
import { computeProbePSF, convolveSpecimenWithPSF } from '../aberration/psf.ts';
import { acquire, integrate, standard } from '../imaging/scan.ts';

const size = 64;
export function freshSurface() {
  return { mobile: plane(size).fill(1), film: plane(size), heat: plane(size), damage: plane(size) };
}
export type Surface = ReturnType<typeof freshSurface>;

function exchange(field: ImagePlane, rate: number) {
  const next = field.slice();
  function flow(first: number, second: number) {
    const flux = rate * (field[first] - field[second]);
    next[first] -= flux;
    next[second] += flux;
  }
  for (let index = 0; index < field.length; index++) {
    if (index % size) flow(index, index - 1);
    if (index >= size) flow(index, index - size);
  }
  field.set(next);
}

export type Exposure = {
  center: number;
  intensity: number;
  supply: number;
  sensitive: boolean;
  spread: number;
};
export function expose(state: Surface, settings: Exposure) {
  const { mobile, film, heat, damage } = state;
  for (let row = 0; row < 24; row++) {
    if (row % 3 === 0) {
      exchange(mobile, settings.spread);
      exchange(heat, 0.18);
      for (let index = 0; index < heat.length; index++) heat[index] *= 0.76;
    }
    for (let column = settings.center - 12; column < settings.center + 12; column++) {
      const index = (20 + row) * size + column;
      const deposit = mobile[index] * (1 - Math.exp(-settings.intensity * 0.48 * settings.supply));
      mobile[index] -= deposit;
      film[index] += deposit;
      heat[index] += settings.intensity;
      if (settings.sensitive) damage[index] += settings.intensity * (0.045 + 0.08 * heat[index] ** 2);
    }
  }
}

const source = specimen(256, 0.5, 'gold');
const kernels = new Map<string, ReturnType<typeof computeProbePSF>>();

export function surfaceResponse(state: Surface, focus = 0, astig = 0) {
  const material = source.map((value, index) => {
    const column = (index % 256) - 64,
      row = Math.floor(index / 256) - 64;
    if (column < 0 || row < 0 || column > 127 || row > 127) return value;
    const local = (field: ImagePlane) =>
      sample(field, size, Math.min(63, column / 2), Math.min(63, row / 2));
    const shift = Math.tanh(local(state.damage) * 0.13);
    const center = column < 64 ? 36 : 92;
    return (
      sample(source, 256, 64 + column + (column - center) * shift, 64 + row + (row - 64) * shift) *
      Math.exp(-0.72 * local(state.film))
    );
  });
  const key = focus + '/' + astig;
  let probe = kernels.get(key);
  if (!probe) {
    probe = computeProbePSF(
      {
        voltageKv: 10,
        alphaMrad: 5.5,
        defocusNm: focus - 45,
        csMm: 2,
        ccMm: 4,
        deltaEEv: 0.6,
        astigNm: astig,
        astigAngleDeg: 32,
        sourceNm: 0.85,
      },
      { grid: 256, pitchNm: 0.5 },
    );
    if (kernels.size >= 4) kernels.clear();
    kernels.set(key, probe);
  }
  return convolveSpecimenWithPSF(material, probe);
}
export function overview(state: Surface, seed = 601) {
  const recorded = acquire(
    { ...standard, seed, mode: 'slow', speed: 0, total: 2 },
    { source: surfaceResponse(state) },
  );
  return integrate(recorded, 1, false).image;
}
