// 物镜光阑五档微孔光学标度与双级直流对中（Shift / Tilt）解耦几何。
// 估算口径：等效光阑至样品距离 L = 10 mm，允许模糊直径 d_allow = 50 nm。

export interface ApertureHoleSpec {
  um: number;
  x: number;
  r: number;
}

export const APERTURE_HOLES: readonly ApertureHoleSpec[] = [
  { um: 10, x: -3.5, r: 0.14 },
  { um: 20, x: -1.75, r: 0.22 },
  { um: 30, x: 0, r: 0.3 },
  { um: 60, x: 1.75, r: 0.48 },
  { um: 120, x: 3.5, r: 0.7 },
] as const;

export const APERTURE_AXIAL_Y = {
  yUp: 5.9,
  yLow: 2.1,
  yAp: -1.6,
  yObj: -6.6,
  ySample: -9.6,
} as const;

export interface ApertureInput {
  mode: number;
  holeIdx: number;
  shift: number; // μm (-35..35)
  tilt: number; // mrad (-15..15)
}

export interface ApertureMetrics {
  hole: ApertureHoleSpec;
  alpha_mrad: number;
  relCurrent: number;
  relCs: number;
  relDiff: number;
  xAtHole: number;
  xUp: number;
  xLow: number;
  xObj: number;
  tiltSlope: number;
  residualUm: number;
  aligned: boolean;
  centerPassed: boolean;
  dof_um: number;
}

export function computeApertureOptics(input: ApertureInput): ApertureMetrics {
  const hole = APERTURE_HOLES[Math.max(0, Math.min(APERTURE_HOLES.length - 1, input.holeIdx))];
  const L_mm = 10;
  const alpha_mrad = hole.um / (2 * L_mm);
  const relCurrent = Math.pow(hole.um / 30, 2);
  const relCs = Math.pow(alpha_mrad / 1.5, 3);
  const relDiff = 1.5 / alpha_mrad;

  const shift3d = input.mode === 1 ? (input.shift / 35) * 1.45 : 0;
  const tiltSlope = input.mode === 1 ? (input.tilt / 15) * 0.14 : 0;
  const beamInX = input.mode === 1 ? -0.95 : 0;
  const xAtHole = beamInX + shift3d;
  const xLow = xAtHole - tiltSlope * (APERTURE_AXIAL_Y.yLow - APERTURE_AXIAL_Y.yAp);
  const xUp = beamInX;
  const xObj = xAtHole + tiltSlope * (APERTURE_AXIAL_Y.yAp - APERTURE_AXIAL_Y.yObj);

  const centerPassed = Math.abs(xAtHole) <= hole.r * 0.98;
  const residualUm = Math.round((xAtHole / 1.45) * 35);
  const aligned = Math.abs(residualUm) <= 2 && Math.abs(input.tilt) <= 1;

  return {
    hole,
    alpha_mrad,
    relCurrent,
    relCs,
    relDiff,
    xAtHole,
    xUp,
    xLow,
    xObj,
    tiltSlope,
    residualUm,
    aligned,
    centerPassed,
    dof_um: 50 / alpha_mrad,
  };
}
