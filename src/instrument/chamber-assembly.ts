import { point, width } from '../data/teaching-samples/atlas01.ts';
import { et as gridSpec } from '../physics/collection.ts';
import * as THREE from 'three';
import type { AlloyLibrary, AlloyName } from '../visualization/renderer/alloy-materials';
import { annulus, defaultWD, mount, quadrants, radians } from '../physics/chamber.ts';

export function accessories(materials: AlloyLibrary, wd: number, inserted: boolean, mask: number,
  lens: boolean, eds: boolean) {
  const assembly = new THREE.Group();
  function body(shape: THREE.BufferGeometry, finish: AlloyName, x: number, y: number, z = 0) {
    const item = new THREE.Mesh(shape, materials[finish]);
    item.position.set(x, y, z);
    assembly.add(item);
    return item;
  }
  function tube(inner: number, outer: number, length: number, finish: AlloyName,
    start = 0, arc = 2 * Math.PI) {
    const profile = [[inner, 0], [outer, 0], [outer, length], [inner, length], [inner, 0]];
    return body(new THREE.LatheGeometry(profile.map(([radius, axis]) =>
      new THREE.Vector2(radius, axis)), 64, start, arc), finish, 0, 0);
  }
  function sleeve(inner: number, outer: number, length: number, distance: number, finish: AlloyName, cut = false) {
    const part = tube(inner, outer, length, finish, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2);
    part.rotation.z = Math.PI / 2;
    part.position.set(-mount.grid - distance, wd - defaultWD + mount.gridHeight, 0);
  }
  const face = wd - annulus.offset;
  if (inserted) {
    quadrants.forEach(({ start, horizontal }, index) => {
      const finish = mask & (1 << index) ? 'shadow' : horizontal < 0 ? 'brass' : 'water';
      tube(annulus.inner, annulus.outer, annulus.thickness, finish,
        start * Math.PI / 2 + annulus.gap / 2, Math.PI / 2 - annulus.gap).position.y = face;
    });
    tube(annulus.inner, annulus.outer + 0.1, 0.14, 'moly').position.y = face + annulus.thickness;
    tube(annulus.outer, annulus.outer + 0.14, 0.35, 'edge').position.y = face + 0.05;
    tube(annulus.inner, annulus.inner + 0.16, 0.26, 'gold').position.y = face + annulus.thickness;
    for (const sign of [-1, 1]) {
      const support = annulus.offset - annulus.thickness - 0.14;
      body(new THREE.CylinderGeometry(0.19, 0.19, support, 20), 'ceramic', sign * 2.3, wd - support / 2, -2.8);
    }
  }
  if (lens) {
    const level = wd + mount.lensHeight;
    tube(mount.lensBore, mount.lensOuter, 0.4, 'water').position.y = level;
    tube(3.6, 5.1, 0.7, 'shield', Math.PI / 2, Math.PI).position.y = level;
    for (const sign of [-1, 1]) {
      body(new THREE.BoxGeometry(2.15, 0.25, 0.36), 'ceramic', sign * 4.42, level + 0.2, -0.85);
    }
  }
  const sideStart = assembly.children.length;
  const grid = mount.grid, top = wd - defaultWD + mount.gridHeight;
  sleeve(mount.meshRadius, 2.08, 5.6, 0, 'steel', true);
  sleeve(2.08, 2.3, 0.22, 0, 'lip');
  sleeve(2.08, 2.27, 0.18, 4.95, 'edge', true);
  sleeve(2.08, 2.17, 0.1, 0.36, 'brass', true);
  sleeve(0.001, gridSpec.radius, 0.35, gridSpec.depth, 'water');
  sleeve(0.001, 1.3, 3.715, gridSpec.depth + 0.35, 'ceramic', true);
  for (const distance of [1.92, 5.28]) sleeve(1.3, mount.meshRadius, 0.21, distance, 'brass', true);
  for (let wire = -4.5; wire <= 4.5; wire++) {
    const offset = wire * gridSpec.pitch;
    const length = 2 * Math.sqrt(mount.meshRadius ** 2 - offset ** 2);
    body(new THREE.BoxGeometry(gridSpec.wire, length, gridSpec.wire), 'gold', -grid, top, offset);
    body(new THREE.BoxGeometry(gridSpec.wire, gridSpec.wire, length), 'gold', -grid, top + offset);
  }
  const feedthrough = tube(1.5, 1.96, 4.05, 'shield', Math.PI / 2, Math.PI);
  feedthrough.position.set(-grid - 5.6, top, 0);
  feedthrough.rotation.z = Math.PI / 2;
  body(new THREE.CylinderGeometry(1.28, 1.28, 0.12, 48), 'water', -grid - 5.65, top).rotation.z = Math.PI / 2;
  for (let index = 0; index < 6; index++) {
    const dynode = body(new THREE.BoxGeometry(0.16, 1.05, 1.1), 'gold',
      -grid - 6.05 - index * 0.46, top + (index % 2 ? 0.64 : -0.64));
    dynode.rotation.z = index % 2 ? -0.62 : 0.62;
  }
  sleeve(0.001, 1.5, 0.14, 8.60, 'copper');
  sleeve(0.001, 0.68, 1.1, 8.74, 'ceramic');
  sleeve(0.001, 0.3, 0.63, 9.84, 'brass');
  sleeve(0.68, 1.96, 0.18, 9.58, 'steel');
  sleeve(1.96, 2.4, 0.18, 8.36, 'copper');
  sleeve(1.96, 2.64, 0.29, 9.16, 'lip');
  for (let index = 0; index < 10; index++) {
    const azimuth = Math.PI * index / 5;
    body(new THREE.CylinderGeometry(0.145, 0.145, 0.18, 6), 'steel',
      -grid - 8.56, top + 2.54 * Math.cos(azimuth), 2.54 * Math.sin(azimuth)).rotation.z = Math.PI / 2;
  }
  const seal = tube(1.96, 2.8, 0.52, 'iron');
  seal.position.set(-grid - 8.64, top, 0);
  seal.rotation.z = Math.PI / 2;
  for (const part of assembly.children.slice(sideStart)) part.name = 'et';
  const portStart = assembly.children.length;
  if (eds) {
    const angle = mount.edsAngle * radians;
    for (const [inner, outer, length, distance, finish] of [
      [0.001, 0.89, 0.09, 0, 'water'], [0.89, 1.18, 8.6, 0, 'steel'],
      [1.18, 1.27, 0.22, 0, 'lip'], [1.18, 1.24, 0.14, 0.4, 'brass'],
      [1.18, 1.35, 0.22, 2.7, 'edge'], [1.55, 1.68, 0.12, 3.14, 'copper'],
      [1.18, 1.55, 5.6, 3, 'shield'], [1.55, 1.83, 0.32, 7.4, 'lip'],
    ] as const) {
      const part = tube(inner, outer, length, finish);
      const along = mount.edsDistance + distance;
      part.position.set(along * Math.cos(angle), wd - defaultWD + along * Math.sin(angle), 0);
      part.rotation.z = angle - Math.PI / 2;
    }
  }
  const port = tube(1.56, 2.24, 0.8, 'iron');
  const axis = mount.edsAngle * radians;
  port.rotation.z = axis - Math.PI / 2;
  port.position.set(16.85 * Math.cos(axis), wd - defaultWD + 16.85 * Math.sin(axis), 0);
  for (const part of assembly.children.slice(portStart)) part.name = 'eds';
  const base = body(new THREE.BoxGeometry(1.3, 1.2, 6.7), 'shield',
    17.2 * Math.cos(axis), wd - defaultWD + 17.2 * Math.sin(axis), -4.86);
  base.rotation.z = axis;
  base.name = 'support';
  body(new THREE.BoxGeometry(0.6, 1.4, 7), 'shield', -18.9, top, -5.56).name = 'support';
  return assembly;
}

export function sampleStage(alloy: AlloyLibrary, tilt: number, turn: number) {
  const scene = new THREE.Group();
  function mesh(shape: THREE.BufferGeometry, finish: AlloyName, x = 0, y = 0, z = 0) {
    const model = new THREE.Mesh(shape, alloy[finish]);
    model.position.set(x, y, z);
    scene.add(model);
    return model;
  }
  function ring(inner: number, outer: number, bottom: number, height: number, finish: AlloyName) {
    const profile = [[inner,0],[outer,0],[outer,height],[inner,height],[inner,0]];
    mesh(new THREE.LatheGeometry(profile.map(([radius, level]) => new THREE.Vector2(radius, level)), 80),
      finish, 0, bottom);
  }
  const table = new THREE.Group();
  const disk = new THREE.Group();
  scene.add(table);
  table.add(disk);
  table.rotation.z = -tilt * radians;
  disk.rotation.y = -turn * Math.PI / 2;
  mesh(new THREE.BoxGeometry(8.1, 0.44, 6.3), 'shield', 0, -5.75);
  mesh(new THREE.BoxGeometry(7.7, 0.25, 6), 'edge', 0, -5.41);
  for (const side of [-1, 1]) {
    mesh(new THREE.BoxGeometry(7.4, 0.22, 0.7), 'iron', 0, -5.18, side * 2.1);
    mesh(new THREE.BoxGeometry(0.65, 0.24, 5.4), 'lip', side * 2.52, -4.96);
  }
  mesh(new THREE.BoxGeometry(6.35, 0.23, 5.45), 'steel', 0, -4.73);
  ring(1.15, 2.46, -4.62, 0.32, 'iron');
  ring(1.15, 2.1, -4.3, 0.18, 'edge');
  mesh(new THREE.BoxGeometry(2.4, 0.45, 10.2), 'shield', 0, -3.91);
  for (const side of [-1, 1]) {
    const begin = scene.children.length;
    const plane = side * 4.85;
    const yoke = new THREE.Shape();
    yoke.moveTo(-1.2, -4);
    yoke.lineTo(-0.74, 0);
    yoke.absarc(0, 0, 0.74, Math.PI, 0, true);
    yoke.lineTo(1.2, -4);
    yoke.closePath();
    const bore = new THREE.Path();
    bore.absarc(0, 0, 0.44, 0, 2 * Math.PI, false);
    yoke.holes.push(bore);
    mesh(new THREE.ExtrudeGeometry(yoke, {depth: 0.5, bevelEnabled: false}), 'iron', 0, 0, plane - 0.25);
    for (const [radius, length, offset, finish] of [
      [0.42, 1.4, -0.32, 'steel'], [0.62, 0.14, 0.32, 'lip'],
      [0.45, 0.15, 0.44, 'moly'], [0.26, 0.16, 0.55, 'brass'],
    ] as const) {
      mesh(new THREE.CylinderGeometry(radius, radius, length, 40), finish, 0, 0,
        plane + side * offset).rotation.x = Math.PI / 2;
    }
    mesh(new THREE.BoxGeometry(0.27, 1.9, 0.09), 'shield', 0, -2.17, plane + side * 0.26);
    if (side > 0) for (const part of scene.children.slice(begin)) part.name = 'front';
  }
  const start = scene.children.length;
  ring(1, 3.9, -1.2, 0.65, 'steel');
  mesh(new THREE.CylinderGeometry(4.25, 4.25, 0.5, 96), 'edge', 0, -0.3);
  ring(3.9, 4.04, -0.86, 0.16, 'brass');
  ring(3.42, 3.78, -1.36, 0.16, 'iron');
  for (let index = 0; index < 32; index++) {
    const angle = index * Math.PI / 16;
    const tick = mesh(new THREE.BoxGeometry(0.045, 0.014, index % 4 ? 0.22 : 0.49),
      'shadow', 3.87 * Math.sin(angle), -0.045, 3.87 * Math.cos(angle));
    tick.rotation.y = angle;
  }
  mesh(new THREE.BoxGeometry(5, 0.05, 3.75), 'shoe', 0, -0.025);
  // 样品微区独立放大，保留上排四个嵌片与下排剖面。
  for (let i = 0; i < 4; i++)
    mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.02, 48),
      (['shadow', 'iron', 'wire', 'gold'] as const)[i],
      (i - 1.5) * 1.25,
      0.01,
      -0.82,
    );
  const relief = new THREE.PlaneGeometry(5, 1.5, 100, 30);
  const attr = relief.getAttribute('position');
  for (let j = 0; j < attr.count; j++) {
    const x = Math.min(319, Math.round((attr.getX(j) + 2.5) * 64));
    attr.setZ(j, 0.015 + point((Math.round((0.75 - attr.getY(j)) * 64) + 112) * width + x).h * 0.14);
  }
  relief.computeVertexNormals();
  mesh(relief, 'copper', 0, 0.09, 1.05).rotation.x = -Math.PI / 2;
  for (const part of scene.children.slice(start)) disk.add(part);
  return scene;
}
