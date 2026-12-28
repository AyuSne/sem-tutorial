import { acquire, integrate, standard } from '../../physics/imaging/scan';
import { motionPosition, charging, chargeDefaults } from '../../physics/environment/conditions';
import { freshSurface, expose, surfaceResponse } from '../../physics/environment/surface';

export const explanations = {
  像散: '穿过焦点，拉长方向会转过约 90°。与缩短驻留后减弱的漂移对照，判断哪种解释更合适。',
  荷电: '局部亮区与偏移随束流和驻留变化。优先降低瞬时负担，检查导电路径。单看白区无法判定电荷符号。',
  显示增益过高: '同一帧恢复单位增益后，过白区域的结构重新出现。原始计数还在，无需加长驻留。',
  机械振动:
    '边缘横移含衰减和多个频率。改变行时间能检验它是否随采集时钟变化。仍需独立的环境测量识别振源。',
  交变磁场:
    '这里设定的是稳定的周期性束偏转。横移随扫描时间改变。同频机械振动也能形成类似波纹，凭图不能确证来源。',
  样品漂移: '缩短驻留会减弱斜切。多次采集可比较整体位移，帧内变形不能只靠整帧平移消除。',
  污染: '曝光框内持续变暗，边缘补给明显。重复照射可能让沉积加深，换旁区可保护目标。',
  束流损伤: '相同位置的颗粒边界持续收缩。应停止照射，另选允许测试的位置。',
  发射波动: '明暗随时间改变，边缘位置保持。比较平坦背景的强度，勿把强度波动误当成束偏转。',
  漂移与工频叠加: '平移趋势和周期波动同时存在。缩短单帧可缓解斜切，仍应检查剩余的周期误差。',
};
export type Cause = keyof typeof explanations;
export const cases = Object.keys(explanations) as Cause[];
export function caseFile(cause: Cause) {
  const surface = freshSurface();
  let focus = 0;
  let attempts = 0,
    exposure = 0,
    current = 35,
    dwell = 6,
    gain = cause === '显示增益过高' ? 1.9 : 1;
  function record() {
    const seed = 601 + attempts++;
    exposure += (current * dwell) / 210;
    const scan = { ...standard, seed, speed: 0, pA: current, total: dwell, mode: 'slow' as const };
    if (cause === '污染' || cause === '束流损伤') {
      const settings = {
        intensity: (current * dwell) / 210,
        spread: 0.2,
        supply: cause === '污染' ? 1 : 0,
        sensitive: cause === '束流损伤',
        center: 18,
      };
      for (let round = 0; round < 4; round++) expose(surface, settings);
    }
    const source = surfaceResponse(
      surface,
      focus + (cause === '像散' ? -350 : 0),
      cause === '像散' ? 700 : 0,
    );
    if (cause === '荷电')
      return charging({ ...chargeDefaults, passes: 1, current, total: dwell }, seed, source).image;
    const mode =
      cause === '漂移与工频叠加'
        ? 'combined'
        : cause === '机械振动'
          ? 'mechanical'
          : cause === '样品漂移'
            ? 'drift'
            : cause === '交变磁场'
              ? 'magnetic'
              : 'none';
    const motion = acquire(
      { ...scan, ripple: cause === '发射波动' ? 55 : 0 },
      { source, position: (time) => motionPosition(scan, mode, 50, 6, time) },
    );
    return integrate(motion, 1, false).image;
  }
  let image = record();
  function observation() {
    const white = (image.reduce((sum, value) => sum + Number(value * gain > 1), 0) / image.length) * 100;
    return { image, gain, attempts, exposure, current, dwell, white, focus };
  }
  function apply(action: string) {
    if (action === '增益归一') gain = 1;
    else {
      if (action === '向前穿焦') focus = 700;
      if (action === '回到原焦面') focus = 0;
      if (action === '驻留减半') dwell = Math.max(0.375, dwell / 2);
      if (action === '驻留加倍') dwell = Math.min(24, dwell * 2);
      if (action === '束流减半') current = Math.max(4.375, current / 2);
      image = record();
    }
    return observation();
  }
  return { apply, observation };
}
