import { type Flight } from '../../physics/collection';

export function replay(phase: number, flight?: Flight) {
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const incident = clamp(phase / .18);
  const travel = clamp((phase - .18) / .54);
  const hit = flight?.result === '击中闪烁体';
  const read = hit ? clamp((phase - .72) / .28) : 0;
  const light = clamp(read / .35);
  const gain = clamp((read - .35) / .43);
  const name = phase < .18 ? '入射' : phase < .72 ? '传播' : !hit ? '终点'
    : read < .35 ? '导光' : read < .78 ? '倍增' : '输出';
  return { incident, travel, read, light, gain, name };
}
