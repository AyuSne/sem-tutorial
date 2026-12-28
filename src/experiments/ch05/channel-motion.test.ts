import { expect, it } from 'vitest';
import { channelPose, handover } from './channel-motion';
import { frame } from './chamber-camera';

it('四个通道之间所有往返保持正确端点，窄屏仍有正的取景范围', () => {
  for (const width of [320, 674, 1024]) {
    const poses = [0,1,2,3].map(mode => {
      const view = {
        mode, wd: 8.5, yaw: mode === 2 ? 0 : 10, pitch: mode === 2 ? -35 : 6,
        zoom: 1, bias: 250, field: 21, extraction: 10, tilt: 0, turn: 0, mask: 0,
        probe: 0, inserted: mode !== 1, eds: true,
      };
      return { ...frame(view, width, 380), yaw: view.yaw, pitch: view.pitch };
    });
    for (const source of poses) for (const destination of poses) {
      expect(channelPose(source, destination, 0)).toEqual(source);
      const end = channelPose(source, destination, 1);
      for (const key of Object.keys(end) as (keyof typeof end)[])
        expect(end[key]).toBeCloseTo(destination[key], 9);
      expect(channelPose(source, destination, .5).half).toBeGreaterThan(0);
    }
  }
});

it('中断从当前镜位接续，跨越 ±180° 时走短弧', () => {
  const start = { yaw: 179, pitch: 0, middle: 2, center: -7, half: 9 };
  const target = { ...start, yaw: -179, center: 0 };
  const middle = channelPose(start, target, .5);
  expect(middle.yaw).toBeCloseTo(180);
  expect(channelPose(middle, start, 0)).toEqual(middle);
});

it('通道叠化时隐藏标注，两端恢复', () => {
  expect(handover(0)).toEqual({ mix: 0, labels: 1 });
  expect(handover(1)).toEqual({ mix: 1, labels: 1 });
  for (let index = 0; index <= 100; index++) {
    const { mix, labels } = handover(index / 100);
    if (mix > 0 && mix < 1) expect(labels).toBe(0);
  }
});
