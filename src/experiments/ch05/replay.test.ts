import { expect, it } from 'vitest';
import { traceET } from '../../physics/collection';
import { replay } from './replay';
import { frame } from './chamber-camera';

it('正偏压下先到闪烁体，再导光、倍增与输出', () => {
  const hit = traceET(250, 1, 8.5);
  const positions = [.1, .45, .78, .88, .99];
  expect(positions.map(position => replay(position, hit).name))
    .toEqual(['入射', '传播', '导光', '倍增', '输出']);
  expect(replay(.72, hit).travel).toBeCloseTo(1);
  expect(replay(.72, hit).read).toBe(0);
  expect(replay(.84, hit).light).toBe(1);
  expect(replay(.99, hit).gain).toBe(1);
});

it('撞网、撞壁与折返都不能启动光电读出', () => {
  for (const flight of [traceET(250, 1, 8.8), traceET(250, 1.25, 7), traceET(-50, 1, 8.5)]) {
    for (const position of [.73, .85, 1]) {
      expect(replay(position, flight)).toMatchObject({ name: '终点', light: 0, gain: 0 });
    }
  }
});

it('默认观察及读出近景覆盖 ET 入口、倍增级和阳极', () => {
  for (const width of [320,390,768,1024,1440]) for (const zoom of [1,1.85]) {
    for (const wd of [5,8.5,12]) {
      const height = Math.max(295, Math.min(540, width * .56));
      const view = {wd, zoom, pitch: 4, yaw: 12, mode: 0, bias: 250, field: 21, extraction: 10,
        tilt: 0, turn: 0, mask: 0, probe: 0, inserted: true, eds: true};
      const {center, half, middle} = frame(view,width,height);
      expect(center - half * width / height).toBeLessThan(-20.47);
      expect(center + half * width / height).toBeGreaterThan(zoom === 1 ? 0 : -10);
      expect(Math.abs(wd - 6.3 - middle) + 2.8).toBeLessThan(half);
    }
  }
});
