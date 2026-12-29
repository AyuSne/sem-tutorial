import { scanFrame, type ScanState } from '../scan-optics';
import { expect, it } from 'vitest';
import { imageAt, magnification, screenSize, grainFwhm, separationNm } from '../scan-magnification';

it('holds screen width constant and scales both deflection axes together', () => {
  for (const drive of [100, 38.5, 10, 1, 0.2]) {
    const m = magnification(drive);
    expect(m.widthUm * m.magnification).toBeCloseTo(100000);
    expect(m.pixelNm * screenSize).toBeCloseTo(drive * 1000);
    expect(m.fraction * 100).toBeCloseTo(m.widthUm);
  }
});

it('preserves a single maximum on the central doublet with the wider probe', () => {
  for (const d of [1, 0.5, 0.2]) {
    for (const spot of [50, 2] as const) {
      const { profile, peak, valley } = imageAt(d, spot);
      const { pixelNm } = magnification(d);
      const w2 = grainFwhm ** 2 + spot ** 2;
      // Check the actual sampled row against the analytic sum of the two peaks.
      for (let i = 0; i < screenSize; i++) {
        const x = (i - (screenSize - 1) / 2) * pixelNm;
        if (Math.abs(x) > 60) continue;
        const expected = [-1, 1].reduce(
          (total, sign) =>
            total +
            ((215 * grainFwhm ** 2) / w2) *
              Math.exp(
                (-4 * Math.LN2 * ((x - (sign * separationNm) / 2) ** 2 + (pixelNm / 2) ** 2)) / w2
              ),
          22
        );
        expect(Math.abs(profile[i] - expected)).toBeLessThan(0.51);
      }
      if (spot === 50) expect(valley).toBe(peak);
      else expect(valley).toBeLessThan(0.65 * peak);
    }
  }
});

it('scales the same scan position about a fixed pivot without changing the spot', () => {
  const state: ScanState = {
    kind: 'scan',
    mode: 3,
    drive: 100,
    spotNm: 50,
    t: 197,
    fan: false,
    dual: true,
    axis: 'X',
    offset: 0,
    direction: 1,
    detail: '',
    part: '',
    preview: '',
    play: false,
    particles: false,
    spread: 0,
    labels: true,
    cut: true,
  };
  const start = scanFrame(state);
  expect(start.path.x).toBeGreaterThan(0);
  expect(start.path.y).toBeLessThan(0);
  for (const drive of [10, 1, 0.2]) {
    const { path, cursor } = scanFrame({ ...state, drive });
    expect(cursor).toEqual(start.cursor);
    expect(path.x).toBeCloseTo((start.path.x * drive) / 100);
    expect(path.y).toBeCloseTo((start.path.y * drive) / 100);
    expect(path.atHole).toBe(0);
    expect(scanFrame({ ...state, drive, spotNm: 2 }).path).toEqual(path);
  }
  expect(50 / magnification(0.2).pixelNm).toBe(64);
});
