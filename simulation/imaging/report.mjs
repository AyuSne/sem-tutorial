import { acquire, standard, integrate } from '../../src/physics/imaging/scan.ts';
// 单独汇总帧间平移。配准从未接收位移真值。
const conditions = [
  ['标称', {}],
  ['零漂移', { speed: 0 }],
  ['低计数', { pA: 5 }],
  ['极低计数', { pA: 1 }],
  ['平坦', { pattern: 'flat' }],
  ['周期', { pattern: 'bars' }],
  ['非线性与工频', { curved: true, hz: 50 }],
];
const results = [];
for (const [name, changes] of conditions) {
  let accepted = 0,
    square = 0,
    worst = 0,
    raw = 0,
    aligned = 0,
    common = 0;
  for (let seed = 601; seed <= 605; seed++) {
    const frames = acquire({ ...standard, seed, ...changes });
    for (let i = 1; i < frames.shifts.length; i++) {
      const v = frames.shifts[i],
        t = frames.truth[i];
      if (!v.ok) continue;
      const error = Math.hypot(v.x - t.x, v.y - t.y);
      square += error * error;
      accepted++;
      worst = Math.max(worst, error);
    }
    const a = integrate(frames, 16, false),
      b = integrate(frames, 16, true);
    if (b.used !== 16) continue;
    for (let i = 0; i < b.image.length; i++)
      if (b.coverage[i] === 16) {
        const target = frames.frames[0][i] / frames.scale;
        raw += (a.image[i] - target) ** 2;
        aligned += (b.image[i] - target) ** 2;
        common++;
      }
  }
  results.push({
    name,
    changes,
    accepted,
    attempted: 75,
    rmsePx: accepted ? Math.sqrt(square / accepted) : null,
    worstPx: accepted ? worst : null,
    common,
    rawMSE: common ? raw / common : null,
    alignedMSE: common ? aligned / common : null,
  });
}
console.log(JSON.stringify({ standard, seeds: [601, 602, 603, 604, 605], results }, null, 2));
