// A centred square calibration target. Distances on the specimen are in nm.
// Drive is a percentage of the full-amplitude 100 µm scan, not probe current.
export const screenSize = 256;
export const displayUm = 100_000;
export const separationNm = 36;
export const grainFwhm = 24;
export type SpotNm = 2 | 50;

export function magnification(drive: number) {
  const fraction = drive / 100;
  const widthUm = +(100 * fraction).toPrecision(10);
  return {
    widthUm,
    magnification: displayUm / widthUm,
    pixelNm: (widthUm * 1000) / screenSize,
    fraction,
  };
}

type Grain = { x: number; y: number; fwhm: number; height: number };
const grains: Grain[] = [];
for (const x of [-separationNm / 2, separationNm / 2]) {
  grains.push({ x, y: 0, fwhm: grainFwhm, height: 215 });
}

// A repeatable multiscale pattern. Keep a clear neighbourhood around
// the central doublet for the line profile. No new texture on zoom.
let seed = 37;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (const scale of [50000, 15000, 5000, 1500, 500]) {
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.39996 + random() * 0.36;
    const radius = scale * (0.54 + 0.91 * random());
    const x = Math.cos(angle) * radius,
      y = Math.sin(angle) * radius;
    const d = scale * (0.047 + 0.18 * random());
    const height = 92 + 97 * random();
    grains.push({ x, y, fwhm: d, height });
    // Bright rims and small satellite grains use the same convolution.
    grains.push({ x: x + d * 0.09, y: y + d * 0.12, fwhm: d * 0.72, height: -0.72 * height });
    // Smaller grains on the perimeter give visible landmarks between decades.
    for (let k = 0; k < 18; k++) {
      const a = k * 2.4;
      const r = d * (0.24 + ((k * 11) % 17) * 0.018);
      grains.push({
        x: x + r * Math.cos(a),
        y: y + r * Math.sin(a),
        fwhm: d * (0.036 + 0.015 * (k % 4)),
        height: height * 0.44,
      });
    }
    for (let k = 0; k < 4; k++) {
      const a = random() * Math.PI * 2;
      grains.push({
        x: x + d * 0.77 * Math.cos(a),
        y: y + d * 0.77 * Math.sin(a),
        fwhm: d * (0.09 + 0.15 * random()),
        height: height * 0.75,
      });
    }
  }
}

// Three unequal fiducials around the two central spots.
for (const [x, y, d] of [
  [-3000, -1800, 1820],
  [1760, -2700, 1400],
  [2550, 1980, 1000],
]) {
  grains.push(
    { x, y, fwhm: d, height: 208 },
    { x: x + d * 0.05, y: y + d * 0.05, fwhm: d * 0.58, height: -160 }
  );
}

export function imageAt(drive: number, spotNm: SpotNm) {
  const { pixelNm } = magnification(drive);
  const n = screenSize;
  const pixels = new Float32Array(n * n).fill(22);
  const row = new Float64Array(n);
  // Convolve Gaussian features with a unit-integral circular Gaussian probe.
  // Variances add. The peak falls as the area grows. Evaluate at pixel centres.
  for (const g of grains) {
    const width2 = g.fwhm * g.fwhm + spotNm * spotNm;
    const h = (g.height * g.fwhm * g.fwhm) / width2;
    const factor = (-4 * Math.LN2 * pixelNm * pixelNm) / width2;
    const x = (n - 1) / 2 + g.x / pixelNm,
      y = (n - 1) / 2 + g.y / pixelNm;
    const extent = (2.5 * Math.sqrt(width2)) / pixelNm;
    const i0 = Math.max(0, Math.ceil(x - extent)),
      i1 = Math.min(n - 1, Math.floor(x + extent));
    const j0 = Math.max(0, Math.ceil(y - extent)),
      j1 = Math.min(n - 1, Math.floor(y + extent));
    if (i0 > i1 || j0 > j1) continue;
    for (let i = i0; i <= i1; i++) row[i] = h * Math.exp(factor * (i - x) ** 2);
    for (let j = j0; j <= j1; j++) {
      const v = Math.exp(factor * (j - y) ** 2);
      for (let i = i0; i <= i1; i++) pixels[j * n + i] += v * row[i];
    }
  }
  const gray = new Uint8ClampedArray(pixels);
  const profile = gray.slice((n * n) / 2, (n * n) / 2 + n);
  const middle = n / 2;
  const half = Math.min(middle, Math.ceil(40 / pixelNm));
  const peak = Math.max(...profile.subarray(middle - half, middle + half));
  const valley = profile[middle];
  return { gray, profile, valley, peak };
}
