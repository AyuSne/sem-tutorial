import { random } from './electron-transport/model.ts';

// 小均值用指数等待时间，大均值用 Hörmann PTRS 变换拒绝抽样。
function logFactorial(k: number) {
  if (k < 10) {
    let v = 0;
    for (let i = 2; i <= k; i++) v += Math.log(i);
    return v;
  }
  return (
    (k + 0.5) * Math.log(k) -
    k +
    0.9189385332046727 +
    1 / (12 * k) -
    1 / (360 * k ** 3) +
    1 / (1260 * k ** 5)
  );
}
export function poisson(mean: number, u: () => number) {
  if (!(mean >= 0 && Number.isFinite(mean))) throw Error('无效计数均值');
  if (mean < 10) {
    const threshold = Math.exp(-mean);
    let k = 0,
      p = u();
    while (p > threshold) {
      p *= u();
      k++;
    }
    return k;
  }
  const b = 0.931 + 2.53 * Math.sqrt(mean),
    a = -0.059 + 0.02483 * b;
  const invAlpha = 1.1239 + 1.1328 / (b - 3.4),
    vr = 0.9277 - 3.6224 / (b - 2);
  for (;;) {
    const x = u() - 0.5,
      v = u(),
      s = 0.5 - Math.abs(x),
      k = Math.floor(((2 * a) / s + b) * x + mean + 0.43);
    if (s >= 0.07 && v <= vr) return k;
    if (k < 0 || (s < 0.013 && v > s)) continue;
    if (
      Math.log((v * invAlpha) / (a / (s * s) + b)) <=
      -mean + k * Math.log(mean) - logFactorial(k)
    )
      return k;
  }
}
export function emissionFactor(timeUs: number, ripple: number) {
  return 1 + (ripple / 100) * Math.sin(timeUs * 1e-6 * 100 * Math.PI);
}
export function capture(
  image: Float32Array,
  dwell: number,
  frames: number,
  seed: number,
  currentPa = 50,
  ripple = 0,
) {
  const counts = new Uint32Array(image.length);
  const scale = ((currentPa * dwell * 1e-18) / 1.602176634e-19) * 0.2;
  for (let f = 0; f < frames; f++) {
    const u = random(seed, f);
    for (let i = 0; i < image.length; i++)
      counts[i] += poisson(
        ((image[i] * scale) / frames) *
          emissionFactor(((f * image.length + i + 0.5) * dwell) / frames, ripple),
        u,
      );
  }
  return { counts, scale };
}
export function mapGray(
  { counts, scale }: ReturnType<typeof capture>,
  gain: number,
  offset: number,
) {
  const bins = new Uint32Array(256),
    gray = new Uint8ClampedArray(counts.length);
  let dark = 0,
    light = 0;
  for (let i = 0; i < counts.length; i++) {
    const v = (255 * gain * counts[i]) / scale + offset;
    if (v < 0) dark++;
    if (v > 255) light++;
    gray[i] = v;
    bins[gray[i]]++;
  }
  return { bins, gray, dark, light };
}
