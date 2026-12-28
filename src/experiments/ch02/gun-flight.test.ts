import { expect, it } from 'vitest';
import { flight, flightView, frameCount } from './gun-flight';

it('热枪用同一组栅极场，正常穿孔，截止时返回发射面', () => {
  for (const id of ['tungsten', 'lab6'] as const) {
    const pass = flight(id, false),
      cut = flight(id, true);
    expect(pass.termination.every((stop) => stop === '通过')).toBe(true);
    expect(pass.frames.at(-1)!.rays[0].energy).toBeCloseTo(10.0002, 4);
    expect(cut.termination.every((stop) => stop === '返回')).toBe(true);
    expect(cut.maxZ).toBeLessThan(0.001);
    expect(cut.frames[cut.peak].phase).toBeGreaterThan(0.99);
    expect(cut.frames.at(-1)!.phase).toBe(0);
    expect(cut.frames[cut.peak].rays[0].energy).toBeLessThan(0.00001);
  }
});
it('引出极同为 4 keV，此后可加速或减速', () => {
  for (const id of ['schottky', 'cold-feg'] as const) {
    for (const low of [false, true]) {
      const { frames } = flight(id, low);
      expect(frames[0].rays[0].energy).toBe(0);
      expect(frames[96].rays[0].energy).toBeCloseTo(4);
      expect(frames[96].rays[0].y).toBeCloseTo(-0.595);
      expect(frames[frameCount].rays[0].energy).toBeCloseTo(low ? 1 : 20);
      const trend = frames.slice(97).map((f, i) => f.rays[0].energy - frames[i + 96].rays[0].energy);
      expect(trend.every((d) => (low ? d <= 0 : d >= 0))).toBe(true);
    }
  }
});
it('慢放镜位包含当前电子，所有通过轨迹都在孔内，减动效时固定镜位', () => {
  for (const id of ['tungsten', 'lab6', 'schottky', 'cold-feg'] as const) {
    for (const trial of [false, true]) {
      const model = flight(id, trial);
      const valid = model.frames.every((frame, i) =>
        frame.rays.every((p) => {
          const camera = flightView(i, model.blocked, false);
          if (!Number.isFinite(p.energy + p.x + p.y) || Math.abs(p.y - camera.middle) >= camera.half)
            return false;
          if (p.y <= -1.22 && p.y >= -1.72) return Math.abs(p.x) < 0.36;
          if (p.y <= -0.43 && p.y >= -0.88 && !model.hot) return Math.abs(p.x) < 0.21;
          if (p.y <= -0.06 && p.y >= -0.23 && model.hot) return Math.abs(p.x) < 0.32;
          return true;
        }),
      );
      expect(valid).toBe(true);
    }
  }
  expect(flightView(0, false, true)).toEqual(flightView(240, false, true));
});
