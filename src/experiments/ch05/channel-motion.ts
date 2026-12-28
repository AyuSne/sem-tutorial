import { ease } from '../../instrument/chamber-transition';

export type Pose = { center: number; middle: number; half: number; yaw: number; pitch: number };

export function channelPose(from: Pose, to: Pose, fraction: number): Pose {
  const amount = ease(fraction);
  const sweep = ((to.yaw - from.yaw + 540) % 360) - 180;
  const distance = Math.hypot(to.center - from.center, to.middle - from.middle);
  const lift = Math.min(2.6, distance * .14 + Math.abs(to.pitch - from.pitch) * .025);
  return {
    center: from.center + (to.center - from.center) * amount,
    middle: from.middle + (to.middle - from.middle) * amount,
    half: from.half * (to.half / from.half) ** amount + lift * Math.sin(Math.PI * amount),
    yaw: from.yaw + sweep * amount,
    pitch: from.pitch + (to.pitch - from.pitch) * amount,
  };
}

export function handover(fraction: number) {
  return {
    mix: ease((fraction - .27) / .46),
    labels: 1 - ease(fraction / .23) + ease((fraction - .74) / .26),
  };
}
