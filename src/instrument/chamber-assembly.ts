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
  const face = wd - annulus.offset;
  if (inserted) {
    quadrants.forEach(({ start, horizontal }, index) => {
      const finish = mask & (1 << index) ? 'shadow' : horizontal < 0 ? 'brass' : 'water';
      tube(annulus.inner, annulus.outer, annulus.thickness, finish,
        start * Math.PI / 2 + annulus.gap / 2, Math.PI / 2 - annulus.gap).position.y = face;
    });
    tube(annulus.inner, annulus.outer + 0.1, 0.14, 'moly').position.y = face + annulus.thickness;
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
  const grid = mount.grid, top = wd - defaultWD + mount.gridHeight;
  const et = tube(mount.meshRadius, 2.08, 5.6, 'steel');
  et.rotation.z = Math.PI / 2;
  et.position.set(-grid, top, 0);
  for (const distance of [0, 4.9]) {
    const flange = tube(2.08, 2.3, 0.22, 'lip');
    flange.rotation.z = Math.PI / 2;
    flange.position.set(-grid - distance, top, 0);
  }
  for (const [radius, length, distance, finish] of [[1.64,0.35,1.7,'water'],[1.3,3.7,3.725,'ceramic']] as const) {
    body(new THREE.CylinderGeometry(radius, radius, length, 48), finish, -grid - distance, top).rotation.z = Math.PI / 2;
  }
  for (let wire = -4.5; wire <= 4.5; wire++) {
    const offset = wire * 0.34;
    const length = 2 * Math.sqrt(mount.meshRadius ** 2 - offset ** 2);
    body(new THREE.BoxGeometry(0.025, length, 0.025), 'gold', -grid, top, offset);
    body(new THREE.BoxGeometry(0.025, 0.025, length), 'gold', -grid, top + offset);
  }
  const feedthrough = tube(1.5, 1.96, 4.05, 'shield');
  feedthrough.position.set(-grid - 5.6, top, 0);
  feedthrough.rotation.z = Math.PI / 2;
  const seal = tube(1.96, 2.8, 0.52, 'iron');
  seal.position.set(-grid - 8.64, top, 0);
  seal.rotation.z = Math.PI / 2;
  if (eds) {
    const angle = mount.edsAngle * radians;
    for (const [inner, outer, length, distance, finish] of [
      [0.001, 0.89, 0.09, 0, 'shadow'], [0.89, 1.18, 8.6, 0, 'steel'],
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
  const base = body(new THREE.BoxGeometry(1.3, 1.2, 6.7), 'shield',
    17.2 * Math.cos(axis), wd - defaultWD + 17.2 * Math.sin(axis), -4.86);
  base.rotation.z = axis;
  body(new THREE.BoxGeometry(0.6, 1.4, 7), 'shield', -18.9, top, -5.56);
  return assembly;
}
