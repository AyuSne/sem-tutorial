import * as THREE from 'three';
import { sources, thermal } from '../physics/source.ts';
import type { GunId } from '../physics/aberration/optical-model.ts';
import type { GeometryHelpers } from '../visualization/renderer/geometry-helpers';
export function cartridge(root: THREE.Group, helpers: GeometryHelpers, id: GunId) {
  const { group, barrel, part, mesh, vec } = helpers;
  const base = group(root),
    guard = group(root),
    extractor = group(root),
    anode = group(root);
  const hot = thermal(id);
  barrel(base, 0.83, 1.48, 1.7, 2.12, 'ceramic');
  barrel(base, 0.04, 0.84, 1.73, 2.15, 'ceramic');
  for (const sign of [-1, 1]) {
    const pin = mesh(base, new THREE.CylinderGeometry(0.091, 0.091, 1.54, 24), 'steel');
    pin.position.set(sign * 0.55, 1.62, 0);
    const collar = mesh(base, new THREE.CylinderGeometry(0.137, 0.137, 0.22, 32), 'brass');
    collar.position.set(sign * 0.55, 0.96, 0);
    if (id === 'lab6') {
      const clamp = mesh(base, new THREE.BoxGeometry(0.45, 0.47, 0.36), 'shadow');
      clamp.position.set(sign * 0.36, 0.68, 0);
    } else {
      const wire = new THREE.CatmullRomCurve3([
        vec(sign * 0.55, 0.95),
        vec(sign * 0.55, 0.68),
        vec(sign * 0.4, 0.55),
        vec(sign * 0.065, hot ? 0.055 : 0.41),
        vec(0, hot ? 0 : 0.41),
      ]);
      mesh(
        base,
        new THREE.TubeGeometry(wire, 48, hot ? 0.042 : 0.033, 16, false),
        hot ? 'wire' : 'steel',
      );
    }
  }
  if (id !== 'tungsten') {
    const crystal = mesh(
      base,
      new THREE.CylinderGeometry(
        id === 'lab6' ? 0.145 : 0.06,
        id === 'lab6' ? 0.145 : 0.06,
        0.57,
        48,
      ),
      id === 'lab6' ? 'liner' : 'moly',
    );
    crystal.position.y = 0.55;
    mesh(
      base,
      new THREE.CylinderGeometry(
        id === 'lab6' ? 0.145 : 0.06,
        id === 'lab6' ? 0.036 : 0.003,
        0.28,
        48,
      ),
      id === 'schottky' ? 'brass' : 'moly',
    ).position.y = 0.14;
    if (id === 'schottky')
      mesh(base, new THREE.CylinderGeometry(0.097, 0.089, 0.21, 32), 'ceramic').position.y = 0.63;
  }
  if (id !== 'cold-feg') {
    const seat = hot ? -0.18 : 0.135,
      hole = hot ? 0.32 : 0.25;
    part(
      guard,
      [
        [hole, seat],
        [hole + 0.06, seat - 0.05],
        [0.91, seat - 0.05],
        [1.17, seat + 0.13],
        [1.17, 1.51],
        [1.32, 1.51],
        [1.32, 1.68],
        [1, 1.68],
        [1, seat + 0.22],
        [0.88, seat + 0.12],
        [hole, seat + 0.12],
      ],
      'steel',
      'section',
    );
    barrel(guard, 1.17, 1.22, 1.36, 1.43, 'lip');
  }
  if (!hot) {
    part(
      extractor,
      [
        [0.21, -0.49],
        [0.28, -0.43],
        [0.68, -0.49],
        [0.98, -0.68],
        [1.72, -0.68],
        [1.72, -0.88],
        [0.42, -0.88],
        [0.21, -0.7],
      ],
      'moly',
      'molyFace',
    );
    barrel(extractor, 1.52, 1.7, -0.68, 0.31, 'ceramic');
  }
  part(
    anode,
    [
      [0.36, -1.58],
      [0.46, -1.72],
      [1.94, -1.72],
      [1.94, -1.35],
      [0.79, -1.35],
      [0.68, -1.22],
      [0.4, -1.22],
      [0.36, -1.28],
    ],
    'moly',
    'molyFace',
  );
  barrel(anode, 1.94, 2.1, -1.64, -1.3, 'lip');
  const labels: [THREE.Group, string, number, number][] = [
    [base, '绝缘座', 1.1, 1.96],
    [base, sources[id].tip, 0, 0.015],
    [anode, '加速阳极', 0.67, -1.4],
  ];
  if (id !== 'cold-feg') labels.push([guard, hot ? '韦内尔特杯' : '抑制极', -1.12, 0.66]);
  if (!hot) labels.push([extractor, '引出极', -0.86, -0.68]);
  return { base, guard, extractor, anode, labels };
}
