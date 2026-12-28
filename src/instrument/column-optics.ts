import { collar } from './machining';
import * as THREE from 'three';
import { APERTURE_HOLES } from '@/physics/aperture-optics';
import { computeSelectorOptics, SELECTOR_AXIAL_Y, SELECTOR_DISK_HOLES, SELECTOR_RING_RADIUS } from '@/physics/deflector-selector';
import type { GeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import type { ColumnConfiguration } from './reference-column';

export function buildOpticalInsert(geometry: GeometryHelpers, shell: THREE.Object3D[]) {
  const { group, mesh, barrel, line, vec } = geometry;
  const assembly = group();
  const sleeve = group(assembly);
  const rails = group(assembly);
  for (const side of [-1, 1]) {
    mesh(rails, new THREE.BoxGeometry(0.18, 5, 0.44), 'steel').position.set(side * 2.65, 3.05, -0.88);
    mesh(rails, new THREE.BoxGeometry(0.07, 5, 0.08), 'lip').position.set(side * 2.63, 3.05, -0.66);
  }
  for (const [bottom, top] of [[0.55, 3.04], [3.39, 5.55]]) {
    barrel(sleeve, 2.74, 3.32, bottom, top, 'shield', 'section', 48);
    barrel(sleeve, 2.72, 3.48, bottom, bottom + 0.12, 'lip', 'section', 48);
  }
  // 保留钼片导杆的出口槽，只合拢后侧的屏蔽套。
  const cover = mesh(sleeve,new THREE.CylinderGeometry(3.3,3.3,.36,56,1,true,
    Math.PI/2+.19,Math.PI-.19),'edge');
  cover.position.y=3.215;
  barrel(sleeve,2.75,3.49,2.90,3.04,'steel','section');
  const pairedCoils = (parent: THREE.Group, height: number, size: number, kind: 'align' | 'select' | 'scan' | 'stig') => {
    const carrier = group(parent);
    carrier.position.y = height;
    carrier.scale.set(size, 1, size);
    barrel(carrier, 1.74, 2.08, -0.145, 0.145, 'ceramic', 'ceramic', 36);
    barrel(carrier, 2.08, 2.72, -0.165, 0.165, 'iron', 'section', 36);
    const count = kind === 'stig' ? 8 : 4;
    for (let index = 0; index < count; index++) {
      const angle = 2 * Math.PI * index / count;
      const pole = group(carrier);
      pole.rotation.y = angle;
      if (Math.sin(angle) < -0.001 && kind !== 'stig') shell.push(pole);
      if (kind === 'select') {
        mesh(pole, new THREE.BoxGeometry(0.14, 0.24, 1.24), 'gold').position.x = 1.28;
        mesh(pole, new THREE.BoxGeometry(0.4, 0.095, 0.18), 'brass').position.x = 1.55;
      } else {
        const winding = mesh(pole, new THREE.CylinderGeometry(0.36, 0.36, 0.48, 20),
          kind === 'stig' && index % 2 ? 'brass' : 'wire');
        winding.rotation.z = Math.PI / 2;
        winding.scale.x = 0.38;
        winding.position.x = 1.43;
        mesh(pole, new THREE.BoxGeometry(0.68, 0.12, 0.24), 'shoe').position.x = 1.41;
        mesh(pole, new THREE.BoxGeometry(0.13, 0.21, kind === 'scan' ? 1.12 : 0.62), 'lip').position.x = 1.02;
      }
    }
    return carrier;
  };
  for (const height of [5.24, 4.78]) pairedCoils(assembly, height, 1, 'align');
  for (const height of [1.14, 0.75]) pairedCoils(assembly, height, 1, 'scan');
  pairedCoils(assembly, 0.35, 0.39, 'stig');

  const mechanical = group(assembly);
  const electronic = group(assembly);
  const plateHeight = 3.215;
  function plate(parent: THREE.Group, shape: THREE.Shape, holes: { x: number; z: number; radius: number }[]) {
    for (const hole of holes) {
      const bore = new THREE.Path();
      bore.absarc(hole.x, -hole.z, hole.radius, 0, 2 * Math.PI, true);
      shape.holes.push(bore);
    }
    const solid = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false, curveSegments: 18 });
    solid.rotateX(-Math.PI / 2);
    mesh(parent, solid, 'moly').position.y = plateHeight - 0.045;
  }
  const strip = new THREE.Shape();
  strip.moveTo(-2.4, -0.54).lineTo(2.4, -0.54).lineTo(2.4, 0.54).lineTo(-2.4, 0.54).closePath();
  plate(mechanical, strip, APERTURE_HOLES.map(hole => ({ x: hole.x * 0.5, z: 0, radius: hole.r * 0.47 })));
  for (const side of [-1, 1]) {
    mesh(mechanical, new THREE.BoxGeometry(0.44, 0.27, 0.88), 'steel').position.set(side * 2.38, plateHeight, -0.28);
    mesh(mechanical, new THREE.BoxGeometry(0.28, 0.13, 0.92), 'lip').position.set(side * 2.56, plateHeight, -0.29);
  }
  const pushRod = group(mechanical);
  pushRod.rotation.z = -Math.PI / 2;
  pushRod.position.y = plateHeight;
  mesh(pushRod, new THREE.CylinderGeometry(0.115, 0.115, 2.8, 24), 'steel').position.y = 3.78;
  for (let index = 0; index < 8; index++) {
    barrel(pushRod, 0.12, 0.33, 3.42 + index * 0.13, 3.52 + index * 0.13, 'steel', 'lip', 24);
  }
  barrel(pushRod,.115,.46,3.24,3.55,'steel','section');
  barrel(pushRod,.115,.36,4.39,4.86,'edge','edge');
  mesh(pushRod,new THREE.CylinderGeometry(.42,.39,.18,48),'steel').position.y=4.82;
  collar(geometry,pushRod,.50,4.9,.65,'shield');
  mesh(pushRod,new THREE.CylinderGeometry(.41,.47,.10,48),'brass').position.y=5.59;
  mesh(pushRod,new THREE.CylinderGeometry(.32,.32,.06,48),'steel').position.y=5.67;
  const disk = new THREE.Shape();
  disk.absarc(0, 0, 2.12, 0, 2 * Math.PI, false);
  const radialScale = 0.92 / SELECTOR_RING_RADIUS;
  plate(electronic, disk, SELECTOR_DISK_HOLES.map(hole => ({
    x: hole.x * radialScale, z: hole.z * radialScale, radius: hole.r * 0.58,
  })));
  barrel(electronic, 2.12, 2.76, 3.155, 3.275, 'steel', 'section', 48);
  const deflectors = Array.from({ length: 4 }, () => pairedCoils(electronic, 0, 1, 'select'));
  const heightAt = (height: number) => plateHeight + (height - SELECTOR_AXIAL_Y.yAp) * 0.17;
  const routes = ([3, 4] as const).map(stages => {
    const result = computeSelectorOptics({ stages, diskHole: 1, thick: 45, misalign: 0 });
    const points = result.nodes.slice(1, -2).map(([radius, height]) => vec(radius * radialScale, heightAt(height), 0));
    const trace = line(electronic, [vec(0, 5.55, 0), ...points, vec(0, 0.2, 0)], 0xe06118, 1, true);
    return { stages, trace, heights: result.ys.map(heightAt) };
  });
  const straight = line(mechanical, [vec(0, 5.55, 0), vec(0, 0.2, 0)], 0xe06118, 1, true);
  function configure(configuration: ColumnConfiguration, detail: boolean) {
    sleeve.visible = !detail;
    rails.visible = detail;
    mechanical.visible = configuration === 'mechanical';
    electronic.visible = !mechanical.visible;
    straight.visible = mechanical.visible;
    for (const route of routes) {
      route.trace.visible = route.stages === configuration;
      if (!route.trace.visible) continue;
      deflectors.forEach((carrier, index) => {
        carrier.visible = index < route.heights.length;
        carrier.position.y = route.heights[index] ?? 0;
      });
    }
  }
  function beamRadius(height: number, configuration: ColumnConfiguration) {
    if (configuration === 'mechanical') return 0;
    const points = routes[configuration - 3].trace.geometry.attributes.position;
    for (let index = 1; index < points.count; index++) {
      const upper = points.getY(index - 1);
      const lower = points.getY(index);
      if (height > upper || height < lower) continue;
      return THREE.MathUtils.lerp(points.getX(index - 1), points.getX(index), (upper - height) / (upper - lower));
    }
    return 0;
  }
  function labels(configuration: ColumnConfiguration) {
    if (configuration === 'mechanical') return [];
    return routes[configuration - 3].heights.map((height, index) => ({
      height, text: 'D' + (index + 1),
    }));
  }
  function setBeamVisible(visible: boolean) {
    straight.visible &&= visible;
    for (const route of routes) route.trace.visible &&= visible;
  }
  return { configure, beamRadius, labels, setBeamVisible };
}
