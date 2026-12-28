import * as THREE from 'three';
import { socketRing } from './machining';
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
  // The cathode feedthroughs move with the emitter, including their pin seats.
  for (const sign of [-1, 1]) {
    const bush = group(base);
    bush.position.x = 0.55 * sign;
    barrel(bush, 0.093, 0.185, 2.2, 2.42, 'ceramic', 'ceramic', 32);
    barrel(bush, 0.093, 0.151, 2.41, 2.49, 'brass', 'lip', 32);
    barrel(bush, 0.092, 0.164, 1.32, 1.49, 'ceramic', 'ceramic', 32);
    barrel(bush, 0.091, 0.124, 1.27, 1.33, 'steel', 'section', 32);
  }
  // 台阶座与电极压圈只在装配坐标下建模，局部放大共用同一几何。
  barrel(base, 1.22, 1.54, 1.71, 1.79, 'edge');
  barrel(base, 0.81, 0.91, 2.1, 2.18, 'brass');
  barrel(base, 0.17, 0.81, 2.14, 2.26, 'ceramic');
  barrel(anode, 0.405, 0.645, -1.23, -1.197, 'lip');
  barrel(anode, 1.78, 1.94, -1.36, -1.29, 'edge');
  barrel(anode, 0.48, 0.7, -1.76, -1.71, 'steel');

  barrel(base, 0.83, 1.48, 1.7, 2.12, 'ceramic');
  barrel(base, 0.04, 0.84, 1.73, 2.15, 'ceramic');
  for (const sign of [-1, 1]) {
    const pin = mesh(base, new THREE.CylinderGeometry(0.091, 0.091, 1.79, 24), 'steel');
    pin.position.set(sign * 0.55, 1.745, 0);
    const collar = mesh(base, new THREE.CylinderGeometry(0.137, 0.137, 0.22, 32), 'brass');
    collar.position.set(sign * 0.55, 0.96, 0);
    for (const [y, r, height, material] of [
      [1.64, 0.186, 0.15, 'ceramic'],
      [1.54, 0.14, 0.055, 'brass'],
      [1.09, 0.115, 0.06, 'edge'],
      [0.865, 0.147, 0.04, 'lip'],
      [2.36, 0.126, 0.105, 'steel'],
    ] as const)
      mesh(base, new THREE.CylinderGeometry(r, r, height, 36), material).position.set(sign * 0.55, y, 0);
    if (id === 'lab6') {
      const clamp = mesh(base, new THREE.BoxGeometry(0.45, 0.47, 0.36), 'shadow');
      clamp.position.set(sign * 0.36, 0.68, 0);
    }
  }
  if (id !== 'lab6') {
    const leg = (sign: number) => [
      vec(sign * 0.55, 0.95),
      vec(sign * 0.55, 0.68),
      vec(sign * 0.4, 0.55),
      vec(sign * 0.128, hot ? 0.105 : 0.419),
      vec(sign * 0.055, hot ? 0.022 : 0.41),
    ];
    const wire = new THREE.CatmullRomCurve3([...leg(-1), vec(0, hot ? 0 : 0.41), ...leg(1).reverse()]);
    mesh(
      base,
      new THREE.TubeGeometry(wire, 144, hot ? 0.042 : 0.033, 24, false),
      hot ? 'filament' : 'steel',
    );
  }
  if (id !== 'tungsten') {
    const crystal = mesh(
      base,
      new THREE.CylinderGeometry(id === 'lab6' ? 0.145 : 0.06, id === 'lab6' ? 0.145 : 0.06, 0.57, 48),
      id === 'lab6' ? 'liner' : 'moly',
    );
    crystal.position.y = 0.55;
    mesh(
      base,
      new THREE.CylinderGeometry(id === 'lab6' ? 0.145 : 0.06, id === 'lab6' ? 0.036 : 0.003, 0.28, 48),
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
    barrel(guard, 1.17, 1.198, seat + 0.28, seat + 0.37, 'edge');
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
    barrel(extractor, 0.43, 0.75, -0.922, -0.88, 'edge');
    barrel(extractor, 1.4, 1.75, -0.69, -0.637, 'steel');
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
  barrel(anode, 1.73, 2.12, -1.76, -1.65, 'edge');
  barrel(anode, 1.92, 2.12, -1.65, -1.63, 'steel');
  barrel(anode, 0.55, 0.79, -1.84, -1.75, 'moly');
  barrel(anode, 0.79, 1.68, -1.76, -1.72, 'edge');
  if (!hot) {
    // Insulating carrier bridges the gap between extractor and housing.
    barrel(extractor, 1.7, 2.115, -0.82, -0.59, 'ceramic', 'ceramic');
    barrel(extractor, 1.96, 2.12, -0.88, -0.815, 'shield', 'edge');
    barrel(extractor, 1.68, 1.81, -0.58, -0.51, 'steel');
  }
  const labels: [THREE.Group, string, number, number][] = [
    [base, '绝缘座', 1.1, 1.96],
    [base, sources[id].tip, 0, 0.015],
    [anode, '加速阳极', 0.67, -1.4],
  ];
  if (id !== 'cold-feg') labels.push([guard, hot ? '韦内尔特杯' : '抑制极', -1.12, 0.66]);
  if (!hot) labels.push([extractor, '引出极', -0.86, -0.68]);
  return { base, guard, extractor, anode, labels };
}

// 首页与局部的剖切边、压圈和绝缘座共用同一截面。
export function gunHousing(root: THREE.Group, tools: GeometryHelpers, shell: THREE.Object3D[]) {
  const { barrel, part } = tools;
  // Stepped pressure shell, contact lands and the removable insulating head.
  part(
    root,
    [
      [2.12, -1.8],
      [2.47, -1.8],
      [2.47, -1.53],
      [2.3, -1.32],
      [2.3, 1.2],
      [2.44, 1.43],
      [2.44, 1.73],
      [2.12, 1.73],
    ],
    'shield',
    'section',
  );
  barrel(root, 2.295, 2.338, -1.26, 1.15, 'iron', 'section');
  barrel(root, 2.116, 2.47, 1.735, 1.84, 'edge', 'edge');
  barrel(root, 2.115, 2.45, 1.84, 2.2, 'steel', 'section');
  barrel(root, 1.54, 2.115, 1.74, 2.06, 'shield', 'section');
  barrel(root, 1.62, 2.2, 2.06, 2.21, 'steel', 'section');
  barrel(root, 1.62, 2.64, 2.2, 2.4, 'iron', 'section');
  barrel(root, 2.06, 2.63, -1.99, -1.79, 'iron', 'section');
  barrel(root, 2.45, 2.515, -1.74, -1.68, 'lip');
  barrel(root, 2.43, 2.52, 1.54, 1.61, 'lip');
  barrel(root, 1.46, 1.84, 2.385, 2.465, 'edge');
  barrel(root, 0.855, 1.265, 2.12, 3.07, 'ceramic', 'ceramic');
  for (let i = 0; i < 4; i++) {
    const y = 2.22 + i * 0.194;
    part(
      root,
      [
        [1.25, y],
        [1.64, y - 0.044],
        [1.7, y],
        [1.68, y + 0.054],
        [1.25, y + 0.119],
      ],
      'ceramic',
      'ceramic',
      64,
    );
  }
  barrel(root, 0.83, 1.31, 3.045, 3.135, 'steel', 'section');
  barrel(root, 0.81, 1.13, 3.135, 3.2, 'edge', 'edge');
  socketRing(tools, root, 2.4, 2.24, 12, 0.111, shell);
  socketRing(tools, root, -1.79, 2.55, 10, 0.061, shell);
  // Stay rods bridge matched flange shoulders on the back half of the housing.
  for (let j = 0; j < 6; j++) {
    const angle = ((j + 0.5) * Math.PI) / 3;
    const rod = tools.group(root);
    rod.position.set(2.49 * Math.cos(angle), 0, 2.49 * Math.sin(angle));
    if (rod.position.z > 0) shell.push(rod);
    tools.mesh(rod, new THREE.CylinderGeometry(0.062, 0.062, 4, 20), 'steel').position.y = 0.21;
    for (const y of [-1.54, 1.48]) {
      tools.mesh(rod, new THREE.CylinderGeometry(0.115, 0.115, 0.21, 6), 'edge').position.y = y;
      tools.mesh(rod, new THREE.CylinderGeometry(0.097, 0.097, 0.05, 24), 'lip').position.y = y + 0.12;
    }
  }
}
