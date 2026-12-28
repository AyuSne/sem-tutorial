import { point } from '../data/teaching-samples/atlas01.ts';
import { annulus, clearance, defaultWD, mount, quadrants, radians, segments } from './chamber.ts';
import { traceET, traceLens, type Flight, type Path } from './collection.ts';
import { collect, sectorIntegrator, setup, terrainSlope, type Four } from './segmented-bse.ts';
import { eta } from './detector-response.ts';

export type Conditions = {
  mode: number; wd: number; bias: number; field: number; extraction: number;
  inserted: boolean; eds: boolean; tilt: number; turn: number; mask: number; probe: number;
};
export function trajectories(view: Conditions) {
  const { mode, wd, tilt, turn, mask, inserted } = view;
  const flights: Flight[] = [];
  const values: Four = [0, 0, 0, 0];
  const normal: Path[number] = [0, 1, 0];
  const result = { flights, values, normal };
  if (clearance(wd, tilt, inserted) <= 0) return result;
  const angle = tilt * radians;
  const cosine = Math.cos(angle), sine = Math.sin(angle);
  if (mode === 0) {
    for (const launch of [0.5, 0.75, 1, 1.25, 0.23])
      flights.push(traceET(view.bias, launch, wd, launch === 0.23 ? 15000 : 4, tilt, inserted));
  } else if (mode === 1) {
    for (let index = 0; index < 3; index++) {
      const flight = traceLens(wd, index * 2 * Math.PI / 3, view.field, view.extraction);
      const stop = flight.path.findIndex(([horizontal, height], sample) =>
        sample > 0 && horizontal * sine + height * cosine <= 0);
      if (stop >= 0) {
        flight.path.length = flight.times.length = stop;
        flight.result = '样品平面阻挡';
      }
      flights.push(flight);
    }
  } else if (mode === 3 && view.eds) {
    const axis = mount.edsAngle * radians;
    const horizontal = mount.edsDistance * Math.cos(axis);
    const height = wd - defaultWD + mount.edsDistance * Math.sin(axis);
    const face = wd - annulus.offset;
    const blocked = inserted && height >= face && horizontal * face / height <= annulus.outer;
    const scale = blocked ? face / height : 1;
    flights.push({ path: [[0,0,0], [horizontal * scale,height * scale,0]],
      times: [0, scale * Math.hypot(horizontal, height) / 299.792458],
      energy: 0, result: blocked ? '环面遮挡' : '直达窗口', passed: false });
  } else if (mode === 2 && inserted) {
    const surface = point(view.probe);
    const rotation = turn * Math.PI / 2;
    const lateral = surface.nx * Math.cos(rotation) - surface.ny * Math.sin(rotation);
    normal[0] = cosine * lateral + sine * surface.nz;
    normal[1] = cosine * surface.nz - sine * lateral;
    normal[2] = Math.sin(rotation) * surface.nx + Math.cos(rotation) * surface.ny;
    const height = wd - annulus.offset;
    const span = Math.PI / 2 - annulus.gap;
    const bins = 16;
    const step = (annulus.outer - annulus.inner) / bins;
    for (const [index, sector] of quadrants.entries()) {
      if (mask & (1 << index)) continue;
      for (let azimuth = 0; azimuth < bins; azimuth++) {
        const phi = annulus.gap / 2 + (azimuth + 0.5) * span / bins;
        for (let radial = 0; radial < bins; radial++) {
          const radius = annulus.inner + step * (radial + 0.5);
          const horizontal = radius * Math.cos(phi) * sector.horizontal;
          const depth = radius * Math.sin(phi) * sector.depth;
          const projection = normal[0] * horizontal + normal[1] * height + normal[2] * depth;
          const altitude = sine * horizontal + cosine * height;
          if (altitude <= 0 || projection <= 0) continue;
          const local = Math.atan2(depth, cosine * horizontal - sine * height) - rotation;
          const slope = altitude / Math.hypot(depth, cosine * horizontal - sine * height);
          if (terrainSlope(surface, Math.cos(local), Math.sin(local), 0.04, slope, slope + 1) > slope) continue;
          const distance = Math.hypot(radius, height);
          values[index] += eta[surface.material] * projection * height * radius * step * span /
            (bins * Math.PI * distance ** 4);
          if (azimuth % 4 === 2 && radial === (azimuth % 8 === 2 ? 4 : 12)) {
            flights.push({ path: [[0,0,0],[horizontal,height,depth]], times: [0, distance / Math.sqrt(2 * 0.175882 * 15000)],
              energy: 15000, result: segments[index], passed: false });
          }
        }
      }
    }
    if (!tilt) result.values = collect(sectorIntegrator(wd)(surface), { ...setup, mask, turn });
  }
  return result;
}
