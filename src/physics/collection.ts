import { annulus, defaultWD, mount, radians } from './chamber.ts';
export type Path = [number, number, number][];
export const gridX = mount.grid;
export const collectorHeight = mount.lensHeight;
// 用 mm、ns 和 V 表示的电子荷质比。
const q = 0.175882;
export const et = { pitch: 0.34, wire: 0.025, depth: 1.525, radius: 1.64, voltage: 10000 };
export type Flight = { path: Path; times: number[]; result: string; energy: number; passed: boolean };

export function meshBlocked(offset: number) {
  return Math.abs(Math.abs(offset / et.pitch - Math.round(offset / et.pitch)) - 0.5) * et.pitch <= et.wire / 2;
}

export function traceET(bias: number, angle: number, wd: number, energy = 4, tilt = 0, inserted = true): Flight {
  const speed = Math.sqrt(2 * q * energy);
  const toward = speed * Math.cos(angle), up = speed * Math.sin(angle);
  const acceleration = q * bias / gridX;
  const center = wd - defaultWD + mount.gridHeight;
  const path: Path = [[0, 0, 0]], times = [0];
  const finish = (result: string, passed = false) => ({ path, times, energy, result, passed });
  const square = toward ** 2 + 2 * q * bias;
  const limit = square >= 0 ? 2 * gridX / (toward + Math.sqrt(square))
    : (toward + Math.sqrt(toward ** 2 - 12 * acceleration)) / -acceleration;
  const slope = Math.tan(tilt * radians);
  if (up <= toward * slope) return finish('样品平面阻挡');
  const returnTime = acceleration * slope > 0 ? 2 * (up - toward * slope) / (acceleration * slope) : Infinity;
  const ceiling = (wd - (inserted ? annulus.offset : 0.24)) / up;
  const duration = Math.min(limit, returnTime, ceiling);
  for (let index = 1; index <= 96; index++) {
    const time = duration * index / 96;
    path.push([-(toward * time + 0.5 * acceleration * time ** 2), up * time, 0]);
    times.push(time);
  }
  if (duration === returnTime) return finish('与样品平面相交');
  if (duration === ceiling || square < 0) return finish(square < 0 ? '偏转离开' : '超出追踪区');
  path.at(-1)![0] = -gridX;
  const offset = up * duration - center;
  if (Math.abs(offset) >= mount.meshRadius) return finish('错过入口');
  if (meshBlocked(offset)) return finish('撞到网丝');
  const inside = q * (et.voltage - bias) / et.depth;
  const transit = 2 * et.depth / (Math.sqrt(square) + Math.sqrt(square + 2 * inside * et.depth));
  const edge = (mount.meshRadius - offset) / up;
  for (let index = 1; index <= 16; index++) {
    const time = Math.min(transit, edge) * index / 16;
    path.push([-gridX - Math.sqrt(square) * time - inside * time ** 2 / 2, up * (duration + time), 0]);
    times.push(duration + time);
  }
  return finish(edge <= transit ? '撞到内壁' :
    Math.abs(up * (duration + transit) - center) <= et.radius ? '击中闪烁体' : '错过闪烁体', true);
}

export function sidePath(bias: number, angle: number, wd: number, energy = 4) {
  return traceET(bias, angle, wd, energy).path.slice(0, 97);
}

export function traceLens(wd: number, phi: number, field = 21, extraction = 10): Flight {
  const omega = 0.175882 * field,
    v = Math.sqrt(2 * q * 3),
    vy = Math.sqrt(2 * q),
    a = q * extraction;
  const tEnd = (Math.sqrt(vy ** 2 + 2 * a * (wd + collectorHeight)) - vy) / a;
  const path: Path = [];
  for (let i = 0; i <= 180; i++) {
    const t = (tEnd * i) / 180,
      angle = phi + omega * t;
    path.push([
      (v / omega) * (Math.sin(angle) - Math.sin(phi)),
      vy * t + 0.5 * a * t * t,
      (v / omega) * (Math.cos(angle) - Math.cos(phi)),
    ]);
  }
  const end = path.at(-1)!;
  const radius = Math.hypot(end[0], end[2]);
  return { path, times: path.map((_, index) => index * tEnd / 180), energy: 4, passed: false,
    result: radius < mount.lensBore ? '穿过中心孔' : radius <= mount.lensOuter ? '击中环面' : '越过外缘' };
}

export function lensPath(wd: number, phi: number) {
  return traceLens(wd, phi).path;
}

export function atTime(flight: Flight, fraction: number): Path[number] {
  const { path, times } = flight;
  const time = fraction * times.at(-1)!;
  const index = times.findIndex(value => value >= time);
  if (index <= 0) return index === 0 ? path[0] : path.at(-1)!;
  const mix = (time - times[index - 1]) / (times[index] - times[index - 1]);
  return path[index].map((value, axis) =>
    path[index - 1][axis] * (1 - mix) + value * mix) as Path[number];
}
