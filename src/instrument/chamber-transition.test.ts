import { expect, it } from 'vitest';
import { approach, chamberScale, ease } from './chamber-transition';

const full = { yaw: -.24, pitch: .14, cy: .4 };
const destination = { yaw: 12, pitch: 4, center: -8.5, middle: 2.176, half: 8.81, top: 90, height: 414 };

it('整机起始构图不跳变，缓动端点钳位', () => {
  expect(approach(full, 32, 684, destination, 0)).toEqual({
    center: -0, focus: 2.2, yaw: -.24, pitch: .14, range: 32, offset: -0,
  });
  expect(ease(-.1)).toBe(0);
  expect(ease(1.1)).toBe(1);
});

it('推进到局部后样品中心和画布纵向偏移对齐', () => {
  for (const height of [360, 440, 684, 760]) {
    const end = approach(full, 32, height, destination, 1);
    expect(end.center).toBeCloseTo(chamberScale * destination.center);
    expect(end.focus).toBeCloseTo(-6.43 + chamberScale * destination.middle);
    expect(height * chamberScale / end.range).toBeCloseTo(destination.height / (2 * destination.half));
    expect((.5 + end.offset) * height).toBeCloseTo(destination.top + destination.height / 2);
  }
});

it('沿最短角度跨越正负 180° 并沿同一轨道折返', () => {
  const start = {...full, yaw: Math.PI - .02};
  const end = {...destination, yaw: -179};
  const path = Array.from({length: 21}, (_, index) => approach(start, 32, 684, end, index / 20));
  for (const [index, camera] of path.entries()) {
    expect(Math.abs(camera.yaw - start.yaw)).toBeLessThan(.04);
    if (index) expect(camera.range).toBeLessThanOrEqual(path[index - 1].range);
    expect(camera.range).toBeCloseTo(approach(start, 32, 684, end, 1 - (20 - index) / 20).range);
  }
});

it('电子枪沿用本身尺度，推进时对准局部枪室中心而非样品台', () => {
  const end = approach(full, 32, 684, { ...destination, center: 0, middle: 13.38, half: 3.18, gun: true }, 1);
  expect(end.focus).toBeCloseTo(13.38);
  expect(684 / end.range).toBeCloseTo(destination.height / 6.36);
});
