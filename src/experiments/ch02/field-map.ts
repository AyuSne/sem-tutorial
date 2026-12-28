import { solve, triode } from '../../physics/gun';
import { thermal } from '../../physics/source';
import type { GunId } from '../../physics/aberration/optical-model';

export type Layer = 'source' | 'guard' | 'extractor' | 'anode';
export interface Metal {
  id: Layer;
  name: string;
  r: number;
  outer: number;
  start: number;
  end: number;
  volts: number;
}
export type FieldMap = ReturnType<typeof fieldMap>;
export const needleTip = 0.75;
export const extent = 1.5;
export const length = 3.5;
let triodeBasis: ReturnType<typeof solve> | undefined;
const needleCache = new Map<string, ReturnType<typeof solveNeedle>>();
export function metalList(gun: GunId, alternate: boolean) {
  const hot = thermal(gun);
  const parts: Metal[] = hot
    ? [
        { id: 'source', name: '阴极', r: 0, outer: 0.375, start: -0.08, end: 0, volts: 0 },
        {
          id: 'guard',
          name: '控制杯',
          r: 0.375,
          outer: extent,
          start: 0.15,
          end: 0.25,
          volts: alternate ? -500 : -200,
        },
      ]
    : [
        { id: 'source', name: '针尖', r: 0, outer: 0.075, start: 0, end: needleTip, volts: 0 },
        { id: 'extractor', name: '引出极', r: 0.35, outer: extent, start: 1.45, end: 1.6, volts: 4000 },
      ];
  if (gun === 'schottky')
    parts.splice(1, 0, {
      id: 'guard',
      name: '抑制极',
      r: 0.275,
      outer: extent,
      start: 0.4,
      end: 0.525,
      volts: -300,
    });
  parts.push({
    id: 'anode',
    name: '阳极',
    r: 0.5,
    outer: extent,
    start: 3,
    end: 3.1,
    volts: hot ? 10000 : alternate ? 1000 : 20000,
  });
  return parts;
}

// Dimensionless teaching section. The last 0.25 of the needle tapers to one
// grid cell. It deliberately cannot reproduce the nanometre apex enhancement.
export function tipRadius(z: number) {
  return Math.min(0.075, 0.025 + (needleTip - z) * 0.2);
}
function solveNeedle(metals: Metal[], step: number) {
  const rows = Math.round(length / step) + 1,
    cols = Math.round(extent / step) + 1;
  const values = new Float64Array(rows * cols),
    solid = new Uint8Array(values.length);
  const end = metals[metals.length - 1].volts;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i,
        r = i * step,
        z = j * step;
      const part = metals.find(
        (p) =>
          z >= p.start - 1e-8 &&
          z <= p.end + 1e-8 &&
          r >= p.r - 1e-8 &&
          r <= (p.id === 'source' ? tipRadius(z) : p.outer) + 1e-8,
      );
      solid[k] = part || j === rows - 1 ? 1 : 0;
      values[k] = part?.volts ?? (end * z) / length;
    }
  // Insulating outer cylinder and entrance away from the shaft, constant
  // downstream potential. At r=0 the radial Laplacian has the factor four.
  let residual = Infinity,
    iterations = 0;
  const omega = 2 / (1 + Math.sin(Math.PI / rows));
  while (residual > 1e-5 && iterations++ < 5000) {
    residual = 0;
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        if (solid[k]) continue;
        const axial = values[k + cols] + values[j === 0 ? k + cols : k - cols];
        const radial =
          i === 0
            ? 4 * values[k + 1]
            : (1 - 0.5 / i) * values[k - 1] + (1 + 0.5 / i) * values[i === cols - 1 ? k - 1 : k + 1];
        const delta = (axial + radial) / (i === 0 ? 6 : 4) - values[k];
        values[k] += omega * delta;
        residual = Math.max(residual, Math.abs(delta));
      }
  }
  if (!(residual <= 1e-5)) throw Error('枪室电势未收敛');
  return { values, solid, rows, cols, step, residual };
}

export function fieldMap(gun: GunId, alternate: boolean, step = 0.025) {
  const hot = thermal(gun),
    metals = metalList(gun, alternate);
  const grid = (() => {
    if (hot) {
      const b = step === 0.025 ? (triodeBasis ??= solve(triode)) : solve(triode, step);
      return { ...b, values: b.cup.map((x, i) => x * metals[1].volts + b.plate[i] * 10000) };
    }
    const key = gun + ':' + alternate;
    if (step !== 0.025) return solveNeedle(metals, step);
    if (!needleCache.has(key)) needleCache.set(key, solveNeedle(metals, step));
    return needleCache.get(key)!;
  })();
  const { cols, rows, values, solid } = grid;
  function sample(radius: number, z: number) {
    const r = Math.min(cols - 1, Math.abs(radius) / step),
      u = Math.min(rows - 1, Math.max(0, z / step));
    const x = Math.min(cols - 2, Math.floor(r)),
      y = Math.min(rows - 2, Math.floor(u)),
      k = y * cols + x;
    return (
      (1 - u + y) * ((1 - r + x) * values[k] + (r - x) * values[k + 1]) +
      (u - y) * ((1 - r + x) * values[k + cols] + (r - x) * values[k + cols + 1])
    );
  }
  function vector(r: number, z: number) {
    const er = (sample(r - step, z) - sample(r + step, z)) / (2 * step);
    const ez = (sample(r, z - step) - sample(r, z + step)) / (2 * step);
    return { er, ez, v: sample(r, z) };
  }
  return { cols, rows, step, values, solid, hot, metals, sample, vector, residual: grid.residual };
}

// March two triangles per cell, keeping separate branches when the same
// potential occurs on both sides of the extractor in retarding operation.
export type Segment = [number, number, number, number];
export function contours(map: FieldMap, levels: number[]) {
  const { cols, rows, step, values, solid } = map;
  return levels.map((level) => {
    const lines: Segment[] = [];
    function triangle(a: number, b: number, c: number) {
      if (solid[a] && solid[b] && solid[c]) return;
      const A = values[a] >= level,
        B = values[b] >= level,
        C = values[c] >= level;
      if (A === B && A === C) return;
      const u = A === B ? c : A === C ? b : a,
        v = u === a ? b : a,
        w = u === c ? b : c;
      const x = u % cols,
        y = Math.floor(u / cols);
      const t = (level - values[u]) / (values[v] - values[u]);
      const q = (level - values[u]) / (values[w] - values[u]);
      lines.push([
        (x + t * ((v % cols) - x)) * step,
        (y + t * (Math.floor(v / cols) - y)) * step,
        (x + q * ((w % cols) - x)) * step,
        (y + q * (Math.floor(w / cols) - y)) * step,
      ]);
    }
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < cols - 1; i++) {
        const k = j * cols + i;
        triangle(k, k + 1, k + cols);
        triangle(k + 1, k + cols + 1, k + cols);
      }
    return { level, lines };
  });
}

// Direction glyphs sample the actual gradient in the meridional plane.
// They are normalized so comparisons only convey direction.
export function directions(m: FieldMap, near: boolean) {
  const rows = near
    ? m.hot
      ? [0.07, 0.16, 0.31, 0.5, 0.65]
      : [0.34, 0.59, 0.86, 1.12, 1.35, 1.68]
    : m.hot
      ? [0.32, 0.68, 1.16, 1.67, 2.16, 2.68, 3.21]
      : [0.63, 0.92, 1.21, 1.81, 2.18, 2.59, 3.24];
  const radii = near ? (m.hot ? [0.11, 0.24, 0.49] : [0.18, 0.42, 0.78]) : [0.32, 0.71, 1.11];
  return rows.flatMap((z) =>
    radii.flatMap((r) =>
      [-r, r].flatMap((x) => {
        const i = Math.round(z / m.step) * m.cols + Math.round(Math.abs(x) / m.step);
        if (m.solid[i] || m.solid[i - 1] || m.solid[i + 1] || m.solid[i - m.cols] || m.solid[i + m.cols])
          return [];
        const { er, ez } = m.vector(x, z);
        const magnitude = Math.hypot(er, ez);
        if (magnitude < 1e-6) return [];
        return [{ r: x, z, dx: er / magnitude, dy: ez / magnitude }];
      }),
    ),
  );
}
