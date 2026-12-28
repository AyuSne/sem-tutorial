import { cosine, transportDomain, materials, medium, random, rangeKO, type Input } from './model.ts';
import { Accumulator } from './statistics.ts';

export type Point = [number, number, number, number];
export type Options = { step?: number; cut?: number; grid?: number; shown?: number; limit?: number };

export function simulation(input: Input, options: Options = {}) {
  const { element, keV, tilt, seed } = input;
  const { step = 0.03, cut = 50, grid = 128, shown = 48, limit = 100000 } = options;
  if (
    !Object.hasOwn(materials, element) ||
    !(
      transportDomain(keV) &&
      tilt >= 0 &&
      tilt <= 70 &&
      step > 0 &&
      step <= 0.1 &&
      cut >= 50 &&
      cut < keV * 1000
    ) ||
    !Number.isInteger(seed)
  )
    throw Error('输运条件超出模型范围');
  const m = medium(element),
    angle = (tilt * Math.PI) / 180;
  const stats = new Accumulator(rangeKO(input) * 1.4, grid, materials[element]);
  function particle(i: number) {
    const u = random(seed, i),
      trace: Point[] = [];
    let x = 0,
      y = 0,
      z = 0,
      vx = Math.sin(angle),
      vy = 0,
      vz = Math.cos(angle),
      e = keV * 1000;
    let tau = -Math.log(u()),
      loss = 0,
      peak = 0,
      last = 0,
      escaped = false,
      returned = false;
    if (i < shown) trace.push([0, 0, 0, e]);
    // 每段保存连续能损，出射后再区分回返来源。
    const segments: number[] = [];
    for (let k = 0; k < limit; k++) {
      const stop = m.stopping(e);
      const surface = vz < 0 ? -z / vz : Infinity;
      // 表层以法向 1 nm 细分，计算中点能量时使用同一段界限。
      const near = z <= 40 ? 1 / Math.max(1e-9, Math.abs(vz)) : vz < 0 ? (z - 39.999) / -vz : Infinity;
      // 在激发阈值处分段，保留刚超过吸收边的短程贡献。
      const edge = materials[element].edge;
      const cap = Math.min(step * e, e - cut, e > edge + 1e-8 ? e - edge : Infinity);
      const half = e - 0.5 * Math.min(cap, stop * Math.min(surface, near, tau / m.rate(e)));
      const rate = m.rate(half),
        s = m.stopping(half);
      const collision = tau / rate;
      const ds = Math.min(surface, collision, cap / s, near);
      const de = Math.min(cap, ds * s);
      segments.push(
        x + (vx * ds) / 2,
        y + (vy * ds) / 2,
        z + (vz * ds) / 2,
        e - de / 2,
        de,
        ds,
        returned ? 1 : 0,
      );
      x += vx * ds;
      y += vy * ds;
      z += vz * ds;
      e -= de;
      loss += de;
      peak = Math.max(peak, z);
      if (ds === surface) {
        z = 0;
        escaped = true;
        break;
      }
      if (e <= cut + 1e-8) {
        stats.deposit(x, y, z, e);
        loss += e;
        e = 0;
        break;
      }
      if (ds < collision) {
        tau -= ds * rate;
        continue;
      }
      last = z;
      if (i < shown) trace.push([x, y, z, e]);
      const mu = cosine(m.screen / e, u()),
        sin = Math.sqrt(Math.max(0, 1 - mu * mu));
      const phi = 2 * Math.PI * u(),
        p = sin * Math.cos(phi),
        q = sin * Math.sin(phi);
      const h = Math.sqrt(vx * vx + vy * vy);
      const cx = h > 1e-14 ? vx / h : 1,
        cy = h > 1e-14 ? vy / h : 0;
      const nx = mu * vx + p * vz * cx - q * cy,
        ny = mu * vy + p * vz * cy + q * cx,
        nz = mu * vz - p * h;
      const norm = Math.sqrt(nx * nx + ny * ny + nz * nz);
      vx = nx / norm;
      vy = ny / norm;
      vz = nz / norm;
      if (vz < 0) returned = true;
      tau = -Math.log(u());
    }
    if (i < shown) {
      trace.push([x, y, z, e]);
      stats.traces.push(trace);
    }
    const bse = escaped && e > 50;
    for (let j = 0; j < segments.length; j += 7) {
      stats.segment(segments, j, bse);
    }
    if (bse) stats.exit(x, y, peak, last);
    stats.count++;
    stats.maxResidual = Math.max(stats.maxResidual, Math.abs(loss + e - keV * 1000));
    stats.deposited += loss;
    if (escaped) stats.out += e;
    else if (e > 0) {
      stats.failed++;
      stats.unresolved += e;
    }
  }
  return {
    stats,
    run(n: number) {
      if (!Number.isSafeInteger(n) || n < 0) throw Error('粒子数无效');
      while (stats.count < n) particle(stats.count);
      return stats;
    },
  };
}
