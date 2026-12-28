export const modelVersion = 'sr-jl-1';
export const materials = {
  C: { Z: 6, A: 12.011, rho: 2.26, line: 'Kα', edge: 284.2, attenuation: 2255 },
  Si: { Z: 14, A: 28.085, rho: 2.33, line: 'Kα', edge: 1839, attenuation: 12236 },
  Cu: { Z: 29, A: 63.546, rho: 8.96, line: 'Kα', edge: 8979, attenuation: 22322 },
  Au: { Z: 79, A: 196.967, rho: 19.32, line: 'Lα', edge: 11919, attenuation: 4141 },
};
export type ElementId = keyof typeof materials;
export type Input = { element: ElementId; keV: number; tilt: number; seed: number };
export const baseline: Input = { element: 'Si', keV: 20, tilt: 0, seed: 5027 };

export function transportDomain(keV: number) {
  return keV >= 1 && keV <= 30;
}

export function transportNote(element: ElementId, keV: number) {
  if (element === 'Au') {
    return '金的屏蔽散射近似偏差较大。深度、背散射率与信号展宽仅看模型趋势，增加样本不能消除偏差。';
  }
  return keV < 10 ? '低能区仅作模型比较，读数未经实物标定。' : '';
}

export function rangeKO({ element, keV }: Input) {
  const { A, Z, rho } = materials[element];
  return (27.6 * A * keV ** 1.67) / (rho * Z ** 0.889);
}

// SplitMix32 派生每颗电子独立的 xoshiro128** 初态。
export function random(seed: number, index: number) {
  let x = (seed ^ Math.imul(index, 0x9e3779b9)) >>> 0;
  function split() {
    let z = (x = (x + 0x9e3779b9) | 0);
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    return z ^ (z >>> 15);
  }
  let a = split(),
    b = split(),
    c = split(),
    d = split();
  return () => {
    const v = Math.imul(b, 5),
      out = Math.imul((v << 7) | (v >>> 25), 9) >>> 0,
      t = b << 9;
    c ^= a;
    d ^= b;
    b ^= c;
    a ^= d;
    c ^= t;
    d = (d << 11) | (d >>> 21);
    return (out + 0.5) / 4294967296;
  };
}

export function cosine(alpha: number, u: number) {
  return 1 - (2 * alpha * u) / (1 + alpha - u);
}

// 内部能量 eV，长度 nm。截面常数使用 keV 与 cm²。
export function medium(element: ElementId) {
  const { Z, A, rho } = materials[element];
  const j = 9.76 * Z + 58.5 / Z ** 0.19;
  const screen = 3.4 * Z ** 0.67;
  const density = (602.214076 * rho) / A;
  const factor = 5.21e-7 * Z * Z * 4 * Math.PI * density * 1e6;
  return {
    screen,
    rate(e: number) {
      return (factor / (e * screen + screen * screen)) * ((e + 511000) / (e + 1022000)) ** 2;
    },
    stopping(e: number) {
      return ((7850 * rho * Z) / (A * e)) * Math.log(1.166 * (e / j + 0.85));
    },
  };
}
