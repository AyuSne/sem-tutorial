// 第四篇像差与束减速数值基准离线复算脚本（生成 simulation/aberration/reference.json）。
// 覆盖：第三篇真实磁场 RK4 球差/色差/四极/离轴提取、第八篇标准虚拟 SEM 全套解析算例、二维 PSF 不变量与收敛性。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calibrateNumericalLens,
  combineAstigmatism,
  computeDeceleration,
  computeProbePSF,
  computeSpotBudget,
  electronWavelengthNm,
  GUN_PRESETS,
  LENS_PRESETS,
  sampleMidplaneFieldEnhancement,
  traceGeneralRay,
  traceNumericalComaRings,
  traceNumericalDistortionGrid,
} from '../../src/physics/aberration/index.ts';

const rootDir = fileURLToPath(new URL('../../', import.meta.url));
const fieldPath = path.resolve(rootDir, 'public/data/lens-field.json');
const dataset = JSON.parse(fs.readFileSync(fieldPath, 'utf8'));

const round = (x, digits = 6) => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(digits)) : x);

// 1. 第三篇真实磁场 RK4 标定
const cal = calibrateNumericalLens(dataset, 1.8, 15, 1.0);
const midField = sampleMidplaneFieldEnhancement(dataset, 1.8, 8);

// 真实磁场四极像散 + 八极归零验算（x 方向入射与 y 方向入射焦距分离）
const quadErr = { gx: 0.012, gy: 0 };
const rxErr = traceGeneralRay(dataset, { x0: 0.4, y0: 0 }, 1.8, 15, { quadrupole: quadErr });
const ryErr = traceGeneralRay(dataset, { x0: 0, y0: 0.4 }, 1.8, 15, { quadrupole: quadErr });
const rxFix = traceGeneralRay(dataset, { x0: 0.4, y0: 0 }, 1.8, 15, { quadrupole: { gx: 0, gy: 0 } });
const ryFix = traceGeneralRay(dataset, { x0: 0, y0: 0.4 }, 1.8, 15, { quadrupole: { gx: 0, gy: 0 } });

// 真实磁场离轴彗差环与畸变网格
const comaNum = traceNumericalComaRings(dataset, 1.8, 15, 0.035, 0.55);
const distNum = traceNumericalDistortionGrid(dataset, 1.8, 15, 0.05, 3);
const cornerDist = distNum.nodes.find((n) => n.ix === 3 && n.iy === 3);

// 2. 第八篇标准虚拟 SEM 解析基准表
const vLens = LENS_PRESETS['virtual-sem'];
const schottky = GUN_PRESETS.schottky;

const tradeoffCases = [
  { name: '10kV_lowI', voltageKv: 10, currentPa: 0 },
  { name: '1kV_lowI', voltageKv: 1, currentPa: 0 },
  { name: '10kV_10pA', voltageKv: 10, currentPa: 10 },
  { name: '10kV_200pA', voltageKv: 10, currentPa: 200 },
  { name: '10kV_2nA', voltageKv: 10, currentPa: 2000 },
].map((c) => {
  const probe = computeSpotBudget({
    voltageKv: c.voltageKv,
    alphaMrad: 5,
    csMm: vLens.csMm,
    ccMm: vLens.ccMm,
    deltaEEv: schottky.deltaEEv,
    currentPa: c.currentPa,
    reducedBrightness: schottky.reducedBrightness,
    wdMm: vLens.defaultWdMm,
    constraint: 'fixed-current',
  });
  const atOpt = computeSpotBudget({
    voltageKv: c.voltageKv,
    alphaMrad: probe.alphaOptMrad,
    csMm: vLens.csMm,
    ccMm: vLens.ccMm,
    deltaEEv: schottky.deltaEEv,
    currentPa: c.currentPa,
    reducedBrightness: schottky.reducedBrightness,
    wdMm: vLens.defaultWdMm,
    constraint: 'fixed-current',
  });
  return {
    name: c.name,
    alphaOptMrad: round(atOpt.alphaOptMrad, 4),
    dMinNm: round(atOpt.dMinNm, 4),
    dgNm: round(atOpt.dgNm, 4),
    ddNm: round(atOpt.ddNm, 4),
    dcNm: round(atOpt.dcNm, 4),
    dsNm: round(atOpt.dsNm, 4),
    bottleneck: atOpt.bottleneck,
  };
});

// 3. 束流减速 WD 扫描基准（10 -> 1 kV，对比常规 1 kV）
const decelCases = [
  { name: 'conv_1kV', vColKv: 1, biasKv: 0, wdMm: 5 },
  { name: 'decel_wd10', vColKv: 10, biasKv: 9, wdMm: 10 },
  { name: 'decel_wd5', vColKv: 10, biasKv: 9, wdMm: 5 },
  { name: 'decel_wd3', vColKv: 10, biasKv: 9, wdMm: 3 },
  { name: 'decel_wd2', vColKv: 10, biasKv: 9, wdMm: 2 },
].map((c) => {
  const res = computeDeceleration({
    vColKv: c.vColKv,
    biasKv: c.biasKv,
    wdMm: c.wdMm,
    alphaColMrad: 3,
    autoOptimalAlpha: true,
    csMagMm: vLens.csMm,
    ccMagMm: vLens.ccMm,
    deltaEEv: schottky.deltaEEv,
    reducedBrightness: schottky.reducedBrightness,
    currentPa: 0,
  });
  return {
    name: c.name,
    eLandingKeV: round(res.eLandingKeV, 4),
    ccMagEffMm: round(res.ccMagEffMm, 4),
    ccGapElMm: round(res.ccGapElMm, 4),
    ccEffTotalMm: round(res.ccEffTotalMm, 4),
    alphaColMrad: round(res.alphaColMrad, 4),
    alphaLandMrad: round(res.alphaLandMrad, 4),
    dMinNm: round(res.decelBudget?.dTotalNm, 4),
  };
});

// 4. 二维 PSF 核收敛性与典型物理签名基准
const baseSpec = {
  voltageKv: 10,
  alphaMrad: 10,
  defocusNm: 0,
  csMm: 2,
  ccMm: 4,
  deltaEEv: 0.6,
  astigNm: 0,
  astigAngleDeg: 0,
  sourceNm: 0.4,
};
const psfStd = computeProbePSF(baseSpec, { grid: 128, pitchNm: 0.25, rings: 20 });
const psfFine = computeProbePSF(baseSpec, { grid: 128, pitchNm: 0.25, rings: 40 });
const psfAstigUnder = computeProbePSF(
  { ...baseSpec, defocusNm: -300, astigNm: 600, csMm: 0, ccMm: 0, sourceNm: 0.2 },
  { grid: 128, pitchNm: 0.25, rings: 20 },
);
const psfAstigOver = computeProbePSF(
  { ...baseSpec, defocusNm: 300, astigNm: 600, csMm: 0, ccMm: 0, sourceNm: 0.2 },
  { grid: 128, pitchNm: 0.25, rings: 20 },
);

const report = {
  version: 'aberration-ref-v1',
  wavelengthNm: {
    '10kV_nr': round(electronWavelengthNm(10, false), 6),
    '10kV_rel': round(electronWavelengthNm(10, true), 6),
    '1kV_nr': round(electronWavelengthNm(1, false), 6),
    '1kV_rel': round(electronWavelengthNm(1, true), 6),
  },
  numericalLens15kV18A: {
    paraxialFocusMm: round(cal.paraxialFocusMm, 4),
    outerFocusMm: round(cal.outerFocusMm, 4),
    csNumericalMm: round(cal.csNumericalMm, 3),
    ccFromVoltageMm: round(cal.ccFromVoltageMm, 4),
    ccFromCurrentMm: round(cal.ccFromCurrentMm, 4),
    currentToVoltageRatio: round(cal.currentToVoltageRatio, 4),
    dlcUnderfocusFraction: round(cal.dlcUnderfocusFraction, 4),
    dlcShrinkRatio: round(cal.dlcShrinkRatio, 4),
    midplaneBz0T: round(midField.bz0T, 6),
    midplaneBzOuterT: round(midField.samples.at(-1)?.bzNumericalT, 6),
    midplaneBzz0TPerMm2: round(midField.bzz0TPerMm2, 6),
    quadFocusSplitMm: round((ryErr.closestZ ?? 0) - (rxErr.closestZ ?? 0), 4),
    quadZeroResidualMm: round((ryFix.closestZ ?? 0) - (rxFix.closestZ ?? 0), 6),
    comaOuterShiftMm: round(Math.hypot(...comaNum.rings.at(-1).center), 5),
    cornerDistortionRadialPct: round(cornerDist?.radialErrPct, 4),
    cornerDistortionSpiralDeg: round(cornerDist?.spiralDeg, 4),
  },
  tradeoffCases,
  decelCases,
  stigmatorCheck: combineAstigmatism(500, 30, -250, -500 * Math.sin((60 * Math.PI) / 180)),
  psfConvergence: {
    rings20D50Nm: round(psfStd.d50Nm, 4),
    rings40D50Nm: round(psfFine.d50Nm, 4),
    relDiffPct: round((Math.abs(psfStd.d50Nm - psfFine.d50Nm) / psfFine.d50Nm) * 100, 4),
    enclosedMass: round(psfStd.enclosedMass, 6),
    astigUnderFwhm: [round(psfAstigUnder.fwhmXNm, 3), round(psfAstigUnder.fwhmYNm, 3)],
    astigOverFwhm: [round(psfAstigOver.fwhmXNm, 3), round(psfAstigOver.fwhmYNm, 3)],
  },
};

if (process.argv.includes('--write')) {
  const outPath = path.resolve(rootDir, 'simulation/aberration/reference.json');
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
}
console.log(JSON.stringify(report, null, 2));
