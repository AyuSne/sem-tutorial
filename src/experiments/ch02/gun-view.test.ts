import { expect, it } from 'vitest';
import { defaultGun, gunPose, interpolate, stations } from './gun-view';

it('沿孔时临时合装，返回保留剖切、方位和拆解量', () => {
  for (const start of [
    { ...defaultGun, expand: 83, yaw: -67 },
    { ...defaultGun, zoom: 3 },
  ]) {
    const through = gunPose(start, true);
    expect(through).toMatchObject({ section: false, expand: 0, yaw: 0, pitch: -89.99 });
    expect(interpolate(start, through, 1)).toEqual(through);
    const mid = interpolate(start, through, 0.56);
    expect(interpolate(mid, start, 0)).toEqual(mid);
    expect(interpolate(mid, start, 1)).toEqual(start);
    expect(gunPose(start, false)).toEqual(start);
  }
});

it('热枪、肖特基和冷场只列实际装入的电极', () => {
  for (const id of ['tungsten', 'lab6'] as const)
    expect(stations(id).map((x) => x.part)).toEqual(['base', 'guard', 'anode']);
  expect(stations('schottky').map((x) => x.part)).toEqual(['base', 'guard', 'extractor', 'anode']);
  expect(stations('cold-feg').map((x) => x.part)).toEqual(['base', 'extractor', 'anode']);
});
