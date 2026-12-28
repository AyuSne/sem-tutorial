import { annulus, defaultWD, quadrants, radians } from './chamber.ts';
import { point, relief, width, height } from '../data/teaching-samples/atlas01.ts';
import { eta } from './detector-response.ts';
import { poisson } from './counting-statistics.ts';
import { random } from './electron-transport/model.ts';

export type Four = [number, number, number, number];
export const setup = {
  wd: defaultWD, mask: 0, turn: 0, ideal: false, swap: false,
  angle: 0, gains: [1, 1, 1, 1] as Four,
};
export type Setup = typeof setup;
export const channels = [
  'SE', '左 L', '右 R', '求和 COMPO', '左右差 TOPO', '左右归一差',
  '后 A+C', '前 B+D', '前后差', '前后归一差', '方向差', 'A', 'B', 'C', 'D',
];
type Surface = ReturnType<typeof point>;
const azimuthWidth = Math.PI / 2 - annulus.gap;

function tangentMoment(angle: number) {
  return angle / 2 - Math.sin(2 * angle) / 4;
}

export function terrainSlope(surface: Surface, dx: number, dy: number, step: number, minimum: number, maximum: number) {
  let slope = minimum;
  for (let distance = step; distance * slope + surface.h < 1; distance += step) {
    const rise = relief(surface.x + distance * dx, surface.y + distance * dy) - surface.h;
    if (rise > distance * slope + 1e-12) slope = rise / distance;
    if (slope >= maximum) break;
  }
  return slope;
}

export function openDirection(surface: Surface, wd: number, radius: number, phi: number, turn: number) {
  const local = phi - turn * Math.PI / 2;
  const dx = Math.cos(local), dy = Math.sin(local);
  const slope = (wd - annulus.offset) / radius;
  if (surface.nx * dx + surface.ny * dy + surface.nz * slope <= 0) return false;
  return terrainSlope(surface, dx, dy, 0.04, slope, slope + 1) === slope;
}

export function sectorIntegrator(wd: number, divisions = 8, step = 0.04) {
  if (!(wd > annulus.offset && divisions > 0 && Number.isInteger(divisions) && step > 0)) {
    throw RangeError('积分参数无效');
  }
  const height = wd - annulus.offset;
  const inner = Math.atan(annulus.inner / height);
  const outer = Math.atan(annulus.outer / height);
  const minimum = height / annulus.outer;
  const maximum = height / annulus.inner;
  const delta = azimuthWidth / divisions;
  const slices = Array.from({ length: divisions }, (_, index) => {
    const angle = annulus.gap / 2 + (index + 0.5) * delta;
    return { horizontal: Math.cos(angle), depth: Math.sin(angle) };
  });
  const axial = (Math.sin(outer) ** 2 - Math.sin(inner) ** 2) / 2;
  const lateral = tangentMoment(outer) - tangentMoment(inner);
  const flat = axial * azimuthWidth / Math.PI;
  const tilt = lateral * (Math.cos(annulus.gap / 2) - Math.sin(annulus.gap / 2)) / Math.PI;

  function integrate(surface: Surface, ideal = false, terrain = true): Four {
    const { nx, ny, nz, h: altitude, x: east, y: south } = surface;
    const yieldFactor = eta[surface.material];
    const reach = (1 - altitude) / minimum;
    const nearEdge = terrain && south + reach >= 6 && (
      (east + reach >= 1 && east - reach <= 5 && south - reach <= 10) ||
      (east + reach >= 6.4 && east - reach <= 9.6 && south - reach <= 9.4) ||
      (east + reach >= 11.26 && east - reach <= 14.74 && south - reach <= 9.74) ||
      (south + reach >= 10.4 && south - reach <= 11.6)
    );
    const result: Four = [0, 0, 0, 0];
    for (const [index, sector] of quadrants.entries()) {
      const normalX = nx * sector.horizontal;
      const normalY = ny * sector.depth;
      if (ideal) {
        result[index] = yieldFactor * flat * (1 + 0.6 * (normalX + normalY));
        continue;
      }
      if (!nearEdge && nz * minimum >= Math.hypot(nx, ny)) {
        result[index] = yieldFactor * (flat * nz + tilt * (normalX + normalY));
        continue;
      }
      let integral = 0;
      for (const { horizontal, depth } of slices) {
        const projection = normalX * horizontal + normalY * depth;
        let horizon = Math.max(minimum, -projection / nz);
        if (nearEdge) {
          const dx = horizontal * sector.horizontal, dy = depth * sector.depth;
          horizon = terrainSlope(surface, dx, dy, step, horizon, maximum);
        }
        if (horizon >= maximum) continue;
        if (horizon === minimum) integral += nz * axial + projection * lateral;
        else {
          const limit = Math.atan(1 / horizon);
          integral += nz * (Math.sin(limit) ** 2 - Math.sin(inner) ** 2) / 2
            + projection * (tangentMoment(limit) - tangentMoment(inner));
        }
      }
      result[index] = yieldFactor * integral * delta / Math.PI;
    }
    return result;
  }
  return integrate;
}

const sourceIndex = [[0,1,2,3], [1,3,0,2], [3,2,1,0], [2,0,3,1]];

export function collect(base: Four, settings: Setup): Four {
  return sourceIndex[settings.turn].map((source, index) =>
    settings.mask & (1 << index) ? 0 : base[source]) as Four;
}

export function readout(events: Four, settings: Setup) {
  const values = events.map((value, index) => value * settings.gains[index]) as Four;
  const left = values[0] + values[1], right = values[2] + values[3];
  const back = values[0] + values[2], front = values[1] + values[3];
  const sum = left + right;
  const dx = settings.swap ? right - left : left - right;
  const dy = back - front;
  const angle = radians * settings.angle;
  const projected = dx * Math.cos(angle) + dy * Math.sin(angle);
  const horizontal = sum > 0 ? dx / sum : null;
  const vertical = sum > 0 ? dy / sum : null;
  return { values, sum, dx, dy, horizontal, vertical, projected, back, front,
    left: settings.swap ? right : left, right: settings.swap ? left : right };
}

export function gray(base: Four, channel: number, settings: Setup) {
  const result = readout(collect(base, settings), settings);
  if (channel >= 11) return result.values[channel - 11] / 0.055;
  switch (channel) {
    case 1: return result.left / 0.11;
    case 2: return result.right / 0.11;
    case 3: return result.sum / 0.22;
    case 4: return 0.5 + result.dx / 0.12;
    case 5: return 0.5 + (result.horizontal ?? 0) / 2;
    case 6: return result.back / 0.11;
    case 7: return result.front / 0.11;
    case 8: return 0.5 + result.dy / 0.12;
    case 9: return 0.5 + (result.vertical ?? 0) / 2;
    case 10: return 0.5 + result.projected / 0.12;
    default: throw RangeError('未知分瓣通道');
  }
}

export function observe(events: Four, probe: number, dwell: number, seed: number): Four {
  return events.map((value, index) =>
    poisson(value * 50 * dwell / 0.1602176634, random(seed, probe * 4 + index))) as Four;
}

export function bseImage(options: Pick<Setup, 'wd' | 'ideal'>) {
  const integrate = sectorIntegrator(options.wd);
  const pixels = new Float32Array(width * height * 4);
  for (let index = 0; index < width * height; index++) {
    pixels.set(integrate(point(index), options.ideal), 4 * index);
  }
  return pixels;
}
