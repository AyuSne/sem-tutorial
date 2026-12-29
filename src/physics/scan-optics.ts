import { magnification, type SpotNm } from './scan-magnification';

// Length ratios of the chapter's principal-ray diagram. These are drawing
// coordinates, not millimetres. +X points right, +Y down in the sample view.
export const scanGeometry = { upper: 38, lower: 111, hole: 183, sample: 289, radius: 16 };
export const cols = 24;
export const rows = 16;
export const returnSteps = 5;
export const stride = cols + returnSteps;
export const lastTick = (rows - 1) * stride + cols - 1;

export function grayAt(i: number, j: number) {
  const r = Math.hypot(i - 8, j - 8);
  const r2 = Math.hypot(i - 16.5, j - 5);
  return 42 + Math.round(
    (r < 5 ? 135 + 10 * (7 - j) : r2 < 3.3 ? 124 + 16 * (5 - j) : 0) +
      12 * Math.sin(i * 32 + j * 13)
  );
}

// The cursor moves back with the drive. No signal is written on that leg.
export function rasterAt(t: number) {
  const tick = Math.max(0, Math.min(lastTick, Math.floor(t)));
  const row = Math.floor(tick / stride);
  const col = tick % stride;
  const returning = col >= cols;
  const u = returning ? (col - cols + 1) / (returnSteps + 1) : 0;
  const completed = row * cols + Math.min(cols, col + 1);
  return {
    row, col, returning, completed,
    x: (returning ? (1 - u) * (cols - 1) : col) - (cols - 1) / 2,
    y: row + u - (rows - 1) / 2,
    gray: returning ? null : grayAt(col, row)
  };
}

export function traceScan(x: number, y: number, dual: boolean) {
  const { upper, lower, hole, sample, radius } = scanGeometry;
  const before = lower - upper;
  const after = hole - lower;
  const last = sample - hole;
  // Solve each axis with a common slope multiplier. Dual: upper kick a,
  // lower kick b. a*(before+after) + b*after = 0, (a+b)*last = target.
  const a = dual ? -after / (before * last) : 1 / (sample - upper);
  const b = dual ? 1 / last - a : 0;
  const atLower = a * before;
  const atHole = dual ? 0 : a * (hole - upper);
  const displacement = Math.hypot(x, y) * atHole;
  return {
    x, y, a, b, atLower, atHole, displacement,
    blocked: displacement > radius
  };
}

export interface ScanState {
  kind: 'scan';
  mode: number;
  dual: boolean;
  drive: number;
  spotNm: SpotNm;
  direction: number;
  axis: 'X' | 'Y';
  offset: number;
  t: number;
  play: boolean;
  cut: boolean;
  labels: boolean;
  spread: number;
  part: string;
  preview: string;
  particles: boolean;
  detail: '' | 'sample';
  fan: boolean;
}

export function tickForPixel(index: number) {
  return index + Math.floor(index / cols) * returnSteps;
}

export function scanFrame(s: ScanState) {
  const cursor = rasterAt(s.t);
  const scale = 200 / cols;
  const extent = s.mode===3 ? 100*magnification(s.drive).fraction : 0;
  const path = s.mode === 3
    ? traceScan(2*extent*cursor.x/cols, 2*extent*cursor.y/rows, true)
    : s.mode === 2
    ? traceScan(cursor.x * scale, cursor.y * scale, true)
    : s.mode === 0
      ? traceScan(s.axis === 'X' ? s.offset : 0, s.axis === 'Y' ? s.offset : 0, false)
      : traceScan(s.offset, 0, s.dual);
  return { cursor, path };
}
