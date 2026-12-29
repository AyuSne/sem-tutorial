// 统一二维电子束点扩散函数（PSF）数值引擎：
// 证据层级：半解析数值模型——分层圆瞳三阶像差追迹 + 9 点 Gauss-Hermite 色差积分 + 二维 FFT 卷积精确艾里衍射核与高斯几何源核。
// 全参数域（含大球差、大离焦与低电压色差）无相位混叠、严格非负且能量守恒；输出内核可直接送入第六篇 spread() 成像链。
import { fft, plane, type ImagePlane } from '../imaging/fourier.ts';
import { fwhm as FWHM_FACTOR } from '../imaging/optics.ts';
import { spread } from '../imaging/response.ts';
import { effectiveRelativeEnergySpread, electronWavelengthNm } from './optical-model.ts';

export interface ProbeOpticalSpec {
  /** Opt in to equal weight per equal-area annulus. Existing presets retain their radial weighting. */
  uniformPupil?: boolean;
  /** 着陆能量 (kV / keV) */
  voltageKv: number;
  /** 着陆会聚半角 α (mrad) */
  alphaMrad: number;
  /** 离焦量 Δf (nm)，负值为欠焦（球差最小弥散圆位于 -0.75 * Cs * α²） */
  defocusNm: number;
  /** 等效球差系数 Cs (mm) */
  csMm: number;
  /** 等效色差系数 Cc (mm) */
  ccMm: number;
  /** 电子源能量展宽 ΔE (eV, FWHM) */
  deltaEEv: number;
  /** 高压纹波 ΔV/V */
  rippleV?: number;
  /** 励磁电流纹波 ΔI/I */
  rippleI?: number;
  /** 残余像散焦距差 Δf_a (nm) */
  astigNm: number;
  /** 残余像散主轴方位角 φ_a (deg) */
  astigAngleDeg: number;
  /** 彗差尺度参数 Bc (nm)，对应最外光阑环半径（尾巴总长 3·Bc） */
  comaNm?: number;
  /** 彗差拖尾方向 φ_c (deg) */
  comaAngleDeg?: number;
  /** 几何缩倍源尺寸 d_g (nm, FWHM) */
  sourceNm: number;
  /** 各项像差独立旁路开关（默认全部开启） */
  includeDiffraction?: boolean;
  includeSpherical?: boolean;
  includeChromatic?: boolean;
  includeAstigmatism?: boolean;
  includeComa?: boolean;
}

export interface ProbePSFResult {
  n: number;
  pitchNm: number;
  /** 居中于 (n/2, n/2) 的二维归一化束斑强度分布 */
  psf: ImagePlane;
  /** 原点在 (0, 0) 环绕排布的 2n × 2n 线性卷积核，可直接传入第六篇 spread() */
  fftKernel: ImagePlane;
  /** 落在 n × n 窗内的总通量占比（0..1） */
  enclosedMass: number;
  /** 水平（x）与竖直（y）过中心强度剖面（长度 n，按自身二维峰值归一） */
  profileX: Float64Array;
  profileY: Float64Array;
  /** 沿像散长短主轴的实测半高宽 (nm) */
  fwhmXNm: number;
  fwhmYNm: number;
  /** 50% 与 80% 围包能量直径 (nm) */
  d50Nm: number;
  d80Nm: number;
  /** 均方根直径 2√<r²> (nm) */
  rmsDiameterNm: number;
  /** 质心偏移 (nm)，纯中心对称像差恒为 0，彗差非零 */
  centroidNm: [number, number];
  /** 二维峰值密度 (1/px²) */
  peak: number;
}

// 9 点 Gauss-Hermite 求积节点与权重（对应 ∫ exp(-t²) f(t) dt / √π）
const GH9_NODES = [
  -3.190993201781528, -2.266580584531843, -1.468553289216668, -0.7235510187528376, 0,
  0.7235510187528376, 1.468553289216668, 2.266580584531843, 3.190993201781528,
];
const GH9_WEIGHTS = [
  2.23458440083e-5, 0.00278914132127, 0.0499164067653, 0.244097502895, 0.406349206349,
  0.244097502895, 0.0499164067653, 0.00278914132127, 2.23458440083e-5,
];

/** 高精度一阶第一类贝塞尔函数 J1(x)（Abramowitz & Stegun 9.4.4/9.4.6，误差 < 4e-8） */
export function besselJ1(xRaw: number): number {
  const ax = Math.abs(xRaw);
  const sign = xRaw < 0 ? -1 : 1;
  if (ax < 1e-8) return 0.5 * xRaw;
  if (ax < 8.0) {
    const y = ax * ax;
    const ans1 =
      ax *
      (72362614232.0 +
        y *
          (-7895059235.0 +
            y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))));
    const ans2 =
      144725228442.0 +
      y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y))));
    return sign * (ans1 / ans2);
  }
  const z = 8.0 / ax;
  const y = z * z;
  const xx = ax - 2.356194491;
  const ans1 =
    1.0 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * -0.240337019e-6)));
  const ans2 =
    0.04687499995 +
    y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6)));
  return sign * Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * ans1 - z * Math.sin(xx) * ans2);
}

/** 精确圆孔衍射艾里斑归一化强度 [2 J1(u) / u]²，u = (2π / λ) α r */
export function airyIntensity(rNm: number, lambdaNm: number, alphaRad: number): number {
  const u = ((2 * Math.PI) / lambdaNm) * alphaRad * Math.abs(rNm);
  if (u < 1e-6) return 1 - (u * u) / 4;
  const val = (2 * besselJ1(u)) / u;
  return val * val;
}

// 缓存等面积分层圆瞳采样点，零随机噪声
const pupilCache = new Map<number, { rx: Float64Array; ry: Float64Array; rho2: Float64Array }>();

function getPupilSamples(rings = 24, uniform = false) {
  const key = uniform ? -rings : rings;
  const hit = pupilCache.get(key);
  if (hit) return hit;
  const xs: number[] = [];
  const ys: number[] = [];
  const r2s: number[] = [];
  for (let m = 0; m < rings; m++) {
    // rho² is uniform. Equal counts give equal area weights. The original
    // 2m+1 counts overweight the rim and are kept for saved experiments.
    const count = uniform ? 4 * rings : 4 * (2 * m + 1);
    const rho = Math.sqrt((m + 0.5) / rings);
    const phiOffset = (m * 0.61803398875 * 2 * Math.PI) / count;
    for (let k = 0; k < count; k++) {
      const phi = (2 * Math.PI * k) / count + phiOffset;
      xs.push(rho * Math.cos(phi));
      ys.push(rho * Math.sin(phi));
      r2s.push(rho * rho);
    }
  }
  const built = {
    rx: Float64Array.from(xs),
    ry: Float64Array.from(ys),
    rho2: Float64Array.from(r2s),
  };
  pupilCache.set(key, built);
  return built;
}

function measureProfileFwhm(profile: Float64Array, pitchNm: number): number {
  let maxVal = 0;
  let peakIdx = 0;
  for (let i = 0; i < profile.length; i++) {
    if (profile[i] > maxVal) {
      maxVal = profile[i];
      peakIdx = i;
    }
  }
  if (maxVal <= 0) return 0;
  const half = maxVal * 0.5;
  let left = peakIdx;
  while (left > 0 && profile[left] >= half) left--;
  const leftFrac =
    profile[left] < half && profile[left + 1] > profile[left]
      ? left + (half - profile[left]) / (profile[left + 1] - profile[left])
      : left;
  let right = peakIdx;
  while (right < profile.length - 1 && profile[right] >= half) right++;
  const rightFrac =
    profile[right] < half && profile[right - 1] > profile[right]
      ? right - (half - profile[right]) / (profile[right - 1] - profile[right])
      : right;
  return Math.max(0, (rightFrac - leftFrac) * pitchNm);
}

/**
 * 计算完整二维电子束点扩散函数 PSF（支持任意组合球差、色差、像散、彗差、衍射与几何源）。
 */
export function computeProbePSF(
  spec: ProbeOpticalSpec,
  options: { grid?: number; pitchNm?: number; rings?: number } = {},
): ProbePSFResult {
  const n = options.grid ?? 128;
  const pitch = options.pitchNm ?? 0.5;
  const rings = options.rings ?? 20; // 20 环 = 1600 条等权分层射线
  const m = 2 * n;

  const alpha = Math.max(1e-4, spec.alphaMrad) * 1e-3;
  const lambdaNm = electronWavelengthNm(spec.voltageKv, true);
  const useDiff = spec.includeDiffraction !== false;
  const useCs = spec.includeSpherical !== false && spec.csMm > 0;
  const useCc = spec.includeChromatic !== false && spec.ccMm > 0;
  const useAstig = spec.includeAstigmatism !== false && Math.abs(spec.astigNm) > 0;
  const useComa = spec.includeComa !== false && Math.abs(spec.comaNm ?? 0) > 0;

  const csNm = useCs ? spec.csMm * 1e6 : 0;
  const ccNm = useCc ? spec.ccMm * 1e6 : 0;
  const relE = useCc
    ? effectiveRelativeEnergySpread(spec.voltageKv, spec.deltaEEv, spec.rippleV ?? 0, spec.rippleI ?? 0)
    : 0;
  // 按能量高斯分布 FWHM = relE 折算标准差，使焦距展宽高斯分布半高宽等于 Cc·relE
  const sigmaDfChrom = (ccNm * relE) / FWHM_FACTOR;
  const hasChrom = sigmaDfChrom > 1e-4;

  const astigHalf = useAstig ? 0.5 * spec.astigNm : 0;
  const rad2a = (2 * spec.astigAngleDeg * Math.PI) / 180;
  const c2a = Math.cos(rad2a);
  const s2a = Math.sin(rad2a);

  const coma = useComa ? (spec.comaNm ?? 0) : 0;
  const radC = ((spec.comaAngleDeg ?? 0) * Math.PI) / 180;
  const cosC = Math.cos(radC);
  const sinC = Math.sin(radC);

  // 1. 在 2n × 2n 环绕网格上累积几何像差 + 色差积分点扩散函数（零边界截断）
  const geo = plane(m);
  const { rx, ry, rho2 } = getPupilSamples(rings, spec.uniformPupil);
  const rayCount = rx.length;
  const eNodes = hasChrom ? GH9_NODES : [0];
  const eWeights = hasChrom ? GH9_WEIGHTS : [1];
  const csAlpha3 = csNm * alpha ** 3;
  let totalWeight = 0;

  for (let eIdx = 0; eIdx < eNodes.length; eIdx++) {
    const dfEff = spec.defocusNm + Math.SQRT2 * sigmaDfChrom * eNodes[eIdx];
    const wRay = eWeights[eIdx] / rayCount;
    for (let i = 0; i < rayCount; i++) {
      const px = rx[i];
      const py = ry[i];
      const r2 = rho2[i];

      // 三阶波像差梯度严格射线位移：r = -(Δf α ρ + Cs α³ ρ³ + 像散 + 彗差)
      let xNm = -(dfEff * alpha * px + csAlpha3 * r2 * px);
      let yNm = -(dfEff * alpha * py + csAlpha3 * r2 * py);

      if (astigHalf !== 0) {
        xNm -= astigHalf * alpha * (c2a * px + s2a * py);
        yNm -= astigHalf * alpha * (s2a * px - c2a * py);
      }

      if (coma !== 0) {
        // 标准彗差：固定环 ρ 映射为圆心 (2ρ²·Bc, 0)、半径 ρ²·Bc 的同心偏心圆，构成 60° 彗星扇
        const cx = (2 * px * px + r2) * cosC + 2 * px * py * sinC;
        const cy = 2 * px * py * cosC + (2 * py * py + r2) * sinC;
        xNm += coma * cx;
        yNm += coma * cy;
      }

      totalWeight += wRay;
      const gx = xNm / pitch;
      const gy = yNm / pitch;
      // 保留窗内质量，超出半宽 n-2 的极远尾只计入 totalWeight（与第六篇 response.ts 严格同口径）
      if (Math.abs(gx) >= n - 2 || Math.abs(gy) >= n - 2) continue;

      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const fx = gx - x0;
      const fy = gy - y0;
      const wx0 = (x0 + m) % m;
      const wx1 = (x0 + 1 + m) % m;
      const wy0 = (y0 + m) % m;
      const wy1 = (y0 + 1 + m) % m;
      geo[wx0 + wy0 * m] += wRay * (1 - fx) * (1 - fy);
      geo[wx1 + wy0 * m] += wRay * fx * (1 - fy);
      geo[wx0 + wy1 * m] += wRay * (1 - fx) * fy;
      geo[wx1 + wy1 * m] += wRay * fx * fy;
    }
  }

  if (totalWeight > 0) {
    for (let i = 0; i < geo.length; i++) geo[i] /= totalWeight;
  }

  // 2. 构造精确艾里衍射核 + 几何源高斯核，并在 2n × 2n 频域一次性完成卷积
  const hasSource = spec.sourceNm > 1e-4;
  const airyRadiusNm = (0.61 * lambdaNm) / alpha;
  const needConv = (useDiff && airyRadiusNm > pitch * 0.08) || (hasSource && spec.sourceNm > pitch * 0.08);

  let fftKernel = geo;
  if (needConv) {
    const kRe = geo.slice();
    const kIm = plane(m);
    fft(kRe, kIm);

    if (useDiff && airyRadiusNm > pitch * 0.08) {
      const airy = plane(m);
      const sub = airyRadiusNm < pitch * 2.5 ? 4 : 2;
      const halfSub = (sub - 1) / 2;
      let mass = 0;
      for (let j = -n + 1; j < n; j++) {
        for (let i = -n + 1; i < n; i++) {
          let acc = 0;
          for (let sy = 0; sy < sub; sy++) {
            for (let sx = 0; sx < sub; sx++) {
              const rxNm = (i + (sx - halfSub) / sub) * pitch;
              const ryNm = (j + (sy - halfSub) / sub) * pitch;
              acc += airyIntensity(Math.hypot(rxNm, ryNm), lambdaNm, alpha);
            }
          }
          const val = acc / (sub * sub);
          airy[((i + m) % m) + ((j + m) % m) * m] = val;
          mass += val;
        }
      }
      if (mass > 0) {
        for (let i = 0; i < airy.length; i++) airy[i] /= mass;
      }
      const aIm = plane(m);
      fft(airy, aIm);
      for (let i = 0; i < kRe.length; i++) {
        const r = kRe[i] * airy[i] - kIm[i] * aIm[i];
        const im = kRe[i] * aIm[i] + kIm[i] * airy[i];
        kRe[i] = r;
        kIm[i] = im;
      }
    }

    if (hasSource && spec.sourceNm > pitch * 0.08) {
      const sigmaPx = spec.sourceNm / FWHM_FACTOR / pitch;
      const src = plane(m);
      const lim = Math.min(n - 1, Math.ceil(sigmaPx * 5));
      let mass = 0;
      for (let j = -lim; j <= lim; j++) {
        for (let i = -lim; i <= lim; i++) {
          const val = Math.exp(-0.5 * ((i * i + j * j) / (sigmaPx * sigmaPx)));
          src[((i + m) % m) + ((j + m) % m) * m] = val;
          mass += val;
        }
      }
      if (mass > 0) {
        for (let i = 0; i < src.length; i++) src[i] /= mass;
      }
      const sIm = plane(m);
      fft(src, sIm);
      for (let i = 0; i < kRe.length; i++) {
        const r = kRe[i] * src[i] - kIm[i] * sIm[i];
        const im = kRe[i] * sIm[i] + kIm[i] * src[i];
        kRe[i] = r;
        kIm[i] = im;
      }
    }

    fft(kRe, kIm, true);
    // 消除浮点极小负抖动
    fftKernel = kRe.map((v) => (v > 0 ? v : 0));
  }

  // 3. 提取居中 n × n 展示 PSF 与定量束斑指标（FWHM、D50、D80、RMS、质心）
  const psf = plane(n);
  const half = n >> 1;
  let enclosedMass = 0;
  let peak = 0;
  let sumX = 0;
  let sumY = 0;

  for (let j = 0; j < n; j++) {
    const dy = j - half;
    const wy = (dy + m) % m;
    for (let i = 0; i < n; i++) {
      const dx = i - half;
      const wx = (dx + m) % m;
      const val = fftKernel[wx + wy * m];
      psf[i + j * n] = val;
      enclosedMass += val;
      if (val > peak) peak = val;
      sumX += val * dx * pitch;
      sumY += val * dy * pitch;
    }
  }

  const cxNm = enclosedMass > 0 ? sumX / enclosedMass : 0;
  const cyNm = enclosedMass > 0 ? sumY / enclosedMass : 0;

  // 围绕质心统计围包能量径向分布（D50 / D80）与均方根直径
  const maxBin = Math.ceil(Math.SQRT2 * half) + 2;
  const radialBins = new Float64Array(maxBin);
  let r2Acc = 0;
  for (let j = 0; j < n; j++) {
    const yNm = (j - half) * pitch - cyNm;
    for (let i = 0; i < n; i++) {
      const xNm = (i - half) * pitch - cxNm;
      const val = psf[i + j * n];
      const r2 = xNm * xNm + yNm * yNm;
      r2Acc += val * r2;
      const bin = Math.min(maxBin - 1, Math.floor(Math.sqrt(r2) / pitch));
      radialBins[bin] += val;
    }
  }
  const rmsDiameterNm = enclosedMass > 0 ? 2 * Math.sqrt(r2Acc / enclosedMass) : 0;

  const encircledDiameter = (frac: number): number => {
    const target = frac * Math.max(enclosedMass, 1e-12);
    let cum = 0;
    for (let b = 0; b < maxBin; b++) {
      const next = cum + radialBins[b];
      if (next >= target) {
        const t = radialBins[b] > 0 ? (target - cum) / radialBins[b] : 0;
        return 2 * (b + t) * pitch;
      }
      cum = next;
    }
    return n * pitch;
  };

  const d50Nm = encircledDiameter(0.5);
  const d80Nm = encircledDiameter(0.8);

  const profileX = new Float64Array(n);
  const profileY = new Float64Array(n);
  const safePeak = peak > 0 ? peak : 1;
  for (let i = 0; i < n; i++) {
    profileX[i] = psf[i + half * n] / safePeak;
    profileY[i] = psf[half + i * n] / safePeak;
  }

  return {
    n,
    pitchNm: pitch,
    psf,
    fftKernel,
    enclosedMass,
    profileX,
    profileY,
    fwhmXNm: measureProfileFwhm(profileX, pitch),
    fwhmYNm: measureProfileFwhm(profileY, pitch),
    d50Nm,
    d80Nm,
    rmsDiameterNm,
    centroidNm: [cxNm, cyNm],
    peak,
  };
}

/**
 * 将第四篇真实二维物理束斑 PSF 施加到任意 2 的幂次方形标准教学标样。
 * 当网格为 128² 时直接复用第六篇 spread()；其余尺寸（如 64² 局部微区）采用完全相同的 2n×2n 零填充线性 FFT 卷积。
 */
export function convolveSpecimenWithPSF(
  specimen: ImagePlane,
  psf: ProbePSFResult,
  background = 0.14,
): ImagePlane {
  const n = psf.n;
  if (specimen.length !== n * n) {
    throw new Error(`标样与 PSF 网格尺寸不匹配：specimen=${specimen.length}, psf=${n}×${n}`);
  }
  if (n === 128) {
    return spread(specimen, psf.fftKernel, background);
  }
  const m = 2 * n;
  const data = plane(m);
  const im = plane(m);
  const kr = psf.fftKernel.slice();
  const ki = plane(m);
  for (let i = 0; i < specimen.length; i++) {
    data[(i % n) + m * Math.floor(i / n)] = specimen[i] - background;
  }
  fft(data, im);
  fft(kr, ki);
  for (let i = 0; i < data.length; i++) {
    const r = data[i] * kr[i] - im[i] * ki[i];
    im[i] = data[i] * ki[i] + im[i] * kr[i];
    data[i] = r;
  }
  fft(data, im, true);
  return specimen.map((_, i) => Math.max(0, background + data[(i % n) + m * Math.floor(i / n)]));
}
