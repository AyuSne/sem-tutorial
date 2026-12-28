import { gaussian } from './optics.ts';
import { fft, transform, sample, type ImagePlane } from './fourier.ts';

export type Shift = { x: number; y: number; score: number; ok: boolean };
export function register(ref: ImagePlane, moving: ImagePlane): Shift {
  const n = Math.sqrt(ref.length);
  if (ref.length !== moving.length || n < 32) throw Error('配准视野不一致或过小');
  const a = transform(ref),
    b = transform(moving);
  // moving × conj(reference) 对应图像相对首帧的正向位移。
  let sum = 0,
    dominant = 0;
  for (let i = 0; i < ref.length; i++) {
    const r = b.re[i] * a.re[i] + b.im[i] * a.im[i],
      v = b.im[i] * a.re[i] - b.re[i] * a.im[i];
    const m = Math.hypot(r, v);
    sum += m;
    dominant = Math.max(dominant, m);
    a.re[i] = m > 1e-10 ? r / m : 0;
    a.im[i] = m > 1e-10 ? v / m : 0;
  }
  fft(a.re, a.im, true);
  const c = a.re;
  let peak = 0;
  for (let i = 1; i < c.length; i++) if (c[i] > c[peak]) peak = i;
  const wrap = (j: number) => ((j + n + n / 2) % n) - n / 2;
  let x = wrap(peak % n),
    y = wrap(Math.floor(peak / n));
  let noise = 0,
    second = 0;
  for (let i = 0; i < c.length; i++) {
    if (Math.abs(wrap((i % n) - x)) <= 3 && Math.abs(wrap(Math.floor(i / n) - y)) <= 3) continue;
    noise += c[i] ** 2;
    second = Math.max(second, c[i]);
  }
  const score = c[peak] / Math.sqrt(noise / c.length + 1e-18);
  if (
    !sum ||
    dominant / sum > 0.12 ||
    score < 7 ||
    c[peak] < second * 1.35 ||
    Math.abs(x) > n / 4 ||
    Math.abs(y) > n / 4
  )
    return { x, y, score, ok: false };
  // 等重叠区域上优化零均值归一化相关，拒绝只有随机峰的候选。
  const first = gaussian(ref, 1.6),
    secondFrame = gaussian(moving, 1.6);
  const loX = Math.max(0, -x) + 5,
    hiX = Math.min(n, n - x) - 5,
    loY = Math.max(0, -y) + 5,
    hiY = Math.min(n, n - y) - 5;
  function corr(dx: number, dy: number) {
    let sx = 0,
      sy = 0,
      xx = 0,
      yy = 0,
      xy = 0;
    for (let j = loY; j < hiY; j++)
      for (let i = loX; i < hiX; i++) {
        const u = first[j * n + i],
          v = sample(secondFrame, n, i + dx, j + dy);
        sx += u;
        sy += v;
        xx += u * u;
        yy += v * v;
        xy += u * v;
      }
    const count = (hiX - loX) * (hiY - loY);
    return (
      (xy - (sx * sy) / count) /
      Math.sqrt(Math.max(1e-18, (xx - (sx * sx) / count) * (yy - (sy * sy) / count)))
    );
  }
  let best = corr(x, y);
  for (let h = 2; h >= 1 / 64; h /= 2) {
    for (const axis of [0, 1]) {
      const dx = axis ? 0 : h,
        dy = axis ? h : 0;
      const left = corr(x - dx, y - dy),
        right = corr(x + dx, y + dy);
      if (Math.max(left, right) > best) {
        const sign = left > right ? -1 : 1;
        x += dx * sign;
        y += dy * sign;
        best = Math.max(left, right);
      }
    }
  }
  return { x, y, score, ok: best > 0.15 };
}
