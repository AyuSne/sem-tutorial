import { simulation } from '../../src/physics/electron-transport/transport.ts';
import { baseline, rangeKO, modelVersion } from '../../src/physics/electron-transport/model.ts';
import { measures, depthAt } from '../../src/physics/electron-transport/statistics.ts';

const sizes = [256, 1024, 4096, 16384, 65536];
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
function metric(a) {
  const m = mean(a),
    sd = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1));
  return [m, sd].map((v) => +v.toPrecision(6));
}
const rows = [];
for (const [element, keV] of [
  ['Si', 5],
  ['Si', 20],
  ['C', 20],
  ['Au', 20],
  ['Au', 1],
]) {
  const input = { ...baseline, element, keV },
    batches = sizes.map(() => []);
  for (let seed = 1; seed <= 5; seed++) {
    const sim = simulation({ ...input, seed }, { shown: 0 });
    sizes.forEach((n, i) => {
      const s = sim.run(n);
      if (s.failed || s.maxResidual > 1e-5 || s.layers[0].overflow) throw Error('数值或网格越界');
      batches[i].push({
        ...measures(s),
        se1: depthAt(s.layers[1].emitted, s.span),
        se2: depthAt(s.layers[2].emitted, s.span),
      });
    });
  }
  const sensitivity = [{}, { step: 0.015, grid: 256 }, { cut: 100 }].map((op) =>
    measures(simulation(input, op).run(8192)),
  );
  rows.push({
    element,
    keV,
    ko: rangeKO(input),
    sensitivity,
    values: batches.map((b, i) => ({
      N: sizes[i],
      ...Object.fromEntries(Object.keys(b[0]).map((k) => [k, metric(b.map((r) => r[k]))])),
    })),
  });
}
console.log(
  JSON.stringify(
    { modelVersion, seeds: [1, 2, 3, 4, 5], units: 'nm; eta = fraction; pairs = mean, sample SD', rows },
    null,
    2,
  ),
);
