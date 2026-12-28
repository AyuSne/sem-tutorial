// 低电压与束流减速（Beam Deceleration / Retarding Field）运动学、像差改写与信号分流模型。
// 证据层级：主间隙轨迹与静电色差采用匀强减速场解析运动学（与第八篇模块五公式完全一致）；
// 极靴孔口弯曲等势面仅作结构与场形示意；样品内作用区另由第五篇蒙特卡洛输运内核计算。
import { transportDomain } from '../electron-transport/model.ts';
import {
  computeSpotBudget,
  electronWavelengthNm,
  solveOptimalAlphaRad,
  type SpotBudgetResult,
} from './optical-model.ts';

export interface DecelerationInput {
  /** 镜筒加速电压 V_col (kV，典型 1..20) */
  vColKv: number;
  /** 样品台负偏压幅值 |V_bias| (kV，>= 0) */
  biasKv: number;
  /** 工作距离 WD (mm，典型 2..10) */
  wdMm: number;
  /** 镜筒物镜光阑半角 α_col (mrad) */
  alphaColMrad: number;
  /** 自动把 α_col 设为当前着陆端总束斑最优值 */
  autoOptimalAlpha?: boolean;
  /** 磁物镜固有球差/色差系数 (mm，第八篇基准 Cs=2, Cc=4) */
  csMagMm: number;
  ccMagMm: number;
  /** 电子枪能量展宽 ΔE (eV) */
  deltaEEv: number;
  /** 约化亮度 Br (A/(m²·sr·V)) */
  reducedBrightness: number;
  /** 探针电流 I_p (pA) */
  currentPa: number;
  /** 工程红线 2：样品台倾角 θ (deg，0..45°) */
  tiltDeg?: number;
  /** 工程红线 3：绝缘表面额外负向荷电漂移 ΔV_charge (kV，>= 0；压低真实着陆能量，超限触发镜面反射) */
  chargeShiftKv?: number;
  /** 镜筒内能量过滤栅网负阈值电压 |V_filter| (kV，相对地；低于该能量的倒飞电子被拦下) */
  filterThresholdKv?: number;
}

export interface GapTrajectoryPoint {
  rMm: number;
  zMm: number; // z=0 在极靴底面，z=WD 在样品表面
  energyKeV: number;
}

export interface DecelerationResult {
  wdMm: number;
  vColKv: number;
  biasKv: number;
  chargeShiftKv: number;
  /** 样品表面有效负电位幅值 |V_bias| + ΔV_charge (kV) */
  effectiveSurfaceBiasKv: number;
  state: GapState;
  fieldTilt: boolean;
  transportReady: boolean;
  signalReady: boolean;
  eLandingKeV: number;
  mirrorMode: boolean;
  /** 反射镜模式下电子竖直速度归零的转折高度（距样品表面高度 mm） */
  mirrorTurnHeightMm: number | null;
  /** 减速比 R = E_col / E_land（反射镜模式为 null） */
  ratioR: number | null;
  /** 镜筒角 α_col 与着陆角 α_land = √R · α_col (mrad) */
  alphaColMrad: number;
  alphaLandMrad: number | null;
  /** 波长与衍射严格抵消核验 */
  lambdaColNm: number;
  lambdaLandNm: number | null;
  ddFromColumnNm: number;
  ddFromLandingNm: number | null;
  /** 磁物镜折算项、间隙自身静电项及总等效色差/球差系数 (mm) */
  ccMagEffMm: number | null;
  ccGapElMm: number | null;
  ccEffTotalMm: number | null;
  csEffMm: number | null;
  /** 束减速模式下的着陆束斑账单 */
  decelBudget: SpotBudgetResult | null;
  /** 同着陆能量、无束减速（常规低压）的对照账单（采用其各自最优或给定 α） */
  conventionalLowKvBudget: SpotBudgetResult | null;
  /** 同镜筒高压（无减速）参考账单 */
  conventionalHighKvBudget: SpotBudgetResult;
  /** 拉格朗日—亥姆霍兹不变量 d·α·√V 核验值（nm·mrad·√kV） */
  lagrangeCol: number;
  lagrangeLand: number | null;
  /** 间隙平均电场强度 |V_surf| / WD (kV/mm) 与红线标记 */
  gapFieldKvPerMm: number;
  arcRiskLevel: 'safe' | 'caution' | 'redline';
  /** 样品倾斜导致的侧向偏折估算 (μm，匀倾斜场一阶近似) */
  tiltLateralShiftUm: number;
  /** 倒飞信号电子进极靴孔时的能量窗口 (keV) 与过滤栅网通过状态 */
  signalReturn: {
    seEnergyMinKeV: number;
    seEnergyMaxKeV: number;
    bseEnergyMinKeV: number;
    bseEnergyMaxKeV: number;
    energyGapEv: number;
    filterThresholdKv: number;
    sePassedFraction: number;
    bsePassedFraction: number;
  };
  /** 减速间隙内的入射抛物线轨迹（归一化 3 条不同半径射线 + 倾斜中心线） */
  gapTrajectories: {
    rays: GapTrajectoryPoint[][];
  };
}

export type GapState = 'landed' | 'critical' | 'reflected';

function gapOutcome(column: number, bias: number, distance: number) {
  const tolerance = 8 * Number.EPSILON * Math.max(column, bias);
  const raw = column - bias;
  const decimal = Math.round(raw * 1e9) / 1e9;
  const residual = Math.abs(raw - decimal) <= tolerance ? decimal : raw;
  const state: GapState = Math.abs(residual) <= tolerance ? 'critical'
    : residual < 0 ? 'reflected' : 'landed';
  return {
    state,
    energy: state === 'landed' ? residual : 0,
    depth: state === 'reflected' ? distance * column / bias : distance,
  };
}

export function traceRetardingGapRay(
  rStartMm: number,
  slopeStart: number,
  vColKv: number,
  surfaceBiasKv: number,
  wdMm: number,
  tiltDeg = 0,
  steps = 40,
): GapTrajectoryPoint[] {
  const pts: GapTrajectoryPoint[] = [];
  const vCol = vColKv;
  const vSurf = Math.max(0, surfaceBiasKv);
  const sinTilt = Math.sin((tiltDeg * Math.PI) / 180);

  // 无量纲时间化：设初始速度大小 v0 = 1（对应动能 vCol），减速场使动能随 z 线性降低：E(z) = vCol - vSurf * (z / wd)
  // 匀减速运动学：v_z(τ) = 1 - a τ，z(τ) = τ - 0.5 a τ²，其中 a = vSurf / (2 * vCol * wd)
  const a = vSurf / (2 * vCol * wdMm);
  // 样品倾斜时匀场法向倾斜，引入近似横向加速度 a_r ≈ a * sin(θ)
  const aLat = a * sinTilt;
  const outcome = gapOutcome(vCol, vSurf, wdMm);
  const eLand = outcome.energy;

  if (outcome.state !== 'reflected') {
    // 正常着陆：总无量纲飞行时间 τ_end = 2 * wd / (1 + √(eLand / vCol))
    const tauEnd = (2 * wdMm) / (1 + Math.sqrt(eLand / vCol));
    for (let i = 0; i <= steps; i++) {
      const tau = (tauEnd * i) / steps;
      const z = i === steps ? wdMm : Math.min(wdMm, tau - 0.5 * a * tau * tau);
      const r = rStartMm - slopeStart * tau + 0.5 * aLat * tau * tau;
      const energy = i === steps ? eLand : Math.max(0, vCol - vSurf * (z / wdMm));
      pts.push({ rMm: r, zMm: z, energyKeV: energy });
    }
  } else {
    // 电子反射镜模式：在 τ_turn = 1 / a 处 v_z = 0（z_turn = wd * vCol / vSurf <= wd），随后沿抛物线弹回极靴
    const tauTurn = 1 / a;
    const tauTotal = 2 * tauTurn;
    for (let i = 0; i <= steps; i++) {
      const tau = (tauTotal * i) / steps;
      const z = i === steps ? 0 : Math.max(0, tau - 0.5 * a * tau * tau);
      const r = rStartMm - slopeStart * tau + 0.5 * aLat * tau * tau;
      const energy = Math.max(0, vCol - vSurf * (z / wdMm));
      pts.push({ rMm: r, zMm: z, energyKeV: energy });
    }
  }
  return pts;
}

export function computeDeceleration(input: DecelerationInput): DecelerationResult {
  const vColKv = Math.max(0.5, input.vColKv);
  const biasKv = Math.max(0, input.biasKv);
  const chargeShiftKv = Math.max(0, input.chargeShiftKv ?? 0);
  const wdMm = Math.max(1, input.wdMm);
  const tiltDeg = input.tiltDeg ?? 0;

  const effectiveSurfaceBiasKv = biasKv + chargeShiftKv;
  const { state, energy: eLandingKeV, depth } = gapOutcome(vColKv, effectiveSurfaceBiasKv, wdMm);
  const mirrorMode = state === 'reflected';
  const mirrorTurnHeightMm = mirrorMode ? wdMm - depth : null;
  const fieldTilt = tiltDeg !== 0 && effectiveSurfaceBiasKv > 0;
  const transportReady = !fieldTilt && transportDomain(eLandingKeV);
  const signalReady = transportReady;

  const gapFieldKvPerMm = effectiveSurfaceBiasKv / wdMm;
  const arcRiskLevel: 'safe' | 'caution' | 'redline' =
    gapFieldKvPerMm >= 4.5 ? 'redline' : gapFieldKvPerMm >= 2.5 ? 'caution' : 'safe';

  const lambdaColNm = electronWavelengthNm(vColKv, false);
  const conventionalHighKvBudget = computeSpotBudget({
    voltageKv: vColKv,
    alphaMrad: input.alphaColMrad,
    csMm: input.csMagMm,
    ccMm: input.ccMagMm,
    deltaEEv: input.deltaEEv,
    currentPa: input.currentPa,
    reducedBrightness: input.reducedBrightness,
    wdMm,
    constraint: 'fixed-current',
  });

  // 倒飞电子能量与过滤栅网分流
  const eLandPos = Math.max(0, eLandingKeV);
  const seEnergyMinKeV = effectiveSurfaceBiasKv + 0.002;
  const seEnergyMaxKeV = effectiveSurfaceBiasKv + 0.005;
  const bseEnergyMinKeV = effectiveSurfaceBiasKv + 0.5 * eLandPos;
  const bseEnergyMaxKeV = effectiveSurfaceBiasKv + 1.0 * eLandPos;
  const energyGapEv = Math.max(0, (bseEnergyMinKeV - seEnergyMaxKeV) * 1000);
  const filterThresholdKv = input.filterThresholdKv ?? effectiveSurfaceBiasKv + 0.15;

  const passFrac = (lo: number, hi: number, thr: number) => {
    if (hi <= lo) return thr <= lo ? 1 : 0;
    if (thr <= lo) return 1;
    if (thr >= hi) return 0;
    return (hi - thr) / (hi - lo);
  };

  const signalReturn = {
    seEnergyMinKeV,
    seEnergyMaxKeV,
    bseEnergyMinKeV,
    bseEnergyMaxKeV,
    energyGapEv,
    filterThresholdKv,
    sePassedFraction: !signalReady ? 0 : passFrac(seEnergyMinKeV, seEnergyMaxKeV, filterThresholdKv),
    bsePassedFraction: !signalReady ? 0 : passFrac(bseEnergyMinKeV, bseEnergyMaxKeV, filterThresholdKv),
  };

  if (state !== 'landed') {
    const slopeVis = 0.9 / (2 * depth);
    const rays = [-1, -0.5, 0, 0.5, 1].map((frac) =>
      traceRetardingGapRay(frac * 0.9, frac * slopeVis, vColKv, effectiveSurfaceBiasKv, wdMm, 0, 48),
    );
    return {
      vColKv,
      biasKv,
      chargeShiftKv,
      effectiveSurfaceBiasKv,
      eLandingKeV,
      wdMm,
      state,
      fieldTilt,
      transportReady,
      signalReady,
      mirrorMode,
      mirrorTurnHeightMm,
      ratioR: null,
      alphaColMrad: input.alphaColMrad,
      alphaLandMrad: null,
      lambdaColNm,
      lambdaLandNm: null,
      ddFromColumnNm: (0.61 * lambdaColNm) / (Math.max(0.1, input.alphaColMrad) * 1e-3),
      ddFromLandingNm: null,
      ccMagEffMm: null,
      ccGapElMm: null,
      ccEffTotalMm: null,
      csEffMm: null,
      decelBudget: null,
      conventionalLowKvBudget: null,
      conventionalHighKvBudget,
      lagrangeCol: conventionalHighKvBudget.dgNm * input.alphaColMrad * Math.sqrt(vColKv),
      lagrangeLand: null,
      gapFieldKvPerMm,
      arcRiskLevel,
      tiltLateralShiftUm: 0,
      signalReturn,
      gapTrajectories: { rays },
    };
  }

  const ratioR = vColKv / eLandingKeV;
  const sqrtR = Math.sqrt(ratioR);
  const ccMagEffMm = input.ccMagMm / (ratioR * sqrtR);
  const ccGapElMm = biasKv > 0 || chargeShiftKv > 0 ? (2 * wdMm) / (ratioR + sqrtR) : 0;
  const ccEffTotalMm = ccMagEffMm + ccGapElMm;
  const csEffMm = input.csMagMm / (ratioR * sqrtR);
  const lambdaLandNm = electronWavelengthNm(eLandingKeV, false);

  // 若启用自动最优张角，按着陆端有效像差系数求解最优 α_land，再折回 α_col = α_land / √R
  let alphaColMrad = input.alphaColMrad;
  if (input.autoOptimalAlpha) {
    const A = 0.61 * lambdaLandNm;
    const relE = input.deltaEEv / (eLandingKeV * 1000);
    const K = ccEffTotalMm * 1e6 * relE;
    const B = 0.5 * csEffMm * 1e6;
    const betaLand = input.reducedBrightness * (eLandingKeV * 1000);
    const CI = (2 / Math.PI) * Math.sqrt((Math.max(0, input.currentPa) * 1e-12) / betaLand) * 1e9;
    const optLandRad = solveOptimalAlphaRad(A, CI, K, B);
    alphaColMrad = (optLandRad * 1e3) / sqrtR;
  }

  const alphaLandMrad = alphaColMrad * sqrtR;
  const decelBudget = computeSpotBudget({
    voltageKv: eLandingKeV,
    alphaMrad: alphaLandMrad,
    csMm: csEffMm,
    ccMm: ccEffTotalMm,
    deltaEEv: input.deltaEEv,
    currentPa: input.currentPa,
    reducedBrightness: input.reducedBrightness,
    wdMm,
    constraint: 'fixed-current',
  });

  // 同着陆能量、无束减速对照（自动取其自身最优张角或与当前比较）
  const convProbe = computeSpotBudget({
    voltageKv: eLandingKeV,
    alphaMrad: input.autoOptimalAlpha ? 3.14 : alphaColMrad,
    csMm: input.csMagMm,
    ccMm: input.ccMagMm,
    deltaEEv: input.deltaEEv,
    currentPa: input.currentPa,
    reducedBrightness: input.reducedBrightness,
    wdMm,
    constraint: 'fixed-current',
  });
  const conventionalLowKvBudget = input.autoOptimalAlpha
    ? computeSpotBudget({
        voltageKv: eLandingKeV,
        alphaMrad: convProbe.alphaOptMrad,
        csMm: input.csMagMm,
        ccMm: input.ccMagMm,
        deltaEEv: input.deltaEEv,
        currentPa: input.currentPa,
        reducedBrightness: input.reducedBrightness,
        wdMm,
        constraint: 'fixed-current',
      })
    : convProbe;

  const ddFromColumnNm = (0.61 * lambdaColNm) / (alphaColMrad * 1e-3);
  const ddFromLandingNm = (0.61 * lambdaLandNm) / (alphaLandMrad * 1e-3);

  // 拉格朗日—亥姆霍兹不变量 d·α·√V 核验（以几何束斑 dg 为例）
  const betaCol = input.reducedBrightness * (vColKv * 1000);
  const dgColNm =
    ((2 / Math.PI) * Math.sqrt((Math.max(0, input.currentPa) * 1e-12) / betaCol) * 1e9) /
    (alphaColMrad * 1e-3);
  const lagrangeCol = dgColNm * alphaColMrad * Math.sqrt(vColKv);
  const lagrangeLand = decelBudget.dgNm * alphaLandMrad * Math.sqrt(eLandingKeV);

  // 倾斜样品导致减速场侧偏的近似位移 Δx = 0.5 a_lat τ² (转为 μm)
  const sinTilt = Math.sin((tiltDeg * Math.PI) / 180);
  const aGap = effectiveSurfaceBiasKv / (2 * vColKv * wdMm);
  const tauEnd = (2 * wdMm) / (1 + 1 / sqrtR);
  const tiltLateralShiftUm = Math.abs(0.5 * aGap * sinTilt * tauEnd * tauEnd) * 1000;

  // 构造聚焦于样品表面 z = WD 的对称束锥抛物线（使无倾角时零像差恰好汇聚于样品中心 r=0）
  const visHalfR = Math.min(0.78, alphaColMrad * 0.001 * tauEnd * 24);
  const slopeToHitCenter = visHalfR / tauEnd;
  const rays = [-1, -0.5, 0, 0.5, 1].map((frac) =>
    traceRetardingGapRay(
      frac * visHalfR,
      frac * slopeToHitCenter,
      vColKv,
      effectiveSurfaceBiasKv,
      wdMm,
      tiltDeg,
      44,
    ),
  );

  return {
    vColKv,
    biasKv,
    chargeShiftKv,
    effectiveSurfaceBiasKv,
    eLandingKeV,
    wdMm,
    state,
    fieldTilt,
    transportReady,
    signalReady,
    mirrorMode,
    mirrorTurnHeightMm: null,
    ratioR,
    alphaColMrad,
    alphaLandMrad,
    lambdaColNm,
    lambdaLandNm,
    ddFromColumnNm,
    ddFromLandingNm,
    ccMagEffMm,
    ccGapElMm,
    ccEffTotalMm,
    csEffMm,
    decelBudget,
    conventionalLowKvBudget,
    conventionalHighKvBudget,
    lagrangeCol,
    lagrangeLand,
    gapFieldKvPerMm,
    arcRiskLevel,
    tiltLateralShiftUm,
    signalReturn,
    gapTrajectories: { rays },
  };
}

export interface AxialEnergyStage {
  s: number; // 0 针尖 -> 0.18 引出极 -> 0.30 枪出口 -> 0.78 物镜出口 -> 1.0 样品表面
  label: string;
  conventionalLowKeV: number;
  gunDecelKeV: number;
  stageDecelKeV: number;
  conventionalHighKeV: number;
}

/**
 * 沿镜筒四段（电子枪引出 → 镜筒聚光/物镜巡航 → 极靴减速间隙 → 样品着陆）对比四种方案的电子能量演化。
 * 直观破除“枪内减速已经解决镜筒色差”的常见混淆。
 */
export function stageProfile(result: DecelerationResult) {
  const stages = buildAxialEnergyProfile(result.vColKv, result.eLandingKeV);
  const end = stages[stages.length - 1];
  if (result.mirrorTurnHeightMm !== null) {
    end.s = 1 - 0.18 * result.mirrorTurnHeightMm / result.wdMm;
    end.label = '折返';
  }
  return stages;
}

export function buildAxialEnergyProfile(vColKv: number, eLandingKeV: number): AxialEnergyStage[] {
  const eLand = Math.max(0, eLandingKeV);
  const gunExtract = Math.max(4, Math.min(5, vColKv));
  return [
    { s: 0.0, label: '发射体', conventionalLowKeV: 0, gunDecelKeV: 0, stageDecelKeV: 0, conventionalHighKeV: 0 },
    {
      s: 0.16,
      label: '引出阳极',
      conventionalLowKeV: eLand,
      gunDecelKeV: gunExtract,
      stageDecelKeV: vColKv,
      conventionalHighKeV: vColKv,
    },
    {
      s: 0.28,
      label: '离开电子枪',
      conventionalLowKeV: eLand,
      gunDecelKeV: eLand,
      stageDecelKeV: vColKv,
      conventionalHighKeV: vColKv,
    },
    {
      s: 0.56,
      label: '聚光镜与光阑',
      conventionalLowKeV: eLand,
      gunDecelKeV: eLand,
      stageDecelKeV: vColKv,
      conventionalHighKeV: vColKv,
    },
    {
      s: 0.82,
      label: '穿过物镜极靴',
      conventionalLowKeV: eLand,
      gunDecelKeV: eLand,
      stageDecelKeV: vColKv,
      conventionalHighKeV: vColKv,
    },
    {
      s: 1.0,
      label: '落到样品表面',
      conventionalLowKeV: eLand,
      gunDecelKeV: eLand,
      stageDecelKeV: eLand,
      conventionalHighKeV: vColKv,
    },
  ];
}
