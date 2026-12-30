import { bin3d, type Volume } from './volume.ts';
import type { materials } from './model.ts';
import type { Point } from './transport.ts';

export function quantile(hist: Float64Array, span: number, q = 0.9) {
  let sum = 0;
  for (const v of hist) sum += v;
  if (!sum) return null;
  let goal = q * sum;
  for (let i = 0; i < hist.length; i++) {
    if (goal <= hist[i] && hist[i] > 0) return ((i + goal / hist[i]) * span) / hist.length;
    goal -= hist[i];
  }
  return span;
}

const bins = 512;
export const channels = ['沉积', 'SE1', 'SE2', 'BSE', 'X'] as const;
type Medium = (typeof materials)[keyof typeof materials];
function channel(grid: number) {
  return {
    map: new Float64Array(grid * grid),
    surface: new Float64Array(grid * grid),
    source: new Float64Array(bins),
    emitted: new Float64Array(bins),
    radial: new Float64Array(bins),
    overflow: 0,
  };
}

export class Accumulator {
  volume?: Volume;
  project?: (channel:number,x:number,y:number,weight:number)=>void;
  count = 0;
  bse = 0;
  failed = 0;
  out = 0;
  deposited = 0;
  unresolved = 0;
  maxResidual = 0;
  traces: Point[][] = [];
  layers: ReturnType<typeof channel>[];
  span: number;
  grid: number;
  mat: Medium;
  constructor(span: number, grid: number, mat: Medium) {
    this.span = span;
    this.grid = grid;
    this.mat = mat;
    this.layers = channels.map(() => channel(grid));
  }
  // 深度平方分箱，表层使用更细的网格。
  private depth(z: number) {
    return Math.floor(Math.sqrt(z / this.span) * bins);
  }
  private add(k: number, x: number, y: number, z: number, w: number, detected: number, origin = z) {
    this.project?.(k,x,y,detected)
    const l = this.layers[k],
      b = this.depth(z),
      a = this.depth(origin);
    if (a < bins) l.source[a] += w;
    if (b < bins) l.emitted[b] += detected;
    const radius = Math.sqrt(x * x + y * y) / this.span;
    const r = Math.floor((k === 1 || k === 2 ? Math.sqrt(radius) : radius) * bins);
    if (r < bins) l.radial[r] += detected;
    if (z < 50 && x >= -50 && x < 50)
      l.surface[
        Math.floor((z / 50) * this.grid) * this.grid + Math.floor(((x + 50) / 100) * this.grid)
      ] += detected;
    const ix = Math.floor(((x / this.span + 1) * this.grid) / 2),
      iz = Math.floor((z / this.span) * this.grid);
    if (ix >= 0 && ix < this.grid && iz >= 0 && iz < this.grid) l.map[ix + iz * this.grid] += detected;
    else l.overflow += detected;
  }
  deposit(x: number, y: number, z: number, de: number) {
    if (this.volume) bin3d(this.volume, this.span, x, y, z, de);
    this.add(0, x, y, z, de, de);
  }
  segment(s: number[], i: number, bse: boolean) {
    const x = s[i],
      y = s[i + 1],
      z = s[i + 2],
      e = s[i + 3],
      de = s[i + 4],
      ds = s[i + 5];
    this.deposit(x, y, z, de);
    // 首次向外偏转前为直接段，最终出射轨迹的回返段为间接来源。
    if (!s[i + 6] || bse) this.add(s[i + 6] ? 2 : 1, x, y, z, de, de * Math.exp(-z / 5));
    const u = e / this.mat.edge;
    if (u > 1) {
      const w = (ds * Math.log(u)) / u;
      this.add(
        4,
        x,
        y,
        z,
        w,
        w * Math.exp(-z / (this.mat.attenuation * Math.sin((35 * Math.PI) / 180))),
      );
    }
  }
  exit(x: number, y: number, peak: number, last: number) {
    this.bse++;
    this.add(3, x, y, last, 1, 1, peak);
  }
}
export function depthAt(hist: Float64Array, span: number, q = 0.9) {
  const v = quantile(hist, 1, q);
  return v === null ? null : v * v * span;
}
export function measures(s: Accumulator) {
  const layer = s.layers[0];
  return {
    D: depthAt(layer.emitted, s.span)!,
    R: quantile(layer.radial, s.span)!,
    eta: s.bse / s.count,
  };
}
