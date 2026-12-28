// 电子光学像差解析模型与总束斑 RSS 权衡求解器（与第四、八篇公式和算例口径严格统一）。
// 证据层级：解析近似；显式区分固定目标束流与固定聚光镜两套约束，以及几何全宽口径与实测 PSF 口径。

export type GunId = 'cold-feg' | 'schottky' | 'tungsten' | 'lab6';
export type LensPresetId = 'virtual-sem' | 'conventional' | 'immersion';
export type TradeoffConstraint = 'fixed-current' | 'fixed-condenser';

export interface GunSpec {
  id: GunId;
  label: string;
  deltaEEv: number;
  /** 约化亮度 Br = β / V，单位 A / (m² · sr · V)。10 kV 肖特基 = 1e8 => β = 1e12 A/(m²·sr) = 1e8 A/(cm²·sr) */
  reducedBrightness: number;
}

export const GUN_PRESETS: Record<GunId, GunSpec> = {
  'cold-feg': {
    id: 'cold-feg',
    label: '冷场发射 (Cold FEG)',
    deltaEEv: 0.3,
    reducedBrightness: 2e8,
  },
  schottky: {
    id: 'schottky',
    label: '肖特基场发射 (Schottky)',
    deltaEEv: 0.6,
    reducedBrightness: 1e8,
  },
  lab6: {
    id: 'lab6',
    label: '六硼化镧 (LaB₆)',
    deltaEEv: 1.5,
    reducedBrightness: 1e6,
  },
  tungsten: {
    id: 'tungsten',
    label: '钨灯丝热发射 (W)',
    deltaEEv: 2.5,
    reducedBrightness: 1e5,
  },
};

export interface LensPresetSpec {
  id: LensPresetId;
  label: string;
  csMm: number;
  ccMm: number;
  defaultWdMm: number;
}

export const LENS_PRESETS: Record<LensPresetId, LensPresetSpec> = {
  'virtual-sem': {
    id: 'virtual-sem',
    label: '标准虚拟物镜 (第八篇基准)',
    csMm: 2.0,
    ccMm: 4.0,
    defaultWdMm: 5.0,
  },
  conventional: {
    id: 'conventional',
    label: '常规外磁物镜',
    csMm: 10.0,
    ccMm: 10.0,
    defaultWdMm: 10.0,
  },
  immersion: {
    id: 'immersion',
    label: '浸没式高分辨物镜',
    csMm: 1.0,
    ccMm: 1.5,
    defaultWdMm: 3.0,
  },
};

export const STANDARD_APERTURES_UM = [10, 20, 30, 60, 120] as const;

const H_PLANCK = 6.62607015e-34;
const E_CHARGE = 1.602176634e-19;
const M_ELECTRON = 9.1093837015e-31;
const C_LIGHT = 299792458;

/**
 * 电子德布罗意波长（nm）。
 * 非相对论公式 λ ≈ 1.2264 / √V(V)；相对论修正计入 (1 + eV / 2mc²)。
 */
export function electronWavelengthNm(voltageKv: number, relativistic = false): number {
  const v = Math.max(1e-3, voltageKv * 1000);
  const rel = relativistic ? 1 + (E_CHARGE * v) / (2 * M_ELECTRON * C_LIGHT * C_LIGHT) : 1;
  return (H_PLANCK / Math.sqrt(2 * M_ELECTRON * E_CHARGE * v * rel)) * 1e9;
}

/** 等效相对能量波动 (ΔE/E0)_eff = √[(ΔE/E0)² + (ΔV/V)² + (2 ΔI/I)²] */
export function effectiveRelativeEnergySpread(
  voltageKv: number,
  deltaEEv: number,
  rippleV = 0,
  rippleI = 0,
): number {
  const e0 = Math.max(1, voltageKv * 1000);
  return Math.hypot(deltaEEv / e0, rippleV, 2 * rippleI);
}

/** 给定能量下电子枪亮度 β = Br · V，单位 A / (m² · sr) */
export function gunBrightness(gun: GunSpec, voltageKv: number): number {
  return gun.reducedBrightness * Math.max(1, voltageKv * 1000);
}

/**
 * 求解 d_total²(α) = (A² + CI²)/α² + K² α² + B² α⁶ 的全局最小值。
 * 对应一元二次方程 3 B² u² + K² u - (A² + CI²) = 0，u = α⁴。
 */
export function solveOptimalAlphaRad(A: number, CI: number, K: number, B: number): number {
  const leftSq = A * A + CI * CI;
  if (leftSq <= 0) return 1e-4;
  if (B <= 1e-18 && K <= 1e-18) return 0.03;
  if (B <= 1e-18) {
    return Math.pow(leftSq / (K * K), 0.25);
  }
  const disc = K * K * K * K + 12 * B * B * leftSq;
  const u = (-K * K + Math.sqrt(disc)) / (6 * B * B);
  return Math.pow(Math.max(u, 1e-24), 0.25);
}

export interface SpotBudgetInput {
  voltageKv: number; // 着陆能量 (kV)
  alphaMrad: number; // 会聚半角 α (mrad)
  csMm: number; // 等效球差系数 (mm)
  ccMm: number; // 等效色差系数 (mm)
  deltaEEv: number; // 能量展宽 (eV)
  rippleV?: number; // 高压纹波 ΔV/V
  rippleI?: number; // 励磁纹波 ΔI/I
  astigNm?: number; // 残余像散焦距差 Δf_a (nm)
  currentPa: number; // 目标或参考探针电流 (pA)
  reducedBrightness: number; // 约化亮度 Br (A/(m²·sr·V))
  wdMm: number; // 工作距离 (mm)
  constraint: TradeoffConstraint;
  /** 固定聚光镜模式下，参考光阑孔径（μm，默认 30 μm）及该孔径下的基准电流 currentPa */
  refApertureUm?: number;
  /** 景深允许模糊直径（nm，默认 50 nm，与第三篇对齐） */
  allowBlurNm?: number;
  /** 束减速等场景下，若需显式覆盖衍射/几何束斑对应电压（默认等于 voltageKv） */
  brightnessVoltageKv?: number;
}

export type BottleneckTerm = 'dg' | 'dd' | 'dc' | 'ds' | 'da';

export interface SpotBudgetResult {
  alphaMrad: number;
  apertureUm: number;
  lambdaNrNm: number;
  lambdaRelNm: number;
  dgNm: number;
  ddNm: number;
  dcNm: number;
  dsNm: number;
  daNm: number;
  dTotalNm: number;
  currentPa: number;
  dofUm: number;
  shares: Record<BottleneckTerm, number>;
  bottleneck: BottleneckTerm;
  /** 固定当前条件（电压、束流/亮度、Cs、Cc）下的理论最优 α 与最小总束斑（忽略像散） */
  alphaOptMrad: number;
  dMinNm: number;
  /** 纯衍射 vs 球差双项近似最优点（供对照为何 10 kV 短 WD 下色差已接管） */
  alphaDiffCsMrad: number;
  /** 纯衍射 vs 色差双项近似最优点 */
  alphaDiffCcMrad: number;
  relEnergySpread: number;
}

export function computeSpotBudget(input: SpotBudgetInput): SpotBudgetResult {
  const alpha = Math.max(1e-4, input.alphaMrad) * 1e-3;
  const lambdaNr = electronWavelengthNm(input.voltageKv, false);
  const lambdaRel = electronWavelengthNm(input.voltageKv, true);
  const relE = effectiveRelativeEnergySpread(
    input.voltageKv,
    input.deltaEEv,
    input.rippleV ?? 0,
    input.rippleI ?? 0,
  );

  // 系数全部换算至 nm 与 rad
  const A = 0.61 * lambdaNr; // d_d = A / α (nm)
  const K = input.ccMm * 1e6 * relE; // d_c = K · α (nm)
  const B = 0.5 * input.csMm * 1e6; // d_s = B · α³ (nm)

  const vBright = (input.brightnessVoltageKv ?? input.voltageKv) * 1000;
  const beta = input.reducedBrightness * Math.max(1, vBright); // A / (m² · sr)
  const refApUm = input.refApertureUm ?? 30;
  const refAlpha = Math.max(1e-4, (refApUm * 1e-3) / (2 * Math.max(0.5, input.wdMm)));

  let dgNm: number;
  let currentPa: number;
  let CI: number;

  if (input.constraint === 'fixed-current') {
    currentPa = Math.max(0, input.currentPa);
    // C_I = (2/π)√(I_p/β)，由 m 转 nm 乘 1e9
    CI = (2 / Math.PI) * Math.sqrt((currentPa * 1e-12) / beta) * 1e9;
    dgNm = CI / alpha;
  } else {
    // 固定聚光镜：几何缩倍束斑 dg 不变，束流按 α² 随光阑变化
    const refCI = (2 / Math.PI) * Math.sqrt((Math.max(0, input.currentPa) * 1e-12) / beta) * 1e9;
    dgNm = refCI / refAlpha;
    CI = 0;
    currentPa = Math.max(0, input.currentPa) * (alpha / refAlpha) ** 2;
  }

  const ddNm = A / alpha;
  const dcNm = K * alpha;
  const dsNm = B * alpha ** 3;
  const daNm = Math.abs(input.astigNm ?? 0) * alpha;
  const sumSq = dgNm ** 2 + ddNm ** 2 + dcNm ** 2 + dsNm ** 2 + daNm ** 2;
  const dTotalNm = Math.sqrt(sumSq);

  const safeSum = sumSq > 1e-18 ? sumSq : 1;
  const shares: Record<BottleneckTerm, number> = {
    dg: (dgNm ** 2 / safeSum) * 100,
    dd: (ddNm ** 2 / safeSum) * 100,
    dc: (dcNm ** 2 / safeSum) * 100,
    ds: (dsNm ** 2 / safeSum) * 100,
    da: (daNm ** 2 / safeSum) * 100,
  };
  const terms: BottleneckTerm[] = ['dg', 'dd', 'dc', 'ds', 'da'];
  const bottleneck = terms.reduce((best, cur) => (shares[cur] > shares[best] ? cur : best), 'dd');

  const optRad = solveOptimalAlphaRad(A, CI, K, B);
  const optDg = input.constraint === 'fixed-current' ? CI / optRad : dgNm;
  const dMinNm = Math.sqrt(
    optDg ** 2 + (A / optRad) ** 2 + (K * optRad) ** 2 + (B * optRad ** 3) ** 2,
  );

  const alphaDiffCsRad = B > 1e-18 ? Math.pow(A / (Math.sqrt(3) * B), 0.25) : optRad;
  const alphaDiffCcRad = K > 1e-18 ? Math.sqrt(A / K) : optRad;

  const apertureUm = 2 * input.wdMm * alpha * 1e3; // 2 * WD(mm) * α(rad) * 1000 = μm
  const dofUm = ((input.allowBlurNm ?? 50) * 1e-3) / alpha; // (nm -> μm) / rad

  return {
    alphaMrad: input.alphaMrad,
    apertureUm,
    lambdaNrNm: lambdaNr,
    lambdaRelNm: lambdaRel,
    dgNm,
    ddNm,
    dcNm,
    dsNm,
    daNm,
    dTotalNm,
    currentPa,
    dofUm,
    shares,
    bottleneck,
    alphaOptMrad: optRad * 1e3,
    dMinNm,
    alphaDiffCsMrad: alphaDiffCsRad * 1e3,
    alphaDiffCcMrad: alphaDiffCcRad * 1e3,
    relEnergySpread: relE,
  };
}

/** 八极消像散器正交叠加：将寄生像散 (Δf_a, φ_a) 与 Stig X/Y 补偿量合成残余像散 */
export function combineAstigmatism(
  parasiticNm: number,
  parasiticAngleDeg: number,
  stigXNm: number,
  stigYNm: number,
): {
  axNm: number;
  ayNm: number;
  residualNm: number;
  residualAngleDeg: number;
} {
  const rad2 = (2 * parasiticAngleDeg * Math.PI) / 180;
  const ax = parasiticNm * Math.cos(rad2) + stigXNm;
  const ay = parasiticNm * Math.sin(rad2) + stigYNm;
  const residualNm = Math.hypot(ax, ay);
  const residualAngleDeg = ((Math.atan2(ay, ax) * 90) / Math.PI + 180) % 180;
  return { axNm: ax, ayNm: ay, residualNm, residualAngleDeg };
}
