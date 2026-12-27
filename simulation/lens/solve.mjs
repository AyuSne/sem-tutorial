// 轴对称磁静场离线求解器：未知量 ψ = r A_φ，长度 mm，场强 T，单位电流 1 A。
// 上下镜像，四边形网格上的线性三角形，材料分界处累加相邻单元贡献。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('../../', import.meta.url));
const h = +(process.argv[2] || 0.05);
const L = +(process.argv[3] || 36);
const outPath = process.argv[4]
  ? path.resolve(rootDir, process.argv[4])
  : path.resolve(rootDir, 'public/data/lens-field.json');

const N = Math.round(L / h);
const n = N + 1;
const grid = () => new Float64Array(n * n);
const p = grid();
const d = grid();
const R = grid();
const Z = grid();
const S = grid();

for (let j = 0; j < N; j++) {
  for (let i = 0; i < N; i++) {
    const a = j * n + i;
    const r = (i + 0.5) * h;
    const z = (j + 0.5) * h;
    const iron =
      r < 14 &&
      z < 7 &&
      (r >= 11.6 ||
        (z >= 5.2 && r >= 5.6) ||
        (r > 2 &&
          r <= 5.6 &&
          z >= 1.2 + 0.65 * Math.max(0, r - 3) &&
          z <= 3.1 + 1.25 * (r - 2.03)));
    const J = r > 6 && r < 11 && z < 4.8 ? (4e-4 * Math.PI * 288) / (5 * 9.6) : 0;
    const w = 0.5 / (r * (iron ? 1200 : 1));
    for (const k of [a, a + n]) {
      R[k] += w;
      d[k] += w;
      d[k + 1] += w;
    }
    for (const k of [a, a + 1]) {
      Z[k] += w;
      d[k] += w;
      d[k + n] += w;
    }
    for (const k of [a, a + 1, a + n, a + n + 1]) {
      S[k] += (J * h * h) / 4;
    }
  }
}

let err = 1;
let iter = 0;
while (err > 1e-10 && iter++ < 12000) {
  err = 0;
  for (let j = 0; j < N; j++) {
    for (let a = n * j + 1; a < n * j + N; a++) {
      const dx =
        ((p[a - 1] * R[a - 1] +
          p[a + 1] * R[a] +
          p[a + n] * Z[a] +
          (j ? p[a - n] * Z[a - n] : 0) +
          S[a]) /
          d[a] -
          p[a]) *
        (h < 0.09 ? 1.986 : 1.973);
      err = Math.max(err, Math.abs(dx));
      p[a] += dx;
    }
  }
}

const field = [];
const contours = [];
for (let j = 0; j <= Math.round(20 / h); j++) {
  const line = [];
  for (let i = 0; i <= Math.round(1.7 / h); i++) {
    const k = j * n + i;
    const bz = i ? (p[k + 1] - p[k - 1]) / (2 * h * h * i) : (2 * p[k + 1]) / (h * h);
    const br = i && j ? (p[k - n] - p[k + n]) / (2 * h * h * i) : 0;
    line.push([+bz.toPrecision(9), +br.toPrecision(9)]);
  }
  field.push(line);
}

const integral = field.reduce((s, v, i) => s + v[0][0] ** 2 * (i ? 2 : 1) * h, 0);
if (err > 1e-8) throw new Error('轴对称磁静场求解未收敛');

for (const f of [0.014, 0.035, 0.065, 0.1, 0.15, 0.22, 0.3, 0.39, 0.49, 0.6, 0.71, 0.81, 0.9, 0.975]) {
  const lev = p[Math.round(8 / h)] * f;
  const edges = new Map();
  const segs = [];
  function edge(a, b) {
    if (p[a] > lev === p[b] > lev) return undefined;
    const i = Math.min(a, b);
    const k = i * 2 + (Math.abs(a - b) > 1 ? 1 : 0);
    if (!edges.has(k)) {
      const t = (lev - p[a]) / (p[b] - p[a]);
      edges.set(k, {
        x: ((a % n) + t * ((b % n) - (a % n))) * h,
        z: (Math.floor(a / n) + t * (Math.floor(b / n) - Math.floor(a / n))) * h,
        links: [],
      });
    }
    return edges.get(k);
  }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = n * j + i;
      const b = a + 1;
      const c = b + n;
      const u = a + n;
      if (Math.max(p[a], p[b], p[c], p[u]) < lev || Math.min(p[a], p[b], p[c], p[u]) > lev) continue;
      const e = [edge(a, b), edge(b, c), edge(c, u), edge(u, a)].filter(Boolean);
      if (e.length === 2) {
        e[0].links.push(e[1]);
        e[1].links.push(e[0]);
      }
    }
  }
  let prev;
  let cur = [...edges.values()].filter((o) => o.z === 0).sort((a, b) => a.x - b.x)[0];
  while (cur && segs.length < 3000) {
    segs.push([+cur.x.toFixed(4), +cur.z.toFixed(4)]);
    [prev, cur] = [cur, cur.links.find((a) => a !== prev)];
  }
  if (segs.length > 5) contours.push(segs);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  JSON.stringify({ version: 'lens-axisym-v1', h, L, field, contours, integral })
);
console.log({ h, L, iter, err, bz0: field[0][0], integral, outPath });
