import * as THREE from 'three';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { createStageSlot } from '@/visualization/renderer/stage-slot';
import { focusStudy, type FocusSetting } from '@/physics/aberration/focus-study';

export type FocusView = FocusSetting & {
  yaw: number;
  pitch: number;
  close: number;
  ring: number;
  energy: number;
  section: boolean;
};
export type FocusTag = { text: string; x: number; y: number; right: boolean; color: string };

export function createFocusScene(
  host: HTMLElement,
  failure: () => void,
  annotate: (tags: FocusTag[]) => void,
) {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const camera = new THREE.OrthographicCamera(-12, 12, 12, -12, 0.1, 160);
  const alloy = createAlloyLibrary();
  const front: THREE.Object3D[] = [],
    faces: THREE.Object3D[] = [];
  const { group, mesh, part, barrel, line, basic, vec, syncNight } = createGeometryHelpers(
    root,
    alloy,
    front,
    faces,
    true,
  );
  const pi = Math.PI;
  // Schematic cutaway. Only the exit-to-sample region uses the aberration map.
  const body = group();
  body.position.y = 8.6;
  for (const sign of [1, -1]) {
    const half = group(body);
    half.scale.y = sign;
    part(
      half,
      [
        [3.31, 0.63],
        [3.41, 0.54],
        [3.99, 0.54],
        [5.27, 1.45],
        [5.27, 3.32],
        [4.93, 3.32],
        [3.31, 1.94],
      ],
      'shoe',
      'shoe',
      96,
    );
    barrel(half, 3.36, 4, 0.52, 0.57, 'lip', 'lip');
    barrel(half, 5.27, 9.75, 2.55, 3.31, 'iron', 'section');
    barrel(half, 8.98, 9.75, 0.015, 2.55, 'iron', 'section');
    barrel(half, 5.34, 9.8, 3.31, 3.37, 'lip');
    barrel(half, 9.72, 9.79, 0.12, 0.19, 'edge');
    barrel(half, 5.35, 8.9, 2.38, 2.52, 'edge');
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * pi) / 6;
      const screw = group(half);
      screw.position.set(9.3 * Math.cos(a), 3.37, 9.3 * Math.sin(a));
      if (screw.position.z > 0) front.push(screw);
      mesh(screw, new THREE.CylinderGeometry(0.19, 0.19, 0.06, 24), 'steel');
      mesh(screw, new THREE.CylinderGeometry(0.085, 0.085, 0.025, 6), 'shadow').position.y = 0.034;
    }
  }
  barrel(body, 5.36, 8.88, -2.38, 2.38, 'liner');
  for (const side of [1, -1]) {
    for (let j = 0; j < 16; j++) {
      const wire = mesh(body, new THREE.TorusGeometry(5.46, 0.143, 10, 72, pi), 'wire');
      wire.rotation.x = (side * pi) / 2;
      wire.position.y = (j - 7.5) * 0.295;
      if (side > 0) front.push(wire);
    }
  }
  for (const [radius, mat] of [
    [0.14, alloy.wire],
    [0.119, alloy.copper],
  ] as const) {
    const windings = new THREE.InstancedMesh(new THREE.CircleGeometry(radius, 18), mat, 384);
    let k = 0;
    for (const sign of [1, -1])
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 16; j++) {
          windings.setMatrixAt(
            k++,
            new THREE.Matrix4().makeTranslation(
              sign * (5.51 + i * 0.29),
              (j - 7.5) * 0.295,
              radius === 0.14 ? 0.015 : 0.03,
            ),
          );
        }
    body.add(windings);
    faces.push(windings);
  }

  const plane = group();
  const envelope = mesh(plane, new THREE.TorusGeometry(1, 0.014, 8, 80), basic(0x05766f));
  envelope.rotation.x = pi / 2;
  const glass = basic(0x53aca7, 0.16);
  glass.side = THREE.DoubleSide;
  glass.depthWrite = false;
  mesh(plane, new THREE.CircleGeometry(4.45, 100), glass).rotation.x = -pi / 2;
  mesh(plane, new THREE.TorusGeometry(4.45, 0.028, 6, 96), basic(0x168c86)).rotation.x = pi / 2;
  line(root, [vec(0, 14, 0), vec(0, -15, 0)], 0x7b8994, 0.63);
  const up = vec(0, 1, 0);
  // All instances are allocated once. Endpoints, target spots and focal markers
  // share the same signed intersection function, including after axis crossing.
  function family(color: number) {
    const sticks = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), basic(color, 0.85), 48);
    const hits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.087, 10, 8), basic(color), 24);
    const mark = mesh(root, new THREE.SphereGeometry(0.14, 16, 12), basic(color));
    root.add(sticks, hits);
    sticks.frustumCulled = hits.frustumCulled = false;
    return { sticks, hits, mark };
  }
  const sets = [family(0x008f89), family(0xc76123), family(0x477dca), family(0x99816c)];
  const transform = new THREE.Matrix4(),
    rotation = new THREE.Quaternion();
  function segment(
    g: THREE.InstancedMesh,
    i: number,
    start: THREE.Vector3,
    end: THREE.Vector3,
    width: number,
  ) {
    const d = end.clone().sub(start);
    const l = d.length();
    rotation.setFromUnitVectors(up, d.normalize());
    g.setMatrixAt(i, transform.compose(start.clone().lerp(end, 0.5), rotation, vec(width, l, width)));
  }
  let previous: FocusView | undefined;
  let planeY = 0,
    nmPerPixel = 0;
  function planeDrag(y: number) {
    return Math.abs(y - planeY) < 20 ? nmPerPixel : 0;
  }
  function draw(v: FocusView) {
    previous = v;
    syncNight();
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const spherical = v.effect === 'spherical';
    const model = focusStudy(v);
    // Same axial and radial scales throughout a comparison within each mode.
    const start = spherical ? -1400 : -2200,
      end = spherical ? 440 : 2200;
    const factor = spherical ? 648 / model.span : 2400 / Math.max(120, model.span);
    const zScale = 1 + (factor - 1) * v.close;
    const transverse =
      (spherical ? 0.141 : 0.15) * zScale * (1 + v.close * (spherical ? 18 / v.alpha - 0.7 : 0.45));
    const y = (z: number) => 5.15 - (16 * (z * zScale - start)) / (end - start);
    const cy = 1.2 + (y(spherical ? -model.span / 2 : 0) - 1.2) * v.close;
    const size = Math.max(27 - 13 * v.close, ((23 - 11 * v.close) * h) / w);
    const yaw = (v.yaw * pi) / 180,
      pitch = (v.pitch * pi) / 180;
    Object.assign(camera, {
      left: (-size * w) / h / 2,
      right: (size * w) / h / 2,
      top: size / 2,
      bottom: -size / 2,
    });
    camera.position.set(
      60 * Math.sin(yaw) * Math.cos(pitch),
      cy + 60 * Math.sin(pitch),
      60 * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, cy, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const project = (text: string, x: number, height: number, right: boolean, color: string) => {
      const p = vec(x, height, 0).project(camera);
      return { text, x: ((1 + p.x) * w) / 2, y: ((1 - p.y) * h) / 2, right, color };
    };
    front.forEach((o) => (o.visible = !v.section));
    faces.forEach((o) => (o.visible = v.section));
    body.visible = v.close < 0.98;
    plane.position.y = y(v.plane);
    envelope.visible = model.geometricDiameter > 0;
    envelope.scale.setScalar(Math.max(0.001, (transverse * model.geometricDiameter) / 2));
    planeY = project('', 0, plane.position.y, false, '').y;
    nmPerPixel = ((end - start) * size) / (16 * zScale * h * Math.cos(pitch));

    const groups = spherical
      ? [
          [0.25, 0],
          [1, 0],
          [v.ring, 0],
          [0.5, 0],
        ]
      : [
          [1, 0],
          [1, -1],
          [1, 1],
        ];
    sets.forEach(({ sticks, hits, mark }, index) => {
      const params = groups[index];
      sticks.visible = hits.visible = mark.visible = !!params;
      if (!params) return;
      const [rho, energy] = params;
      const selected = spherical ? index === 2 : energy === v.energy;
      const count = selected ? 8 : 6;
      sticks.count = count * 2;
      hits.count = count;
      mark.visible = index !== 3;
      mark.position.y = y(model.focus(rho, energy));
      mark.scale.setScalar(selected ? 1.26 : 0.78);
      (sticks.material as THREE.MeshBasicMaterial).opacity = selected ? 0.94 : index === 3 ? 0.2 : 0.59;
      const at = (z: number) => transverse * model.radial(z, rho, energy);
      const entryZ = start / zScale;
      const endZ = end / zScale;
      for (let i = 0; i < count; i++) {
        const phi = (2 * pi * i) / count;
        const point = (radius: number, height: number) =>
          vec(radius * Math.cos(phi), height, radius * Math.sin(phi));
        const entry = point(2.86 * rho, 13.8);
        const exit = point(at(entryZ), 5.15);
        const last = point(at(endZ), y(endZ));
        const width = selected ? 0.035 : 0.022;
        segment(sticks, 2 * i, entry, exit, width);
        segment(sticks, 2 * i + 1, exit, last, width);
        const pos = point(at(v.plane), plane.position.y);
        hits.setMatrixAt(i, transform.makeTranslation(pos));
      }
      sticks.instanceMatrix.needsUpdate = hits.instanceMatrix.needsUpdate = true;
    });
    const tags: FocusTag[] = [];
    if (Math.abs(v.pitch) < 55 && Math.abs(v.yaw) < 76) {
      const split = (((model.span * zScale * 16) / (end - start)) * h) / size;
      if (split < 12) {
        tags.push(project(model.span ? '焦点相邻' : '焦点重合', 0, y(0), false, 'var(--teal)'));
      } else {
        tags.push(
          project(spherical ? '外圈先聚' : '低能先聚', 0, y(model.focus(1, -1)), false, 'var(--accent)'),
        );
        tags.push(
          project(
            spherical ? '内圈后聚' : '高能后聚',
            0,
            y(model.focus(spherical ? 0.25 : 1, 1)),
            false,
            spherical ? 'var(--teal)' : '#5385cd',
          ),
        );
      }
      tags.push(project('样品面', 4.45, plane.position.y, true, 'var(--teal)'));
    }
    annotate(tags.filter((t) => t.y > 0 && t.y < h));
    slot.render(scene, camera, 0xfaf9f5, 0x171c1e);
  }
  const refresh = () => {
    if (previous) draw(previous);
  };
  const slot = createStageSlot(host, {
    ariaLabel: '物镜半剖与样品面，拖动或用方向键旋转',
    onFailure: failure,
    onThemeChange: refresh,
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  return {
    draw,
    planeDrag,
    destroy() {
      observer.disconnect();
      scene.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      slot.destroy();
    },
  };
}
