import { defaultWD, radians } from '../physics/chamber';

export const chamberScale = (6.43 - 3.82) / defaultWD;

export interface ChamberTarget {
  gun?: boolean;
  horizontal?: number;
  center: number;
  middle: number;
  half: number;
  yaw: number;
  pitch: number;
  top: number;
  height: number;
}

export function ease(progress: number) {
  const bounded = Math.max(0, Math.min(1, progress));
  return bounded * bounded * (3 - 2 * bounded);
}

export function approach(
  start: { yaw: number; pitch: number; cy: number },
  range: number, height: number, target: ChamberTarget, progress: number,
) {
  const amount = ease(progress / .84);
  const ratio = 2 * target.half * (target.gun ? 1 : chamberScale) * height / (target.height * range);
  const scale = ratio ** amount;
  const remaining = scale * (1 - amount);
  const turn = target.yaw * radians - start.yaw;
  const offset = (target.top + target.height / 2) / height - .5;
  return {
    yaw: start.yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * amount,
    pitch: start.pitch + (target.pitch * radians - start.pitch) * amount,
    center: target.center * chamberScale * (1 - remaining),
    focus: (start.cy + 1.8) * remaining + (target.gun ? target.middle : -6.43 + target.middle * chamberScale) * (1 - remaining),
    range: range * scale,
    offset: offset * amount,
  };
}
