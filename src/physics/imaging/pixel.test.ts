import { describe, expect, it } from 'vitest';
import { recordFrame, size } from './pixel';
import { acquire, region, standard } from './scan';
import { defaultProbe } from '../../data/teaching-samples/atlas01';
describe('第一篇逐点成像', () => {
  it('写入发生在驻留结束，行回扫没有采样', () => {
    const frame = recordFrame(501, 1, 12);
    expect(frame.read(319.9)).toEqual({ written: 319, active: 319 });
    expect(frame.read(320)).toEqual({ written: 320, active: null });
    expect(frame.read(331)).toEqual({ written: 320, active: null });
    expect(frame.read(332)).toEqual({ written: 320, active: 320 });
    expect(frame.read(frame.timing.elapsed)).toEqual({ written: size, active: null });
    expect(() => frame.at(size)).toThrow();
  });
  it('原画幅反查与第六篇逐点采集一致', () => {
    for (const [seed, dwell] of [
      [501, 1],
      [502, 4],
    ]) {
      const frame = recordFrame(seed, dwell, 0);
      if (seed === 501)
        expect(frame.at(defaultProbe)).toMatchObject({
          start: 25800,
          end: 25801,
          count: 29,
          gray: 118,
          surface: { x: 10.025, y: 4.025, id: 'P03' },
        });
      for (const probe of [0, defaultProbe, 51250, size - 1]) {
        const config = {
          ...standard,
          mode: 'slow' as const,
          pattern: 'atlas' as const,
          probe,
          seed,
          nx: 320,
          ny: 240,
          pitch: 50,
          speed: 0,
          total: dwell,
        };
        expect(acquire(config).frames[0][region(config).index]).toBe(frame.at(probe).count);
        expect(frame.read(frame.at(probe).end).written).toBe(probe + 1);
      }
    }
  });
});
