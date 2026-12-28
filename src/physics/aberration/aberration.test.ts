import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { type LensFieldDataset } from '../lens-field.ts';
import { traceLensRay } from '../lens-ray.ts';
import { plane } from '../imaging/fourier.ts';
import { specimen } from '../imaging/optics.ts';
import { measure, profile } from '../imaging/metrology.ts';
import { target } from '../imaging/response.ts';
import {
  airyIntensity,
  buildAxialEnergyProfile,
  calibrateNumericalLens,
  combineAstigmatism,
  computeComaRings,
  computeDeceleration,
  computeDistortionField,
  computeFieldCurvature,
  computeProbePSF,
  computeSpotBudget,
  convolveSpecimenWithPSF,
  electronWavelengthNm,
  GUN_PRESETS,
  LENS_PRESETS,
  sampleMidplaneFieldEnhancement,
  sampleQuadrupoleField,
  traceGeneralRay,
  traceNumericalComaRings,
  traceNumericalDistortionGrid,
} from './index.ts';

const rootDir = fileURLToPath(new URL('../../../', import.meta.url));
const dataset = JSON.parse(
  fs.readFileSync(path.resolve(rootDir, 'public/data/lens-field.json'), 'utf8'),
) as LensFieldDataset;

describe('第三篇真实磁场 RK4 像差提取与力学自检', () => {
  it('通用三维 RK4 在轴对称平行入射下与第三篇 traceLensRay 数值完全等价', () => {
    for (const r0 of [0.12, 0.76, 1.4]) {
      const ref = traceLensRay(dataset, r0, 1.8, 15, 0.04);
      const gen = traceGeneralRay(dataset, { x0: r0, y0: 0 }, 1.8, 15, { step: 0.04 });
      expect(gen.closestZ!).toBeCloseTo(ref.focus!, 10);
      expect(gen.points.at(-1)!.x).toBeCloseTo(ref.out.at(-1)!.x, 12);
      expect(gen.points.at(-1)!.y).toBeCloseTo(ref.out.at(-1)!.y, 12);
    }
  });

  it('极靴中面磁场离轴单调增强，且近轴区符合拉普拉斯二阶展开', () => {
    const { bz0T, bzz0TPerMm2, samples } = sampleMidplaneFieldEnhancement(dataset, 1.8, 16);
    expect(bz0T).toBeGreaterThan(0.16);
    expect(bzz0TPerMm2).toBeLessThan(0);
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i].bzNumericalT).toBeGreaterThanOrEqual(samples[i - 1].bzNumericalT - 1e-6);
    }
    // 近轴 r <= 0.6 mm 处与拉普拉斯近似高度吻合
    const near = samples.find((s) => Math.abs(s.rMm - 0.5) < 0.06)!;
    expect(Math.abs(near.bzNumericalT - near.bzLaplaceApproxT) / near.bzNumericalT).toBeLessThan(0.01);
  });

  it('实测球差最小弥散圆位置近 3/4 欠焦、直径缩近 1/4；实测电流纹波为电压纹波的约 -2 倍（含相对论修正）', () => {
    const cal = calibrateNumericalLens(dataset, 1.8, 15, 1.0);
    expect(cal.paraxialFocusMm).toBeCloseTo(9.632, 2);
    expect(cal.outerFocusMm).toBeLessThan(cal.paraxialFocusMm);
    expect(cal.csNumericalMm).toBeGreaterThan(10);
    expect(cal.dlcUnderfocusFraction).toBeGreaterThan(0.68);
    expect(cal.dlcUnderfocusFraction).toBeLessThan(0.82);
    expect(cal.dlcShrinkRatio).toBeGreaterThan(3.5);
    expect(cal.dlcShrinkRatio).toBeLessThan(4.5);

    expect(cal.ccFromVoltageMm).toBeGreaterThan(5);
    // 15 kV 相对论修正使 -2 / (1 + eV / 2mc²) ≈ -1.971
    expect(cal.currentToVoltageRatio).toBeCloseTo(-1.972, 2);
    expect(Math.abs(cal.ccFromCurrentMm / cal.ccFromVoltageMm - 1)).toBeLessThan(0.02);
  });

  it('磁四极场无散无旋、磁极与挤压主轴差 45°，八极反向叠加可精确消除像散', () => {
    const quad = { gx: 0.012, gy: 0 };
    // 在 x > 0, y = 0 处 Bx = 0, By < 0 => F_x = +e v_z By < 0（向内挤压），故 x 先聚焦 (f_x < f_y)
    const [bxPosX, byPosX] = sampleQuadrupoleField(1, 0, 0, quad);
    expect(bxPosX).toBeCloseTo(0, 12);
    expect(byPosX).toBeLessThan(0);

    const rx = traceGeneralRay(dataset, { x0: 0.4, y0: 0 }, 1.8, 15, { quadrupole: quad });
    const ry = traceGeneralRay(dataset, { x0: 0, y0: 0.4 }, 1.8, 15, { quadrupole: quad });
    expect(rx.maxDrift).toBeLessThan(1e-7);
    expect(ry.maxDrift).toBeLessThan(1e-7);
    expect(rx.closestZ!).toBeLessThan(ry.closestZ! - 0.15);

    // 施加等大反向 Stig X 后正交焦点完全重合
    const rx0 = traceGeneralRay(dataset, { x0: 0.4, y0: 0 }, 1.8, 15, { quadrupole: { gx: 0, gy: 0 } });
    const ry0 = traceGeneralRay(dataset, { x0: 0, y0: 0.4 }, 1.8, 15, { quadrupole: { gx: 0, gy: 0 } });
    expect(Math.abs(rx0.closestZ! - ry0.closestZ!)).toBeLessThan(1e-4);

    // 任意斜向像散由两路正交 Stig X/Y 精确归零
    const angle = 32;
    const amp = 600;
    const rad2 = (2 * angle * Math.PI) / 180;
    const res = combineAstigmatism(amp, angle, -amp * Math.cos(rad2), -amp * Math.sin(rad2));
    expect(res.residualNm).toBeLessThan(1e-10);
  });

  it('快电子比慢电子受力更大但曲率半径更大、焦点更靠后（破解色差反直觉）', () => {
    const slow = traceGeneralRay(dataset, { x0: 0.6, y0: 0 }, 1.8, 12);
    const fast = traceGeneralRay(dataset, { x0: 0.6, y0: 0 }, 1.8, 18);
    // 在极靴入口处（z ≈ -1.5 mm）速度近似沿 z，比较局部磁洛伦兹力与曲率半径
    const atEntry = (r: typeof slow) => r.points.find((p) => p.z >= -1.5)!;
    const pSlow = atEntry(slow);
    const pFast = atEntry(fast);
    expect(pFast.lorentzForceN).toBeGreaterThan(pSlow.lorentzForceN);
    expect(pFast.curvatureRadiusMm!).toBeGreaterThan(pSlow.curvatureRadiusMm!);
    expect(fast.closestZ!).toBeGreaterThan(slow.closestZ!);
  });

  it('真实磁场斜入射追迹呈现出彗差同心环外移与离轴拉莫尔螺旋畸变', () => {
    const coma = traceNumericalComaRings(dataset, 1.8, 15, 0.035, 0.55);
    const rInner = Math.hypot(...coma.rings[0].center);
    const rOuter = Math.hypot(...coma.rings[3].center);
    expect(rOuter).toBeGreaterThan(rInner * 4);
    expect(coma.rings[3].radiusMm).toBeGreaterThan(coma.rings[0].radiusMm * 4);

    const distUpstream = traceNumericalDistortionGrid(dataset, 1.8, 15, 0.055, 3, -10);
    const distCenter = traceNumericalDistortionGrid(dataset, 1.8, 15, 0.055, 3, 0);
    const cornerUp = distUpstream.nodes.find((n) => n.ix === 3 && n.iy === 3)!;
    const cornerCtr = distCenter.nodes.find((n) => n.ix === 3 && n.iy === 3)!;
    expect(Math.abs(cornerUp.radialErrPct)).toBeGreaterThan(0.5);
    expect(Math.abs(cornerUp.spiralDeg)).toBeGreaterThan(0.2);
    // 中心双偏转支点显著压低离轴畸变（呼应第三篇双偏转）
    expect(Math.abs(cornerCtr.radialErrPct)).toBeLessThan(Math.abs(cornerUp.radialErrPct) * 0.2);
  });
});

describe('第八篇标准虚拟 SEM 解析基准与束减速精确验算', () => {
  const vLens = LENS_PRESETS['virtual-sem'];
  const schottky = GUN_PRESETS.schottky;

  it('德布罗意波长经典值与相对论值与第八篇一致', () => {
    expect(electronWavelengthNm(10, false)).toBeCloseTo(0.012264, 5);
    expect(electronWavelengthNm(10, true)).toBeCloseTo(0.012205, 5);
    expect(electronWavelengthNm(1, false)).toBeCloseTo(0.038783, 5);
    expect(electronWavelengthNm(1, true)).toBeCloseTo(0.038764, 5);
  });

  it('10 kV / 1 kV 低束流与有限束流最优点右移与第八篇算例精确匹配', () => {
    const run = (voltageKv: number, currentPa: number) => {
      const b0 = computeSpotBudget({
        voltageKv,
        alphaMrad: 5,
        csMm: vLens.csMm,
        ccMm: vLens.ccMm,
        deltaEEv: schottky.deltaEEv,
        currentPa,
        reducedBrightness: schottky.reducedBrightness,
        wdMm: vLens.defaultWdMm,
        constraint: 'fixed-current',
      });
      return computeSpotBudget({
        voltageKv,
        alphaMrad: b0.alphaOptMrad,
        csMm: vLens.csMm,
        ccMm: vLens.ccMm,
        deltaEEv: schottky.deltaEEv,
        currentPa,
        reducedBrightness: schottky.reducedBrightness,
        wdMm: vLens.defaultWdMm,
        constraint: 'fixed-current',
      });
    };

    const k10 = run(10, 0);
    expect(k10.alphaOptMrad).toBeCloseTo(5.52, 1);
    expect(k10.dMinNm).toBeCloseTo(1.9, 1);

    const k1 = run(1, 0);
    expect(k1.alphaOptMrad).toBeCloseTo(3.14, 1);
    expect(k1.dMinNm).toBeCloseTo(10.66, 1);
    // 1 kV 最优点精确落在衍射 = 色差处
    expect(Math.abs(k1.ddNm - k1.dcNm)).toBeLessThan(0.05);

    const p10 = run(10, 10);
    const p200 = run(10, 200);
    const n2 = run(10, 2000);
    expect(p10.alphaOptMrad).toBeCloseTo(5.6, 1);
    expect(p10.dMinNm).toBeCloseTo(1.94, 1);
    expect(p200.alphaOptMrad).toBeCloseTo(6.8, 1);
    expect(p200.dMinNm).toBeCloseTo(2.39, 1);
    expect(n2.alphaOptMrad).toBeCloseTo(10.0, 1);
    expect(n2.dMinNm).toBeCloseTo(3.93, 1);
  });

  it('束流减速：电子斯涅尔定律、衍射 √R 严格抵消、拉格朗日不变量、短 WD 色差与镜面反射', () => {
    const cases: [number, number, number][] = [
      [10, 1.65, 6.84],
      [5, 0.89, 5.02],
      [3, 0.58, 4.07],
      [2, 0.43, 3.5],
    ];
    for (const [wd, expectedCc, expectedD] of cases) {
      const r = computeDeceleration({
        vColKv: 10,
        biasKv: 9,
        wdMm: wd,
        alphaColMrad: 3,
        autoOptimalAlpha: true,
        csMagMm: vLens.csMm,
        ccMagMm: vLens.ccMm,
        deltaEEv: schottky.deltaEEv,
        reducedBrightness: schottky.reducedBrightness,
        currentPa: 0,
      });
      expect(r.mirrorMode).toBe(false);
      expect(r.eLandingKeV).toBeCloseTo(1, 6);
      expect(r.ratioR).toBeCloseTo(10, 6);
      expect(r.alphaLandMrad! / r.alphaColMrad).toBeCloseTo(Math.sqrt(10), 6);
      // 衍射斑在镜筒端与着陆端严格相等（√R 约消）
      expect(r.ddFromLandingNm!).toBeCloseTo(r.ddFromColumnNm, 9);
      expect(r.ccEffTotalMm!).toBeCloseTo(expectedCc, 2);
      expect(r.decelBudget!.dTotalNm).toBeCloseTo(expectedD, 1);
    }

    // 有限电流下拉格朗日—亥姆霍兹不变量 d·α·√V 严格守恒
    const lag = computeDeceleration({
      vColKv: 10,
      biasKv: 9,
      wdMm: 2,
      alphaColMrad: 3,
      autoOptimalAlpha: false,
      csMagMm: vLens.csMm,
      ccMagMm: vLens.ccMm,
      deltaEEv: schottky.deltaEEv,
      reducedBrightness: schottky.reducedBrightness,
      currentPa: 50,
    });
    expect(lag.lagrangeLand!).toBeCloseTo(lag.lagrangeCol, 8);
    // 倒飞信号电子能沟 500–1000 eV（5→1 kV 或 10→1 kV 均为 495..995 eV）
    expect(lag.signalReturn.energyGapEv).toBeCloseTo(495, 0);

    // 荷电超限触发电子反射镜，转折高度精确
    const mirror = computeDeceleration({
      vColKv: 5,
      biasKv: 4,
      chargeShiftKv: 2, // 总表面负电位 6 kV > 5 kV => 距样品高度 WD*(1 - 5/6) = WD/6 处弹回
      wdMm: 3,
      alphaColMrad: 3,
      csMagMm: vLens.csMm,
      ccMagMm: vLens.ccMm,
      deltaEEv: schottky.deltaEEv,
      reducedBrightness: schottky.reducedBrightness,
      currentPa: 10,
    });
    expect(mirror.mirrorMode).toBe(true);
    expect(mirror.mirrorTurnHeightMm!).toBeCloseTo(0.5, 5);
    expect(buildAxialEnergyProfile(10, 1)).toHaveLength(6);
  });
});

describe('统一二维束斑 PSF 引擎、离轴模型与第六篇成像链耦合', () => {
  it('艾里核精确落点、PSF 能量守恒与平场不变性', () => {
    const lam = electronWavelengthNm(1, true);
    const alpha = 0.004;
    // 第一暗环在 r = 0.6098 λ / α
    expect(airyIntensity((0.609835 * lam) / alpha, lam, alpha)).toBeLessThan(1e-6);

    const airyOnly = computeProbePSF(
      {
        voltageKv: 1,
        alphaMrad: 4,
        defocusNm: 0,
        csMm: 0,
        ccMm: 0,
        deltaEEv: 0,
        astigNm: 0,
        astigAngleDeg: 0,
        sourceNm: 0,
        includeDiffraction: true,
      },
      { grid: 128, pitchNm: 0.25 },
    );
    expect(airyOnly.psf.every((v) => v >= 0)).toBe(true);
    expect(airyOnly.enclosedMass).toBeGreaterThan(0.96);
    expect(airyOnly.enclosedMass).toBeLessThanOrEqual(1 + 1e-6);
    // 理论艾里 FWHM ≈ 0.514 λ / α
    const expectedFwhm = (0.514 * lam) / alpha;
    expect(Math.abs(airyOnly.fwhmXNm - expectedFwhm) / expectedFwhm).toBeLessThan(0.06);

    const flat = plane(128).fill(0.45);
    const convFlat = convolveSpecimenWithPSF(flat, airyOnly, 0.45);
    expect(convFlat.every((v) => Math.abs(v - 0.45) < 1e-8)).toBe(true);

    // 验证 64×64 局部微区卷积尺寸通用性与平场守恒
    const psf64 = computeProbePSF(
      {
        voltageKv: 10,
        alphaMrad: 6,
        defocusNm: 300,
        csMm: 0,
        ccMm: 0,
        deltaEEv: 0,
        astigNm: 0,
        astigAngleDeg: 0,
        sourceNm: 0.6,
      },
      { grid: 64, pitchNm: 0.75, rings: 12 },
    );
    const flat64 = plane(64).fill(0.32);
    const convFlat64 = convolveSpecimenWithPSF(flat64, psf64, 0.32);
    expect(convFlat64.length).toBe(64 * 64);
    expect(convFlat64.every((v) => Math.abs(v - 0.32) < 1e-8)).toBe(true);
  });

  it('像散穿焦 90° 互换、彗差单边偏移、球差最佳欠焦缩斑与采样收敛', () => {
    const base = {
      voltageKv: 10,
      alphaMrad: 10,
      defocusNm: 0,
      csMm: 0,
      ccMm: 0,
      deltaEEv: 0,
      astigNm: 600,
      astigAngleDeg: 0,
      sourceNm: 0.2,
      includeDiffraction: true,
    };
    const under = computeProbePSF({ ...base, defocusNm: -300 }, { grid: 128, pitchNm: 0.25 });
    const over = computeProbePSF({ ...base, defocusNm: 300 }, { grid: 128, pitchNm: 0.25 });
    // 欠焦为竖线 (fwhmY > fwhmX)，过焦严格互换 90° 为横线 (fwhmX > fwhmY)
    expect(under.fwhmYNm).toBeGreaterThan(under.fwhmXNm * 2);
    expect(over.fwhmXNm).toBeGreaterThan(over.fwhmYNm * 2);
    expect(Math.abs(under.fwhmYNm - over.fwhmXNm)).toBeLessThan(0.15);

    // 球差在 -0.75 Cs α² 处的 D80 显著小于高斯焦面 0
    const sphGauss = computeProbePSF(
      { ...base, astigNm: 0, csMm: 2, alphaMrad: 15, defocusNm: 0 },
      { grid: 128, pitchNm: 0.25 },
    );
    const sphOpt = computeProbePSF(
      { ...base, astigNm: 0, csMm: 2, alphaMrad: 15, defocusNm: -0.75 * 2e6 * 0.015 ** 2 },
      { grid: 128, pitchNm: 0.25 },
    );
    expect(sphOpt.d80Nm).toBeLessThan(sphGauss.d80Nm * 0.4);

    // 彗差质心偏移显著非零，对称像差质心严格居中
    const comaPsf = computeProbePSF(
      { ...base, astigNm: 0, comaNm: 2.0, comaAngleDeg: 0 },
      { grid: 128, pitchNm: 0.25 },
    );
    expect(comaPsf.centroidNm[0]).toBeGreaterThan(1.5);
    expect(Math.abs(comaPsf.centroidNm[1])).toBeLessThan(0.05);
    expect(Math.hypot(...sphOpt.centroidNm)).toBeLessThan(0.05);

    // 圆瞳 20 环 vs 40 环收敛性
    const fine = computeProbePSF(
      { ...base, astigNm: 0, csMm: 2, ccMm: 4, deltaEEv: 0.6, alphaMrad: 10 },
      { grid: 128, pitchNm: 0.25, rings: 40 },
    );
    const std = computeProbePSF(
      { ...base, astigNm: 0, csMm: 2, ccMm: 4, deltaEEv: 0.6, alphaMrad: 10 },
      { grid: 128, pitchNm: 0.25, rings: 20 },
    );
    expect(Math.abs(std.d50Nm - fine.d50Nm) / fine.d50Nm).toBeLessThan(0.02);
  });

  it('第四篇束斑核直接接入第六篇双颗粒与边缘测量保持物理单调性', () => {
    const sharp = computeProbePSF(
      {
        voltageKv: 10,
        alphaMrad: 5.5,
        defocusNm: -20,
        csMm: 2,
        ccMm: 4,
        deltaEEv: 0.6,
        astigNm: 0,
        astigAngleDeg: 0,
        sourceNm: 0.4,
      },
      { grid: 128, pitchNm: 0.125 },
    );
    const blurry = computeProbePSF(
      {
        voltageKv: 1,
        alphaMrad: 5.5,
        defocusNm: 0,
        csMm: 2,
        ccMm: 4,
        deltaEEv: 0.6,
        astigNm: 0,
        astigAngleDeg: 0,
        sourceNm: 0.4,
      },
      { grid: 128, pitchNm: 0.125 },
    );
    const dbl = target(2, 1);
    const imgSharp = convolveSpecimenWithPSF(dbl, sharp, 0.12);
    const imgBlurry = convolveSpecimenWithPSF(dbl, blurry, 0.12);
    // 暗缝中央（row=64, col=64）在清晰束斑下更暗（双峰调制更深）
    const valleySharp = imgSharp[64 * 128 + 64];
    const valleyBlurry = imgBlurry[64 * 128 + 64];
    const peakSharp = Math.max(...imgSharp.slice(64 * 128, 65 * 128));
    const peakBlurry = Math.max(...imgBlurry.slice(64 * 128, 65 * 128));
    expect(peakSharp - valleySharp).toBeGreaterThan(peakBlurry - valleyBlurry);

    // 在 0.5 nm/px 边缘标样上，像散在水平 vs 竖直测宽存在各向异性差异
    const edgeImg = convolveSpecimenWithPSF(
      specimen(128, 0.5, 'edge'),
      computeProbePSF(
        {
          voltageKv: 10,
          alphaMrad: 8,
          defocusNm: 350,
          csMm: 0,
          ccMm: 0,
          deltaEEv: 0,
          astigNm: 700,
          astigAngleDeg: 0,
          sourceNm: 0.4,
        },
        { grid: 128, pitchNm: 0.5 },
      ),
      0.49,
    );
    const line = profile(edgeImg, 64, 64, 0, 2)!;
    const m = measure(line, 0.5);
    expect(m).not.toBeNull();
    expect(m!.width).toBeGreaterThan(1.5);
  });

  it('离轴彗差环、场曲动态聚焦与畸变矫正解析一致性', () => {
    const rings = computeComaRings(2, 0);
    expect(rings[3].centerXNm).toBeCloseTo(4, 9);
    expect(rings[3].radiusNm).toBeCloseTo(2, 9);

    const fcOff = computeFieldCurvature({
      hfwUm: 1000,
      petzvalKappaUmPerMm2: 120,
      focusShiftUm: 0,
      sampleTiltDeg: 0,
      dynamicFocus: false,
      alphaMrad: 5,
    });
    const fcOn = computeFieldCurvature({
      hfwUm: 1000,
      petzvalKappaUmPerMm2: 120,
      focusShiftUm: 0,
      sampleTiltDeg: 30,
      dynamicFocus: true,
      alphaMrad: 5,
    });
    expect(fcOff.cornerDefocusWithoutDynUm).toBeLessThan(-20);
    expect(fcOn.cornerDefocusActualUm).toBeCloseTo(0, 9);
    expect(fcOn.zones.every((z) => Math.abs(z.residualDefocusUm) < 1e-9)).toBe(true);

    const dist = computeDistortionField({ k3Radial: 0.08, kSpiral: 0.04, hfwUm: 200, calibrated: false });
    const distCal = computeDistortionField({ k3Radial: 0.08, kSpiral: 0.04, hfwUm: 200, calibrated: true });
    expect(dist.cornerErrorPct).toBeGreaterThan(10);
    expect(distCal.cornerErrorPct).toBe(0);
  });
});
