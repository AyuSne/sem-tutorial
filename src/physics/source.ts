import { GUN_PRESETS, computeSpotBudget, type GunId } from './aberration/optical-model.ts';
export const sources = {
  tungsten: {
    name: '钨灯丝',
    diameter: 20000,
    temperature: 2800,
    vacuum: '10⁻³ Pa',
    tip: 'V 形钨丝',
    feature: '直接加热，韦内尔特杯约束出射区域。',
  },
  lab6: {
    name: 'LaB₆',
    diameter: 10000,
    temperature: 1800,
    vacuum: '优于钨丝',
    tip: 'LaB₆ 单晶',
    feature: '碳加热支撑夹持截锥晶体，端面朝向杯孔。',
  },
  schottky: {
    name: '肖特基',
    diameter: 18,
    temperature: 1800,
    vacuum: '10⁻⁷ Pa',
    tip: 'ZrO/W(100)',
    feature: '热钨尖在抑制极前露出，负偏压抑制杆部杂散发射。',
  },
  'cold-feg': {
    name: '冷场',
    diameter: 8,
    temperature: 300,
    vacuum: '10⁻⁸ Pa',
    tip: 'W(310) 尖端',
    feature: '室温引出，保留闪烧支架。此构型省去热发射抑制极。',
  },
};
export const ids = Object.keys(sources) as GunId[];
export function thermal(id: GunId) {
  return id === 'tungsten' || id === 'lab6';
}
export function probe(id: GunId, voltageKv: number, alphaMrad: number, currentPa: number) {
  return computeSpotBudget({
    ...GUN_PRESETS[id],
    voltageKv,
    alphaMrad,
    currentPa,
    csMm: 2,
    ccMm: 4,
    wdMm: 5,
    constraint: 'fixed-current',
  });
}
export function available(id: GunId, voltageKv: number, alphaMrad: number, diameterNm: number) {
  return (
    1e12 *
    GUN_PRESETS[id].reducedBrightness *
    voltageKv *
    1000 *
    ((Math.PI * diameterNm * 1e-9 * alphaMrad * 1e-3) / 2) ** 2
  );
}
