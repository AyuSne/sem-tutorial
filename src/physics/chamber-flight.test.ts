import { it, expect } from 'vitest';
import { atTime, et, gridX, traceET, traceLens } from './collection';
import { trajectories } from './chamber-flight';
import { defaultProbe } from '../data/teaching-samples/atlas01';

const config = { wd: 8.5, mode: 2, bias: 250, field: 21, extraction: 10,
  tilt: 0, turn: 0, mask: 0, inserted: true, eds: true, probe: defaultProbe };

it('ET 栅前能量、穿网、闪烁体端点与时间插值', () => {
  const flight = traceET(250, 1, 8.5);
  const crossing = flight.times[96];
  const speed = Math.sqrt(2 * 0.175882 * 4);
  expect(flight.path[96][0]).toBe(-gridX);
  expect((speed * Math.cos(1) + 0.175882 * 25 * crossing) ** 2 / (2 * 0.175882))
    .toBeCloseTo(4 * Math.cos(1) ** 2 + 250, 8);
  expect(flight.result).toBe('击中闪烁体');
  expect(atTime(flight, 1)[0]).toBeCloseTo(-gridX - et.depth, 9);
  expect(atTime(flight, 0.5)[1]).toBeCloseTo(speed * Math.sin(1) * flight.times.at(-1)! / 2, 8);
});

it('撞网、未入孔和穿网后撞壁分别终止', () => {
  expect(traceET(250, 1, 8.8)).toMatchObject({ result: '撞到网丝', passed: false });
  expect(traceET(250, 1, 5).result).toBe('错过入口');
  expect(traceET(250, 1.25, 7)).toMatchObject({ result: '撞到内壁', passed: true });
});

it('负偏压对两档能量的影响不同', () => {
  const { flights } = trajectories({ ...config, mode: 0, bias: -50 });
  expect(flights.slice(0, 4).every(flight => flight.path.at(-1)![0] > 0)).toBe(true);
  expect(flights[4].result).toBe('击中闪烁体');
});

it('镜筒内磁场改变环面与孔的分流且螺旋不越出极靴孔', () => {
  expect(traceLens(8.5, 0, 20).result).toBe('穿过中心孔');
  expect(traceLens(8.5, 0, 21).result).toBe('击中环面');
  for (const field of [12,21,42]) for (const extraction of [4,10,20]) {
    const flight = traceLens(12, 0, field, extraction);
    expect(flight.path.every(([horizontal,,depth]) => Math.hypot(horizontal, depth) < 1.4)).toBe(true);
    expect(flight.path.at(-1)![1]).toBeCloseTo(17, 8);
  }
});

it('倾转平面每瓣余弦矩与解析总和一致，遮片只关闭一瓣', () => {
  const base = trajectories(config);
  const tilted = trajectories({ ...config, tilt: 30 });
  const masked = trajectories({ ...config, tilt: 30, mask: 1 });
  const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);
  expect(total(tilted.values) / total(base.values)).toBeCloseTo(Math.cos(Math.PI / 6), 3);
  expect(tilted.values[0]).toBeLessThan(tilted.values[2]);
  expect(masked.values).toEqual([0, ...tilted.values.slice(1)]);
  expect(masked.flights.every(flight => flight.result !== 'A')).toBe(true);
});

it('净空干涉时不给出虚假收集，退出后恢复对应通道', () => {
  const collision = { ...config, mode: 0, tilt: 70, wd: 5 };
  expect(trajectories(collision).flights).toHaveLength(0);
  expect(trajectories({ ...collision, inserted: false }).flights).toHaveLength(5);
  expect(trajectories({ ...config, inserted: false }).values).toEqual([0, 0, 0, 0]);
});

it('EDS 的中心视线与安装窗一致，退出停止追踪', () => {
  const view = { ...config, mode: 3 };
  const [horizontal, vertical] = trajectories(view).flights[0].path[1];
  expect(Math.atan2(vertical, horizontal) * 180 / Math.PI).toBeCloseTo(35, 9);
  expect(trajectories({ ...view, eds: false }).flights).toHaveLength(0);
});
