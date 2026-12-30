import { it, expect } from 'vitest';
import { simulation } from './transport';
import { baseline } from './model';
import { bin3d, side, volumeData, plane, layersZ } from './volume';
const sum = (a: Float32Array | Float64Array) => {
  let total = 0;
  for (const w of a) total += w;
  return total;
};
it('bins the same energy without altering histories', () => {
  for (const tilt of [0, 70]) {
    const sim = simulation({ ...baseline, tilt });
    const v = (sim.stats.volume = volumeData());
    const s = sim.run(128);
    expect(s.traces[0]).toEqual(simulation({ ...baseline, tilt }).run(1).traces[0]);
    expect((sum(v.energy) + v.outside) / s.deposited).toBeCloseTo(1, 5);
    expect(Array.from({ length: layersZ }, (_, i) => sum(plane(v, i))).reduce((a, b) => a + b)).toBeCloseTo(
      sum(v.energy),
      5,
    );
  }
});
it('separates horizontal slices and accounts for out-of-window energy', () => {
  const v = volumeData();
  bin3d(v, layersZ, 0, 0, 0, 5);
  bin3d(v, layersZ, 0, 0, 1, 7);
  bin3d(v, layersZ, 0, 0, layersZ, 3);
  expect(plane(v, 0)[layersZ * (side + 1)]).toBe(5);
  expect(sum(plane(v, 1))).toBe(7);
  expect(v.outside).toBe(3);
});
