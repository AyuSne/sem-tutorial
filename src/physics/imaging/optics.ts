import { plane, type ImagePlane } from './fourier.ts';
import { gold } from '../../data/teaching-samples/nano.ts';
export const fwhm = 2 * Math.sqrt(2 * Math.log(2));
export function gaussian(input: ImagePlane, sx: number, sy = sx) {
  const n = Math.sqrt(input.length);
  let data = input;
  for (const [axis, sigma] of [sx, sy].entries()) {
    if (sigma < 0.05) continue;
    const r = Math.ceil(sigma * 4);
    const kernel = Float64Array.from({ length: 2 * r + 1 }, (_, j) =>
      Math.exp(-0.5 * ((j - r) / sigma) ** 2),
    );
    const mass = kernel.reduce((a, b) => a + b, 0);
    const out = plane(n);
    for (let i = 0; i < data.length; i++) {
      const x = axis ? Math.floor(i / n) : i % n,
        stride = axis ? n : 1;
      let sum = 0;
      for (let j = -r; j <= r; j++) {
        const dx = Math.max(-x, Math.min(j, n - 1 - x));
        sum += kernel[j + r] * data[i + dx * stride];
      }
      out[i] = sum / mass;
    }
    data = out;
  }
  return data;
}
export type Pattern = 'gold' | 'flat' | 'bars' | 'edge';
export function specimen(n: number, pitch: number, pattern: Pattern) {
  return plane(n).map((_, i) => {
    const x = ((i % n) - n / 2) * pitch,
      y = (Math.floor(i / n) - n / 2) * pitch;
    if (pattern === 'flat') return 0.32;
    if (pattern === 'bars') return 0.5 + 0.36 * Math.cos((Math.PI * x) / 4);
    if (pattern === 'edge') return x < 0 ? 0.14 : 0.84;
    return gold(x, y);
  });
}
