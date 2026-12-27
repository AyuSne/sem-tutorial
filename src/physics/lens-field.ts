// 轴对称电磁透镜场数据契约、双线性插值与按需加载。
// 长度单位 mm，磁场单位 T（以 1 A 单位励磁存储，线性按电流缩放）。

export interface LensFieldDataset {
  version: string;
  h: number;
  L?: number;
  field: [number, number][][];
  contours: [number, number][][];
  integral: number;
}

let cachedDataset: LensFieldDataset | null = null;
let inflightLoad: Promise<LensFieldDataset> | null = null;

export function setLensFieldDataset(dataset: LensFieldDataset): void {
  cachedDataset = dataset;
}

export function getLoadedLensField(): LensFieldDataset | null {
  return cachedDataset;
}

export async function loadLensField(url: string): Promise<LensFieldDataset> {
  if (cachedDataset) return cachedDataset;
  if (!inflightLoad) {
    inflightLoad = fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`加载电磁透镜场数据失败：HTTP ${res.status}`);
        }
        return res.json() as Promise<LensFieldDataset>;
      })
      .then((data) => {
        cachedDataset = data;
        return data;
      })
      .catch((err) => {
        inflightLoad = null;
        throw err;
      });
  }
  return inflightLoad;
}

/**
 * 在轴对称磁静场网格上双线性插值返回 [Bz, Br]（单位 T）。
 * 有效域：r ∈ [0, 1.7] mm，|z| ∈ [0, 20] mm。
 */
export function sampleLensField(
  dataset: LensFieldDataset,
  r: number,
  z: number,
  currentA: number
): [number, number] {
  const { h, field } = dataset;
  const uRaw = Math.min(Math.abs(r) / h, field[0].length - 1.00001);
  const vRaw = Math.min(Math.abs(z) / h, field.length - 1.00001);
  const a = uRaw | 0;
  const b = vRaw | 0;
  const u = uRaw - a;
  const v = vRaw - b;
  const mix = (k: 0 | 1) =>
    currentA *
    ((field[b][a][k] * (1 - u) + field[b][a + 1][k] * u) * (1 - v) +
      (field[b + 1][a][k] * (1 - u) + field[b + 1][a + 1][k] * u) * v);
  return [mix(0), mix(1) * Math.sign(z)];
}
