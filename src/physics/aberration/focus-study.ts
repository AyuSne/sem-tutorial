import type { ProbeOpticalSpec } from './psf.ts';

export type AxisEffect = 'spherical' | 'chromatic';
export interface FocusSetting {
  effect: AxisEffect;
  alpha: number; // mrad
  voltage: number; // kV
  spread: number; // eV FWHM
  plane: number; // nm relative to nominal focus, positive downstream
}

export function focusStudy(s: FocusSetting) {
  const spherical = s.effect === 'spherical';
  const spec: ProbeOpticalSpec = {
    voltageKv: s.voltage,
    alphaMrad: s.alpha,
    defocusNm: s.plane,
    csMm: 2,
    ccMm: 4,
    deltaEEv: s.spread,
    astigNm: 0,
    astigAngleDeg: 0,
    sourceNm: 0.4,
    includeSpherical: spherical,
    includeChromatic: !spherical,
    includeAstigmatism: false,
    includeDiffraction: true,
    uniformPupil: true,
  };
  const a = s.alpha / 1000;
  const span = spherical ? spec.csMm * 1e6 * a * a : (spec.ccMm * 1e6 * s.spread) / (1000 * s.voltage);
  // Energy index ±1 represents the two half-height energies, not hard limits.
  const focus = (rho: number, energy: number) => (spherical ? -span * rho * rho : (energy * span) / 2);
  const radial = (z: number, rho: number, energy: number) => a * rho * (focus(rho, energy) - z);
  const best = spherical ? -0.75 * span : 0;
  // At a given section the extrema of rho*(plane+span*rho²) are at
  // the rim or at the stationary interior ring. Include both.
  const inner = spherical && s.plane < 0 ? Math.min(1, Math.sqrt(-s.plane / (3 * span))) : 0;
  const geometricDiameter = spherical
    ? 2 * Math.max(Math.abs(radial(s.plane, 1, 0)), Math.abs(radial(s.plane, inner, 0)))
    : 2 * Math.max(Math.abs(radial(s.plane, 1, 1)), Math.abs(radial(s.plane, 1, -1)));
  return { spec, focus, radial, span, best, geometricDiameter, formula: span * a * (spherical ? 0.5 : 1) };
}

export function initialFocus(effect: AxisEffect): FocusSetting {
  return effect === 'spherical'
    ? { effect, alpha: 14, voltage: 10, spread: 0, plane: 0 }
    : { effect, alpha: 6, voltage: 1, spread: 0.6, plane: 0 };
}

export const focusActions = [
  'spherical',
  'spherical-alpha',
  'outer',
  'inner',
  'chromatic-1kv',
  'slow',
  'fast',
];

export function focusPreset(name: string) {
  const setting = initialFocus(
    ['slow', 'fast', 'chromatic-1kv'].includes(name) ? 'chromatic' : 'spherical',
  );
  if (name === 'spherical-alpha') setting.alpha = 18;
  if (name === 'spherical' || name === 'spherical-alpha') setting.plane = focusStudy(setting).best;
  return {
    setting,
    initialRing: name === 'inner' ? 0.25 : name === 'outer' ? 1 : 0.72,
    initialEnergy: name === 'slow' ? -1 : 1,
  };
}
