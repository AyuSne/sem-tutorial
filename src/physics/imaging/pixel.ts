import { point, width, height } from '../../data/teaching-samples/atlas01.ts';
import { field } from '../detector-response.ts';
import { capture, mapGray } from '../counting-statistics.ts';
import { schedule } from './schedule.ts';

export const size = width * height;
export function recordFrame(seed: number, dwell: number, lineFly: number) {
  const timing = schedule({
    nx: width,
    ny: height,
    mode: 'slow',
    passes: 1,
    total: dwell,
    lineFly,
    frameFly: 0,
  });
  const response = field(false).se;
  const raw = capture(response, dwell, 1, seed);
  const { gray } = mapGray(raw, 1, 0);
  function at(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= size) throw RangeError('像素超出画幅');
    const column = index % width,
      row = Math.floor(index / width);
    const start = timing.time(column, row, 0) - dwell / 2;
    return {
      index,
      column,
      row,
      start,
      end: start + dwell,
      surface: point(index),
      count: raw.counts[index],
      gray: gray[index],
      expected: response[index] * raw.scale,
    };
  }
  function read(time: number) {
    const elapsed = Math.max(0, Math.min(timing.elapsed, time));
    const row = Math.floor(elapsed / timing.line);
    const column = Math.floor((elapsed - row * timing.line) / dwell);
    const written = Math.min(size, row * width + Math.min(column, width));
    return { written, active: written < size && column < width ? written : null };
  }
  return { at, read, gray, counts: raw.counts, timing };
}
