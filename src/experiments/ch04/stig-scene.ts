import * as T from 'three';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { createStageSlot } from '@/visualization/renderer/stage-slot';
import { quadrupole, type stigStudy } from '@/physics/aberration/stig-study';

type View = {
  model: ReturnType<typeof stigStudy>;
  field: boolean;
  isolate: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
};
export type Pin = { x: number; y: number; label: string; color: string };
const pi = Math.PI;
export function createStigScene(host: HTMLElement, fail: () => void, annotate: (pins: Pin[]) => void) {
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.OrthographicCamera(-8, 8, 8, -8, 0.1, 140);
  scene.add(root);
  const { group, mesh, vec, basic, line, barrel, makeArrow, setArrow, syncNight } = createGeometryHelpers(
    root,
    createAlloyLibrary(),
    [],
    [],
    true,
  );
  const beam = group(),
    ring = group();
  const polar = (r: number, t: number, h = 0) => vec(r * Math.cos(t), h, -r * Math.sin(t));
  const up = vec(0, 1, 0);
  const rod = (parent: T.Group, col: number, alpha = 1) =>
    mesh(parent, new T.CylinderGeometry(1, 1, 1, 10), basic(col, alpha));
  function join(o: T.Mesh, a: T.Vector3, b: T.Vector3, width: number) {
    const d = b.clone().sub(a);
    o.position.lerpVectors(a, b, 0.5);
    o.scale.set(width, d.length(), width);
    o.quaternion.setFromUnitVectors(up, d.normalize());
  }
  // An enlarged piece of the caustic. Each generator stays straight across both waists.
  const colors = [0xd46c26, 0x417fd1];
  const rays = Array.from({ length: 32 }, (_, i) => {
    const main = i % 8 === 0;
    const col = main ? colors[(i / 8) % 2] : 0xb67e4c;
    return {
      tube: rod(beam, col, main ? 1 : 0.39),
      hit: mesh(beam, new T.SphereGeometry(main ? 0.105 : 0.058, 12, 10), basic(col)),
    };
  });
  const sheet = basic(0xdb9544, 0.105);
  sheet.side = T.DoubleSide;
  sheet.depthWrite = false;
  const skin = new T.PlaneGeometry(1, 1, 64, 18);
  const surface = mesh(beam, skin, sheet);
  surface.frustumCulled = false;
  const plane = group(beam);
  const glass = basic(0x35a99e, 0.16);
  glass.side = T.DoubleSide;
  glass.depthWrite = false;
  mesh(plane, new T.CircleGeometry(4.1, 96), glass).rotation.x = -pi / 2;
  mesh(plane, new T.TorusGeometry(4.1, 0.032, 8, 96), basic(0x138e82)).rotation.x = pi / 2;
  line(beam, [vec(0, 8, 0), vec(0, -8, 0)], 0x7f918f, 0.6);
  const foci = [...colors].reverse().map((col) => rod(beam, col));
  const center = mesh(beam, new T.SphereGeometry(0.13, 16, 10), basic(0x138e82));
  // Eight radial soft-iron cores, winding collars and a common return yoke.
  barrel(ring, 6.55, 7.28, -0.89, 0.89, 'iron', null);
  barrel(ring, 6.62, 7.2, 0.89, 0.95, 'lip', null);
  barrel(ring, 7.27, 7.32, -0.54, -0.39, 'edge', null);
  barrel(ring, 6.68, 6.77, 0.95, 0.97, 'edge', null);
  barrel(ring, 7.04, 7.11, 0.95, 0.97, 'steel', null);
  const poles = Array.from({ length: 8 }, (_, i) => {
    const t = (i * pi) / 4;
    const p = group(ring);
    p.rotation.y = t;
    const core = group(p);
    core.rotation.z = -pi / 2;
    mesh(core, new T.CylinderGeometry(0.54, 0.54, 2.65, 48), 'shoe').position.y = 5.25;
    mesh(core, new T.CylinderGeometry(0.54, 0.84, 0.79, 48), 'steel').position.y = 3.62;
    mesh(core, new T.CylinderGeometry(0.85, 0.78, 0.14, 48), 'lip').position.y = 3.18;
    for (const h of [4.15, 6.35]) {
      mesh(core, new T.CylinderGeometry(1, 1, 0.14, 48), 'liner').position.y = h;
      mesh(
        core,
        new T.CylinderGeometry(1.015, 1.015, 0.18, 48),
        basic(i % 2 ? 0x407fd3 : 0xd97526),
      ).position.y = h;
    }
    for (let j = 0; j < 12; j++) {
      const turn = mesh(core, new T.TorusGeometry(0.857, 0.084, 10, 48), 'copper');
      turn.rotation.x = pi / 2;
      turn.position.y = 4.31 + j * 0.17;
    }
    const cap = basic(0x787878);
    mesh(core, new T.CylinderGeometry(0.788, 0.788, 0.065, 48), cap).position.y = 3.09;
    return { t, cap };
  });
  const field = group(ring);
  // In the squeeze frame B=(v,u), so the field lines are branches of u²-v²=const.
  for (const r of [0.55, 1.13, 1.68, 2.18, 2.64]) {
    const end = Math.sqrt((3.02 ** 2 - r * r) / 2);
    for (let i = 0; i < 4; i++) {
      line(
        field,
        Array.from({ length: 51 }, (_, j) => {
          const v = end * (j / 25 - 1);
          return vec(Math.hypot(r, v), 0, -v).applyAxisAngle(up, (i * pi) / 2);
        }),
        0x009b8b,
        0.47,
      );
    }
  }
  const arrows = Array.from({ length: 4 }, () => ({
    b: makeArrow(ring, 0x00a997, 0.052, 0.134, 0.26),
    f: makeArrow(ring, 0x487deb, 0.069, 0.175, 0.32),
    dot: mesh(ring, new T.SphereGeometry(0.113, 16, 12), basic(0xe58a24)),
  }));
  let previous: View | undefined;
  let perPixel = 0,
    planeY = 0;
  function draw(v: View) {
    previous = v;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    syncNight();
    const size = Math.max(v.field ? 16.1 : 19.6, ((v.field ? 15.7 : 12.3) * h) / w);
    const p = (v.pitch * pi) / 180;
    camera.position.copy(polar(50 * Math.cos(p), (v.yaw * pi) / 180 - pi / 2, 50 * Math.sin(p)));
    Object.assign(camera, {
      left: (-size * w) / h / 2,
      right: (size * w) / h / 2,
      top: size / 2,
      bottom: -size / 2,
    });
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const pins: Pin[] = [];
    function pin(point: T.Vector3, label: string, color: string) {
      const q = point.clone().project(camera);
      pins.push({
        x: ((q.x + 1) * w) / 2,
        y: ((1 - q.y) * h) / 2,
        label,
        color,
      });
    }
    ring.visible = v.field;
    beam.visible = !v.field;
    if (v.field) {
      const mag = Math.hypot(v.x, v.y);
      const angle = Math.atan2(v.y, v.x) / 2;
      field.visible = mag > 0;
      field.rotation.y = angle;
      for (const { t, cap } of poles) {
        const drive = v.x * Math.sin(2 * t) - v.y * Math.cos(2 * t);
        const sign = Math.abs(drive) < 1e-7 ? '' : drive > 0 ? 'S' : 'N';
        cap.color.set(sign === 'N' ? 0xd35437 : sign ? 0x4277cd : 0x797e82);
        if (v.pitch > 44)
          pin(polar(5.27, t, 1), sign || '·', sign === 'N' ? '#a53519' : sign ? '#265ea5' : '#686759');
      }
      arrows.forEach(({ b, f, dot }, i) => {
        const pos = polar(i % 2 ? 1.32 : 1.92, angle + (i * pi) / 2, 0.04);
        dot.position.copy(pos);
        const { bx, by, fx, fy } = quadrupole(v.x, v.y, pos.x, -pos.z);
        b.group.visible = f.group.visible = !!mag;
        if (mag) {
          const len = 0.42 + 0.0046 * mag * Math.hypot(pos.x, pos.z);
          setArrow(b, pos, vec(bx, 0, -by), len);
          setArrow(f, pos, vec(fx, 0, -fy), len);
        }
      });
    } else {
      const { model: m, z } = v;
      const at = (depth: number, phi: number) => {
        const [x, y] = m.ray(depth, phi);
        return vec(x * 1.08, -3 * depth, -y * 1.08);
      };
      center.visible = !m.r;
      surface.visible = !v.isolate;
      rays.forEach(({ tube, hit }, i) => {
        tube.visible = hit.visible = !v.isolate || i % 16 === (v.isolate - 1) * 8;
        const phi = (i * pi) / 16;
        join(tube, at(-2.6, phi), at(2.6, phi), i % 8 === 0 ? 0.053 : 0.017);
        hit.position.copy(at(z, phi));
      });
      const attr = skin.attributes.position;
      for (let k = 0; k < attr.count; k++) {
        const q = at((Math.floor(k / 65) / 9 - 1) * 2.6, ((k % 65) * pi) / 32);
        attr.setXYZ(k, q.x, q.y, q.z);
      }
      attr.needsUpdate = true;
      plane.position.y = -3 * z;
      planeY = h * (0.5 + (3 * z * Math.cos(p)) / size);
      perPixel = size / (3 * h * Math.cos(p));
      foci.forEach((o, i) => {
        o.visible = !!m.r && !v.isolate;
        const d = i ? m.r : -m.r,
          phi = i ? 0 : pi / 2;
        if (m.r) join(o, at(d, phi), at(d, phi + pi), 0.065);
        if (v.pitch < 46 && m.r > 0.27 && (!v.isolate || v.isolate === i + 1))
          pin(
            vec(0, -3 * d, 0),
            m.theta === 0 ? (i ? 'Y 收拢' : 'X 收拢') : i ? '弱轴收拢' : '强轴收拢',
            i ? '#528bce' : '#cc6927',
          );
      });
      if (v.pitch < 46 && m.r <= 0.27) pin(vec(), m.r ? '焦线相邻' : '共焦', 'var(--teal)');
    }
    annotate(pins);
    slot.render(scene, camera, 0xfaf9f5, 0x171c1e);
  }
  const refresh = () => {
    if (previous) draw(previous);
  };
  const slot = createStageSlot(host, {
    ariaLabel: '像散焦区与八极线圈，可拖动或用方向键旋转',
    onFailure: fail,
    onThemeChange: refresh,
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  return {
    draw,
    drag: (y: number) =>
      !previous?.field && previous && previous.pitch < 48 && Math.abs(y - planeY) < 18 ? perPixel : 0,
    destroy() {
      observer.disconnect();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Line) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      slot.destroy();
    },
  };
}
