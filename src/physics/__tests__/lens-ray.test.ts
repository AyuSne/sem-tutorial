import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { type LensFieldDataset, sampleLensField } from '../lens-field';
import { locateRayTime, traceLensRay } from '../lens-ray';

const rootDir = fileURLToPath(new URL('../../../', import.meta.url));
const fieldPath = path.resolve(rootDir, 'public/data/lens-field.json');
const dataset = JSON.parse(fs.readFileSync(fieldPath, 'utf8')) as LensFieldDataset;

describe('轴对称电磁透镜 196 组数值自检', () => {
  it('默认 15 kV / 1.80 A 基准焦点与单位电流轴上峰场一致', () => {
    const [bz0, br0] = sampleLensField(dataset, 0, 0, 1);
    expect(bz0 * 1000).toBeCloseTo(94.921, 2);
    expect(br0).toBe(0);

    const paraxial = traceLensRay(dataset, 0.12, 1.8, 15);
    const outer = traceLensRay(dataset, 1.4, 1.8, 15);
    expect(paraxial.focus).not.toBeNull();
    expect(outer.focus).not.toBeNull();
    expect(paraxial.focus!).toBeCloseTo(9.6218, 3);
    expect(outer.focus!).toBeCloseTo(7.233, 3);
  });

  it('7 半径 × 7 电流 × 4 电压共 196 组：正反镜像、轴上直行、零励磁直行、速率守恒与半步收敛', () => {
    const radii = [0, 0.12, 0.38, 0.76, 1.08, 1.1, 1.4];
    const currents = [0, 0.4, 1, 1.5, 1.8, 2.2, 2.6];
    const voltages = [8, 15, 21, 30];

    let cases = 0;
    let maxMirrorErr = 0;
    let maxThetaMirrorErr = 0;
    let maxDrift = 0;
    let maxStepErr = 0;

    for (const V of voltages) {
      for (const I of currents) {
        for (const r0 of radii) {
          cases++;
          const pos = traceLensRay(dataset, r0, I, V, 0.04);
          const neg = traceLensRay(dataset, r0, -I, V, 0.04);
          maxDrift = Math.max(maxDrift, pos.maxDrift, neg.maxDrift);

          expect(pos.out.length).toBe(neg.out.length);
          expect(pos.focus === null).toBe(neg.focus === null);
          if (pos.focus !== null && neg.focus !== null) {
            maxMirrorErr = Math.max(maxMirrorErr, Math.abs(pos.focus - neg.focus));
          }

          const lastP = pos.out[pos.out.length - 1];
          const lastN = neg.out[neg.out.length - 1];
          maxMirrorErr = Math.max(
            maxMirrorErr,
            Math.abs(lastP.x - lastN.x),
            Math.abs(lastP.y + lastN.y),
            Math.abs(lastP.r - lastN.r)
          );
          maxThetaMirrorErr = Math.max(maxThetaMirrorErr, Math.abs(lastP.theta + lastN.theta));

          if (r0 === 0) {
            expect(pos.focus).toBeNull();
            expect(lastP.r).toBeLessThan(1e-12);
          }
          if (I === 0) {
            expect(pos.focus).toBeNull();
            expect(Math.abs(lastP.r - r0)).toBeLessThan(1e-12);
            expect(Math.abs(lastP.theta)).toBeLessThan(1e-12);
          }

          if (I > 0 && r0 > 0) {
            const fine = traceLensRay(dataset, r0, I, V, 0.02);
            if (pos.focus !== null && fine.focus !== null) {
              maxStepErr = Math.max(maxStepErr, Math.abs(pos.focus - fine.focus));
            }
          }
        }
      }
    }

    expect(cases).toBe(196);
    expect(maxMirrorErr).toBeLessThan(1e-12);
    expect(maxThetaMirrorErr).toBeLessThan(1e-12);
    expect(maxDrift).toBeLessThan(1e-7);
    expect(maxStepErr).toBeLessThan(5e-6);
  });

  it('离场区单电子切向速度回落趋零且保留约 45.4° 拉莫尔转角', () => {
    const single = traceLensRay(dataset, 1.08, 1.8, 15);
    const farIdx = locateRayTime(single.out, single.out[Math.round((6 + 17) / 0.04)].t);
    const far = single.out[farIdx];
    expect(Math.abs(far.vt)).toBeLessThan(0.01);
    const deg = Math.abs((far.theta * 180) / Math.PI);
    expect(deg).toBeGreaterThan(44);
    expect(deg).toBeLessThan(47);
  });
});
