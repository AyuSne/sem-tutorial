import { describe, it, expect } from 'vitest';
import { focusStudy, initialFocus } from './focus-study';
import { focusImage } from './focus-image';
import { computeProbePSF } from './psf';

describe('第四篇 · 球差与色差焦区', () => {
  it('matches an independent radial sweep at every ring and the minimax section', () => {
    for (const alpha of [6, 9, 14, 18]) {
      const s = { ...initialFocus('spherical'), alpha };
      const first = focusStudy(s);
      expect(first.focus(0.5, 0)).toBeCloseTo(-(alpha ** 2) / 2);
      expect(first.span).toBeCloseTo(2 * alpha ** 2);
      expect(first.geometricDiameter).toBeCloseTo(4 * first.formula);
      const best = focusStudy({ ...s, plane: first.best });
      expect(best.geometricDiameter).toBeCloseTo(first.formula);
      for (const f of [0, 0.1, 0.5, 0.75, 0.9, 1]) {
        const plane = -2 * alpha ** 2 * f;
        let max = 0;
        for (let i = 0; i <= 10000; i++) {
          const angle = (alpha * i) / 1e7;
          max = Math.max(max, Math.abs(plane * angle + 2e6 * angle ** 3));
        }
        expect(focusStudy({ ...s, plane }).geometricDiameter).toBeCloseTo(2 * max, 5);
      }
    }
  });
  it('keeps the lower energy upstream, reverses radial sign across focus and merges at zero spread', () => {
    const s = initialFocus('chromatic');
    const low = focusStudy(s);
    expect(low.focus(1, -1)).toBeCloseTo(-1200);
    expect(low.focus(1, 1)).toBeCloseTo(1200);
    expect(low.radial(0, 1, -1)).toBeCloseTo(-7.2);
    expect(low.radial(0, 1, 1)).toBeCloseTo(7.2);
    expect(low.formula / focusStudy({ ...s, voltage: 20 }).formula).toBeCloseTo(20);
    const mono = focusStudy({ ...s, spread: 0 });
    expect(mono.geometricDiameter).toBe(0);
    expect(focusImage(mono.spec).d50).toBeGreaterThan(0);
  });
  it('weights equal-area rings uniformly and isolates the compatible legacy path', () => {
    const spec = {
      ...focusStudy(initialFocus('spherical')).spec,
      includeDiffraction: false,
      sourceNm: 0,
      includeSpherical: false,
      defocusNm: 500,
    };
    const config = { grid: 128, pitchNm: 0.25, rings: 20 };
    const uniform = computeProbePSF(spec, config);
    const legacy = computeProbePSF({ ...spec, uniformPupil: false }, config);
    // Pure defocus produces a uniform disc of radius 7 nm. Its mean r² is R²/2.
    const r2 = uniform.psf.reduce(
      (sum, v, i) => sum + v * (((i % 128) - 64) ** 2 + (Math.floor(i / 128) - 64) ** 2) * 0.25 ** 2,
      0,
    );
    expect(Math.abs(r2 - 24.5)).toBeLessThan(0.03);
    expect(legacy.d50Nm).toBeGreaterThan(uniform.d50Nm);
    expect(computeProbePSF(spec, config).d50Nm).toBe(uniform.d50Nm);
  });
  it('renders the same two disks and shows loss of modulation, not a hard resolution cutoff', () => {
    const compare = (sharp: ReturnType<typeof initialFocus>, blurred: typeof sharp) => {
      const a = focusImage(focusStudy(sharp).spec);
      const b = focusImage(focusStudy(blurred).spec);
      expect(a.d50).toBeLessThan(b.d50);
      expect(a.row[32] / Math.max(...a.row)).toBeLessThan(b.row[32] / Math.max(...b.row));
    };
    const s = initialFocus('spherical'),
      c = initialFocus('chromatic');
    compare({ ...s, plane: -294 }, s);
    compare({ ...c, voltage: 20 }, c);
  });
});
