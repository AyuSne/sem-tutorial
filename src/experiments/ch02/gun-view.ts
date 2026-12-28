import type { GunId } from '../../physics/aberration/optical-model';

export type Part = 'base' | 'guard' | 'extractor' | 'anode';
export function stations(gun: GunId) {
  const hot = gun === 'tungsten' || gun === 'lab6';
  const steps: { part: Part; label: string; note: string }[] = [
    {
      part: 'base',
      label: '发射端',
      note: hot
        ? '沿中心线，找出面向阳极孔的发射面。'
        : '针尖伸向下方的引出孔，放大观察尖端与孔沿的间隔。',
    },
  ];
  if (gun !== 'cold-feg')
    steps.push({
      part: 'guard',
      label: hot ? '韦内尔特杯' : '抑制极',
      note: hot
        ? '杯口包围发射端，负偏压改变电子离开发射区的条件。'
        : '尖端露出杯口，负偏压限制杆部的杂散发射。',
    });
  if (!hot)
    steps.push({
      part: 'extractor',
      label: '引出极',
      note: '从针尖向下看，第一道孔是引出极孔。引出电压与最终束能要分开看。',
    });
  steps.push({
    part: 'anode',
    label: '加速阳极',
    note: '电子穿过阳极孔后进入镜筒。按沿孔看，可从出口反观发射端。',
  });
  return steps;
}

export const defaultGun = {
  gun: 'tungsten' as GunId,
  yaw: -14,
  pitch: 10,
  section: true,
  zoom: 1,
  expand: 0,
};
export type GunState = typeof defaultGun;

export function gunPose(state: GunState, axial: boolean) {
  return axial ? { ...state, pitch: -89.99, yaw: 0, section: false, zoom: 1, expand: 0 } : state;
}

export function interpolate(from: GunState, to: GunState, t: number) {
  const u = t * t * (3 - 2 * t);
  const mix = (a: number, b: number) => a + (b - a) * u;
  const pitch = mix(from.pitch, to.pitch);
  return {
    gun: to.gun,
    yaw: mix(from.yaw, to.yaw),
    pitch,
    expand: mix(from.expand, to.expand),
    zoom: mix(from.zoom, to.zoom),
    section: pitch > -64 && (from.pitch < -64 ? to.section : to.pitch < -64 ? from.section : to.section),
  };
}
