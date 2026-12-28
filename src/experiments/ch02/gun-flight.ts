import type { GunId } from '../../physics/aberration/optical-model';
import { anode } from '../../physics/emission';
import { shoot, solve, triode } from '../../physics/gun';
import { thermal } from '../../physics/source';

export interface Point {
  x: number;
  y: number;
  energy: number;
}
export interface Frame {
  rays: Point[];
  phase: number;
}
// One orthographic framing for the 3D section and the projected ray plane.
// At the source, show the exposed tip. Pull back before the first aperture.
export function flightView(index: number, blocked: boolean, reduced: boolean, entry = 1) {
  if (entry < 1) {
    const t = entry * entry * (3 - 2 * entry);
    return { middle: 0.36 - 0.445 * t, half: 3.18 * (0.405 / 3.18) ** t };
  }
  if (blocked) return { middle: -0.23, half: 0.54 };
  const t = reduced ? 1 : Math.min(1, index / 158);
  const u = t * t * (3 - 2 * t);
  return { middle: -0.085 - 0.77 * u, half: 0.405 + 1.08 * u };
}
export const frameCount = 240;
let field: ReturnType<typeof solve> | undefined;

// Map the equivalent planar source and the two faces of the triode electrodes
// onto the section. Only the drawings use this piecewise magnification.
function scale(z: number, src: number[], dst: number[]) {
  for (let i = 1; i < src.length; i++) {
    if (z <= src[i])
      return dst[i - 1] + ((z - src[i - 1]) * (dst[i] - dst[i - 1])) / (src[i] - src[i - 1]);
  }
  return dst[dst.length - 1];
}
function thermalFrames(id: GunId, blocked: boolean) {
  field ??= solve(triode);
  const tracing = shoot(field, blocked ? -500 : -200, 10000, blocked ? 80 : 5, blocked ? 1 : 5);
  const paths = [0, 4, 8, 12, 16, 20].map((i) => tracing.rays[i]);
  const start = id === 'tungsten' ? 0.042 : 0;
  const bore = [
    0,
    triode.gap,
    triode.gap + triode.depth,
    triode.anode,
    triode.anode + 0.1,
    triode.anode + 0.5,
  ];
  const display = [start, 0.06, 0.23, 1.22, 1.72, 1.96];
  const maxZ = Math.max(...paths[0].points.map((p) => p[1]));
  const frames: Frame[] = [];
  for (let i = 0; i <= frameCount; i++) {
    const u = i / frameCount;
    const points = paths.map((ray) => {
      const pts = ray.points;
      // The cutoff trajectory doubles back. Traverse samples in integration order.
      let j = 1,
        f = 0;
      if (blocked) {
        const q = u * (pts.length - 1);
        j = Math.min(pts.length - 1, Math.floor(q) + 1);
        f = q - j + 1;
      } else {
        const z = scale(u, [0, 0.24, 0.39, 0.77, 0.92, 1], [0, 0.15, 0.25, 3, 3.1, 3.5]);
        while (j < pts.length - 1 && pts[j][1] < z) j++;
        f = (z - pts[j - 1][1]) / (pts[j][1] - pts[j - 1][1]);
      }
      const [r0, z0] = pts[j - 1],
        [r1, z1] = pts[j];
      const r = r0 + (r1 - r0) * f,
        z = Math.max(0, z0 + (z1 - z0) * f);
      const energy = Math.max(0, 0.2 + tracing.read(r, z)) / 1000;
      // Source extent is exaggerated in the field solver. Bring the
      // equivalent plane to the small emitting face without changing its energy.
      const width = blocked ? 0.21 : scale(z, [0, 0.15, 0.25, 3.5], [0.21, 0.85, 0.85, 0.72]);
      return { x: r * width, y: blocked ? -start : -scale(z, bore, display), energy, z };
    });
    const rays = points.flatMap(({ x, y, energy }) => [
      { x, y, energy },
      { x: -x, y, energy },
    ]);
    frames.push({ rays, phase: blocked ? points[0].z / maxZ : u });
  }
  return { frames, maxZ, termination: paths.map((r) => r.stop) };
}

// Within either uniform gap the axial momentum changes linearly in time.
// Each gap has its own slow-motion factor so the reference planes remain
// comparable between the two trials. Energy values still come from anode().
function gapProgress(start: number, end: number, u: number) {
  const rest = 510.99895;
  const momentum = (k: number) => Math.sqrt(k * (k + 2 * rest));
  const p = momentum(start) * (1 - u) + momentum(end) * u;
  const energy = (p * p) / (Math.hypot(rest, p) + rest);
  return Math.min(1, Math.max(0, (energy - start) / (end - start)));
}

function fieldFrames(low: boolean) {
  const frames: Frame[] = [];
  for (let i = 0; i <= frameCount; i++) {
    const u = i / frameCount;
    // Chapter 02 two-gap model. Electrode planes map to the middle of
    // each bore. Continue ballistically beyond the last reference plane.
    const position =
      u <= 0.4
        ? 0.4 * gapProgress(0, 4, u / 0.4)
        : u < 0.87
          ? 0.4 + 0.6 * gapProgress(4, low ? 1 : 20, (u - 0.4) / 0.47)
          : 1;
    const energy = anode(low ? 1 : 20, 4, position).energy;
    const y =
      u > 0.87 ? -1.43 - ((u - 0.87) * 0.53) / 0.13 : -scale(position, [0, 0.4, 1], [0, 0.595, 1.43]);
    const rays = Array.from({ length: 9 }, (_, j) => ({
      x: (j % 2 ? 1 : -1) * Math.ceil(j / 2) * -y * 0.033,
      y,
      energy,
    }));
    frames.push({ rays, phase: u });
  }
  return { frames, maxZ: 0, termination: ['通过'] };
}

export function flight(id: GunId, compare: boolean) {
  const hot = thermal(id);
  const blocked = hot && compare;
  const data = hot ? thermalFrames(id, blocked) : fieldFrames(compare);
  // Stop on the first resolved turning point, not an ornamental pulse.
  const peak = blocked
    ? data.frames.reduce((best, f, i) => (f.phase > data.frames[best].phase ? i : best), 0)
    : 0;
  const steps = blocked
    ? ([
        ['发射', 0],
        ['折返', peak],
        ['回到阴极', frameCount],
      ] as const)
    : ([
        ['发射', 0],
        [hot ? '穿过杯孔' : '引出极', hot ? 84 : 96],
        [!hot && compare ? '减速' : '加速', 153],
        ['出枪', 240],
      ] as const);
  return { ...data, hot, blocked, steps, peak };
}
