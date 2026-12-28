export type Mode = 'slow' | 'line' | 'frame' | 'dcfi';
export type Schedule = {
  mode: Mode;
  nx: number;
  ny: number;
  total: number;
  passes: number;
  lineFly: number;
  frameFly: number;
};
export const basic: Schedule = {
  mode: 'dcfi',
  nx: 512,
  ny: 384,
  total: 30,
  passes: 16,
  lineFly: 0,
  frameFly: 0,
};
// 时间单位 µs。单向光栅，各行和帧末尾均包含回扫。
export function schedule(s: Schedule) {
  const { nx, ny, total, mode, lineFly, frameFly } = s;
  const visits = mode === 'slow' ? 1 : s.passes;
  if (
    ![nx, ny, visits].every((x) => Number.isSafeInteger(x) && x > 0) ||
    !(total > 0 && lineFly >= 0 && frameFly >= 0)
  )
    throw Error('扫描参数越界');
  const dwell = total / visits,
    line = nx * dwell + lineFly;
  const repeatLine = mode === 'line' ? visits : 1;
  const frame = ny * line * repeatLine + frameFly;
  const revisit = visits === 1 ? 0 : mode === 'line' ? line : frame;
  const elapsed = frame * (visits / repeatLine);
  const time = (x: number, y: number, k: number) =>
    y * line * repeatLine + (x + 0.5) * dwell + k * revisit;
  return { visits, dwell, line, frame, revisit, elapsed, time };
}
export function exposure(s: Schedule, hfw: number, pA: number) {
  const pitch = hfw / s.nx,
    incident = (pA * s.total) / 0.1602176634;
  return { ...schedule(s), pitch, incident, dose: incident / pitch ** 2, nyquist: 0.5 / pitch };
}
