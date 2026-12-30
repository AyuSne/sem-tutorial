import { combineAstigmatism } from './optical-model';

export const stigActions = [
  'astig-early',
  'astig-middle',
  'astig-late',
  'astig-flip',
  'astig-clear',
  'stigmator',
  'stigmator-45',
  'stigmator-oblique',
];
export function example(action: string) {
  const field = action.startsWith('stigmator');
  const tilted = field && action !== 'stigmator-45';
  return {
    field,
    angle: tilted ? 30 : 0,
    defect: action === 'astig-clear' ? 0 : 100,
    x: field ? (tilted ? -50 : -70) : 0,
    y: 0,
    z: action === 'astig-middle' ? 0 : action === 'astig-late' ? 1 : -1,
  };
}

export function compensation(defect: number, angle: number) {
  const t = (angle * Math.PI) / 90;
  return [-defect * Math.cos(t), -defect * Math.sin(t)].map((v) => (Math.abs(v) < 1e-10 ? 0 : v));
}

// Right and up in the incident-beam view. v points into the page.
// B is the transverse quadrupole term only. F = -e v × B.
export function quadrupole(a: number, b: number, x: number, y: number) {
  const bx = a * y - b * x,
    by = a * x + b * y;
  return { bx, by, fx: -by, fy: bx };
}

// One axial unit = 0.1 mm. Linearised near the mean focus, equal convergence slopes.
export function stigStudy(defect: number, angle: number, x: number, y: number) {
  const { residualNm, residualAngleDeg } = combineAstigmatism(defect * 2000, angle, x * 2000, y * 2000);
  const r = residualNm < 1e-6 ? 0 : residualNm / 200000;
  const theta = r ? (residualAngleDeg * Math.PI) / 180 : 0;
  const c = Math.cos(theta),
    s = Math.sin(theta);
  const ray = (z: number, phi: number) => {
    const u = (-r - z) * Math.cos(phi),
      v = (r - z) * Math.sin(phi);
    return [u * c - v * s, u * s + v * c];
  };
  function slice(z: number) {
    const u = Math.abs(z + r),
      v = Math.abs(z - r);
    const long = ((theta * 180) / Math.PI + (u < v ? 90 : 0)) % 180;
    return { u, v, long: Math.abs(u - v) < 1e-9 ? null : long };
  }
  return { r, theta, ray, slice };
}
