// 离轴三大像差（彗差、场曲与动态聚焦、枕形/桶形/螺旋畸变）解析与几何分析模型。
// 证据层级：解析模型；与 lens-trace.ts 中基于第三篇真实磁场的离轴 RK4 追迹形成对照。

export interface ComaRingSpec {
  rho: number; // 光阑归一化半径 (0..1]
  centerXNm: number;
  centerYNm: number;
  radiusNm: number;
}

/**
 * 三阶彗差同心光阑环解析拆解：
 * 半径为 ρ 的光阑圆环在像面映射为圆心偏移 2ρ²·Bc、半径为 ρ²·Bc 的圆，所有圆外切于顶角 60° 的彗星扇。
 */
export function computeComaRings(
  comaNm: number,
  angleDeg = 0,
  rhos: readonly number[] = [0.25, 0.5, 0.75, 1.0],
): ComaRingSpec[] {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return rhos.map((rho) => {
    const r2 = rho * rho;
    const dist = 2 * r2 * comaNm;
    return {
      rho,
      centerXNm: dist * c,
      centerYNm: dist * s,
      radiusNm: r2 * Math.abs(comaNm),
    };
  });
}

export interface FieldCurvatureInput {
  /** 水平视场宽度 HFW (μm，如 50..2000 μm) */
  hfwUm: number;
  /** 佩兹瓦尔曲率系数 κ (μm 焦移 / mm² 离轴半径平方) */
  petzvalKappaUmPerMm2: number;
  /** 用户主物镜手动离焦补偿 Δz_main (μm，0 对清画面正中央) */
  focusShiftUm: number;
  /** 样品台倾角 θ (deg，0..60°；绕 X 轴倾斜使上下边缘产生 y·tanθ 高度差) */
  sampleTiltDeg: number;
  /** 是否开启低电感辅助线圈动态聚焦（Dynamic Focus） */
  dynamicFocus: boolean;
  /** 像差估算用会聚半角 α (mrad) */
  alphaMrad: number;
}

export interface FieldZoneSample {
  ix: -1 | 0 | 1;
  iy: -1 | 0 | 1;
  xUm: number;
  yUm: number;
  /** 理想最佳焦面高度相对中心的变化量 (μm，向上翘起为负值) */
  bowlZUm: number;
  /** 样品表面相对中心的高程 (μm) */
  sampleZUm: number;
  /** 残余离焦量 (μm)：开启实时动态聚焦时归零 */
  residualDefocusUm: number;
  /** 等效几何模糊斑直径 Δd = 2 α |Δz| (nm) */
  blurDiameterNm: number;
  /** 辅助动态聚焦线圈实时补偿电流相对幅度（任意单位，正比于补偿焦移） */
  dynamicCoilDeltaUm: number;
}

export function computeFieldCurvature(input: FieldCurvatureInput): {
  zones: FieldZoneSample[];
  cornerDefocusWithoutDynUm: number;
  cornerDefocusActualUm: number;
  /** 沿 Y 轴中线（x=0）的 41 点纵剖面数据，供绘制佩兹瓦尔碗面与样品斜线 */
  sliceProfile: {
    yUm: number;
    bowlZUm: number;
    sampleZUm: number;
    focusPlaneZUm: number;
    dynCompUm: number;
  }[];
} {
  const halfW = input.hfwUm / 2;
  const tanTilt = Math.tan((input.sampleTiltDeg * Math.PI) / 180);
  const alpha = input.alphaMrad * 1e-3;

  const evalPoint = (xUm: number, yUm: number) => {
    const rMm2 = (xUm * xUm + yUm * yUm) * 1e-6;
    // 佩兹瓦尔碗面向上翘起（焦距变短 => z 更小，记为负值）
    const bowlZUm = -input.petzvalKappaUmPerMm2 * rMm2;
    const sampleZUm = yUm * tanTilt;
    // 未开动态聚焦时，实际聚焦位置为 bowlZ + focusShift；与样品表面高程之差即为离焦
    const rawDefocus = bowlZUm + input.focusShiftUm - sampleZUm;
    const dynCompUm = input.dynamicFocus ? -rawDefocus : 0;
    const residualDefocusUm = rawDefocus + dynCompUm;
    return { bowlZUm, sampleZUm, rawDefocus, dynCompUm, residualDefocusUm };
  };

  const zones: FieldZoneSample[] = [];
  for (const iy of [-1, 0, 1] as const) {
    for (const ix of [-1, 0, 1] as const) {
      const xUm = ix * halfW * 0.85;
      const yUm = iy * halfW * 0.85;
      const e = evalPoint(xUm, yUm);
      zones.push({
        ix,
        iy,
        xUm,
        yUm,
        bowlZUm: e.bowlZUm,
        sampleZUm: e.sampleZUm,
        residualDefocusUm: e.residualDefocusUm,
        blurDiameterNm: Math.abs(e.residualDefocusUm) * 1000 * 2 * alpha,
        dynamicCoilDeltaUm: e.dynCompUm,
      });
    }
  }

  const corner = evalPoint(halfW * 0.85, halfW * 0.85);
  const sliceProfile = [];
  for (let i = 0; i <= 40; i++) {
    const yUm = -halfW + (input.hfwUm * i) / 40;
    const e = evalPoint(0, yUm);
    sliceProfile.push({
      yUm,
      bowlZUm: e.bowlZUm,
      sampleZUm: e.sampleZUm,
      focusPlaneZUm: e.bowlZUm + input.focusShiftUm + e.dynCompUm,
      dynCompUm: e.dynCompUm,
    });
  }

  return {
    zones,
    cornerDefocusWithoutDynUm: corner.rawDefocus,
    cornerDefocusActualUm: corner.residualDefocusUm,
    sliceProfile,
  };
}

export interface DistortionInput {
  /** 三阶径向畸变系数 k3（>0 枕形 Pincushion，<0 桶形 Barrel，典型 -0.18..+0.18） */
  k3Radial: number;
  /** 三阶螺旋/S 畸变系数 k_sp（电磁透镜离轴拉莫尔转角变化导致，典型 -0.15..+0.15） */
  kSpiral: number;
  /** 标定视场宽度 HFW (μm) */
  hfwUm: number;
  /** 是否开启基于标准硅光栅的软件/波形预补偿矫正 */
  calibrated: boolean;
}

export interface DistortionPoint {
  ix: number;
  iy: number;
  /** 归一化理想坐标 [-1, 1] */
  ux: number;
  uy: number;
  /** 归一化实际成像坐标 */
  dx: number;
  dy: number;
}

export function computeDistortionField(input: DistortionInput, halfN = 4): {
  points: DistortionPoint[];
  /** 四角相对几何位移误差 (%) */
  cornerErrorPct: number;
  /** 四角绝对几何位移误差 (μm)，直接对应大视野拼图错位量 */
  cornerShiftUm: number;
  /** 边缘标尺长度相对中心的变化量 (%)（CD-SEM 关键尺寸测量偏差） */
  edgeScaleErrorPct: number;
  /** 畸变类型描述 */
  kindLabel: string;
} {
  const k3 = input.calibrated ? 0 : input.k3Radial;
  const ksp = input.calibrated ? 0 : input.kSpiral;

  const map = (ux: number, uy: number): [number, number] => {
    const r2 = ux * ux + uy * uy;
    const dx = ux + k3 * r2 * ux - ksp * r2 * uy;
    const dy = uy + k3 * r2 * uy + ksp * r2 * ux;
    return [dx, dy];
  };

  const points: DistortionPoint[] = [];
  for (let iy = -halfN; iy <= halfN; iy++) {
    for (let ix = -halfN; ix <= halfN; ix++) {
      const ux = ix / halfN;
      const uy = iy / halfN;
      const [dx, dy] = map(ux, uy);
      points.push({ ix, iy, ux, uy, dx, dy });
    }
  }

  const [cx, cy] = map(1, 1);
  const cornerDistNorm = Math.hypot(cx - 1, cy - 1);
  const cornerErrorPct = (cornerDistNorm / Math.SQRT2) * 100;
  const cornerShiftUm = (cornerDistNorm * input.hfwUm) / 2;

  // 评估顶部边缘中段局部标尺拉伸
  const [e1x, e1y] = map(0.75, 1);
  const [e2x, e2y] = map(1, 1);
  const segActual = Math.hypot(e2x - e1x, e2y - e1y);
  const edgeScaleErrorPct = ((segActual - 0.25) / 0.25) * 100;

  let kindLabel = '已标定矫正（无畸变）';
  if (!input.calibrated) {
    const parts: string[] = [];
    if (k3 > 0.005) parts.push('枕形畸变');
    else if (k3 < -0.005) parts.push('桶形畸变');
    if (Math.abs(ksp) > 0.005) parts.push('螺旋 S 畸变');
    kindLabel = parts.length ? parts.join(' + ') : '近理想线性扫描';
  }

  return { points, cornerErrorPct, cornerShiftUm, edgeScaleErrorPct, kindLabel };
}
