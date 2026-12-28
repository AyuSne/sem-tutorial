export type ImagePlane = Float64Array;
export function plane(n: number) {
  return new Float64Array(n * n);
}
// 基 2 蝶形运算，行列分离。正变换不缩放，逆变换除以像素总数。
export function fft(re: ImagePlane, im: ImagePlane, inverse = false) {
  const n = Math.sqrt(re.length);
  if (n < 2 || !Number.isInteger(n) || n & (n - 1) || im.length !== re.length)
    throw Error('需要二的幂次方形网格');
  for (const stride of [1, n]) {
    for (let row = 0; row < n; row++) {
      const base = row * (stride === 1 ? n : 1);
      for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i >= j) continue;
        const a = base + i * stride,
          b = base + j * stride;
        const r = re[a],
          q = im[a];
        re[a] = re[b];
        im[a] = im[b];
        re[b] = r;
        im[b] = q;
      }
      for (let size = 2; size <= n; size *= 2) {
        for (let k = 0; k < size / 2; k++) {
          const t = ((inverse ? 2 : -2) * Math.PI * k) / size,
            c = Math.cos(t),
            s = Math.sin(t);
          for (let j = k; j < n; j += size) {
            const a = base + j * stride,
              b = a + (size / 2) * stride;
            const r = c * re[b] - s * im[b],
              v = c * im[b] + s * re[b];
            re[b] = re[a] - r;
            im[b] = im[a] - v;
            re[a] += r;
            im[a] += v;
          }
        }
      }
    }
  }
  if (inverse)
    for (let i = 0; i < re.length; i++) {
      re[i] /= re.length;
      im[i] /= re.length;
    }
}
export function transform(image: ImagePlane) {
  const n = Math.sqrt(image.length),
    mean = image.reduce((a, b) => a + b, 0) / image.length;
  const win = Float64Array.from({ length: n }, (_, i) => Math.sin((Math.PI * i) / (n - 1)) ** 2);
  const re = image.map((v, i) => (v - mean) * win[i % n] * win[Math.floor(i / n)]),
    im = plane(n);
  fft(re, im);
  return { re, im };
}
export function spectrum(image: ImagePlane) {
  const { re, im } = transform(image),
    n = Math.sqrt(re.length);
  const radial = new Float64Array(n / 2 + 1),
    bins = radial.slice();
  const power = re.map((_, i) => {
    const x = (i % n) - n / 2,
      y = Math.floor(i / n) - n / 2,
      j = ((x + n) % n) + ((y + n) % n) * n;
    const v = (re[j] ** 2 + im[j] ** 2) / (n * n);
    const r = Math.round(Math.hypot(x, y));
    if (r < radial.length) {
      radial[r] += v;
      bins[r]++;
    }
    return v;
  });
  return { power, radial: radial.map((v, i) => v / bins[i]) };
}
export function sample(image: ImagePlane, n: number, x: number, y: number) {
  const a = Math.min(n - 2, Math.floor(x)),
    b = Math.min(image.length / n - 2, Math.floor(y)),
    i = b * n + a,
    u = x - a,
    v = y - b;
  return (
    (image[i] * (1 - u) + image[i + 1] * u) * (1 - v) +
    (image[i + n] * (1 - u) + image[i + n + 1] * u) * v
  );
}
