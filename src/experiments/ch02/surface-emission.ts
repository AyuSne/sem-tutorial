import type { GunId } from '../../physics/aberration/optical-model';
import { barrier, richardson } from '../../physics/emission';
import { sources, thermal } from '../../physics/source';

export function surfaceModel(gun: GunId, value: number) {
  const cold = gun === 'cold-feg',
    schottky = gun === 'schottky',
    hot = thermal(gun);
  const phi = gun === 'lab6' || schottky ? 2.7 : 4.5;
  const field = hot ? 0 : value;
  const temperature = hot ? value : sources[gun].temperature;
  const wall = barrier(phi, field, schottky);
  const span = cold ? 4 : schottky ? 10 : 4;
  const points = Array.from({ length: 241 }, (_, i) => {
    const distance = Math.max(0.0001, (span * i) / 240);
    return [distance, Math.max(-0.8, wall.potential(distance))];
  });
  const relative = hot ? richardson(temperature, phi) / richardson(sources[gun].temperature, phi) : 1;
  return { cold, hot, schottky, phi, field, temperature, wall, span, points, relative };
}
export function baseline(id: GunId) {
  return thermal(id) ? sources[id].temperature : id === 'schottky' ? 0.1 : 3;
}
