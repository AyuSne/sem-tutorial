import * as T from 'three';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { createStageSlot } from '@/visualization/renderer/stage-slot';
import type { study } from './barrier-model';
type Model = ReturnType<typeof study>;
export type Tag = { x: number; y: number; text: string };
export function createBarrierScene(host: HTMLElement, fail: () => void, label: (tags: Tag[]) => void) {
  const root = new T.Group(),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
  scene.add(root);
  const { mesh, vec, group, line, basic, part, syncNight } = createGeometryHelpers(
    root,
    createAlloyLibrary(),
    [],
    [],
    true,
  );
  const metal = group(),
    tip = group(),
    surface = -1,
    scale = 1.24;
  // The upper half-space is an energy diagram, not the physical height of a trajectory.
  mesh(metal, new T.BoxGeometry(6.2, 0.22, 6), 'steel').position.set(-4.1, -3.27, 0);
  mesh(metal, new T.BoxGeometry(6.23, 0.08, 6.03), 'edge').position.set(-4.1, -3.1, 0);
  const lattice = mesh(metal, new T.BoxGeometry(6.2, 3, 6), basic(0x729697, 0.07));
  lattice.position.set(-4.1, -1.53, 0);
  const atom = new T.SphereGeometry(0.36, 24, 14);
  const bead = new T.SphereGeometry(0.096, 14, 10);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 6; k++) {
        mesh(metal, atom, 'moly').position.set(-1.55 - i, -0.52 - j, k - 2.5);
        if ((i * 7 + j * 3 + k) % 3 === 0)
          mesh(metal, bead, basic(0xe58028)).position.set(-1.15 - i, -0.16 - j, k - 2.15);
      }
  tip.rotation.z = -Math.PI / 2;
  part(
    tip,
    [
      [0.001, -7.5],
      [2.4, -7.5],
      [2.4, -6.6],
      [2.22, -6.5],
      [2.22, -6.32],
      [0.85, -2.5],
      [0.63, -1.94],
      [0.4, -1.42],
      [0.23, -1.13],
      [0.13, -1.04],
      [0.001, -1],
    ],
    'moly',
    null,
    96,
  );
  for (let i = 0; i < 3; i++) {
    const ring = mesh(tip, new T.TorusGeometry(2.41, 0.066, 8, 64), 'gold');
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -7.38 + i * 0.26;
  }
  const lines = group();
  for (let i = -3; i <= 3; i++) {
    const pts = Array.from({ length: 70 }, (_, j) => {
      const t = j / 69;
      return vec(-1.13 + 8 * t, -0.13 - Math.abs(i) * (0.08 + t * 0.65), i * (0.085 + 0.9 * t));
    });
    line(lines, pts, 0x048778, 0.45);
  }
  const floor = mesh(root, new T.PlaneGeometry(8, 6), basic(0x678784, 0.07));
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = 3;
  for (let i = -3; i <= 3; i++) line(root, [vec(-7, 0, i), vec(7, 0, i)], 0x5a8584, 0.37);
  const overlay = group();
  const samples = Array.from({ length: 28 }, () =>
    mesh(root, new T.SphereGeometry(0.087, 12, 8), basic(0xd98031)),
  );
  const particle = mesh(root, new T.SphereGeometry(0.184, 28, 18), basic(0xf68c20));
  const halo = mesh(root, new T.TorusGeometry(0.263, 0.034, 8, 36), basic(0x94370d));
  function clear() {
    for (const o of [...overlay.children] as (
      T.Mesh<T.BufferGeometry, T.Material> | T.Line<T.BufferGeometry, T.Material>
    )[]) {
      o.geometry.dispose();
      o.material.dispose();
      overlay.remove(o);
    }
  }
  function profile(m: Model) {
    clear();
    const top = m.curve.map((v, i) => vec(surface + (8 * i) / 300, scale * v, 0));
    const tint = basic(0xd88341, 0.18);
    tint.side = T.DoubleSide;
    tint.depthWrite = false;
    const front = top.map((q) => vec(q.x, Math.max(0, q.y), 2.55));
    const back = front.map((q) => vec(q.x, q.y, -2.55));
    const vertices: number[] = [];
    function quad(a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3) {
      for (const p of [a, b, c, a, c, d]) vertices.push(p.x, p.y, p.z);
    }
    for (let i = 1; i < front.length; i++) {
      const a = front[i - 1],
        b = front[i];
      if (a.y || b.y) {
        quad(a, b, back[i], back[i - 1]);
        quad(a, b, vec(b.x, 0, b.z), vec(a.x, 0, a.z));
      }
    }
    quad(front[0], back[0], vec(surface, 0, -2.55), vec(surface, 0, 2.55));
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    mesh(overlay, geo, tint);
    for (const pts of [front, back]) line(overlay, pts, 0xb34a1d, 0.86);
    const ridge = front.reduce((a, b) => (a.y > b.y ? a : b));
    line(overlay, [vec(ridge.x, ridge.y, -2.55), ridge], 0xb34a1d);
    for (let i = 0; i < 6; i++) {
      const q = front[i * 60];
      if (q.y > 0) line(overlay, [vec(q.x, 0, q.z), q], 0xb34a1d, 0.46);
    }
    if (m.cold && m.transmit) {
      for (let i = -3; i <= 3; i++) {
        line(
          overlay,
          m.wave.map((a, j) =>
            vec(surface + (8 * (m.wall.left + (m.wall.width * j) / 120)) / m.span, 0.94 * a, i * 0.21),
          ),
          0x039a90,
          0.84,
          true,
        );
      }
    } else if (!m.cold) {
      line(
        overlay,
        [vec(-6, scale * m.energy, 0), vec(m.pass ? 7 : surface, scale * m.energy, 0)],
        0xcb6124,
        0.9,
        true,
      );
    }
  }
  let previous: Parameters<typeof draw> | undefined;
  function draw(
    m: Model,
    phase: number,
    yaw: number,
    pitch: number,
    needle: boolean,
    field: number,
    close: boolean,
  ) {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    if (previous?.[0] !== m) profile(m);
    previous = [m, phase, yaw, pitch, needle, field, close];
    syncNight();
    tip.visible = needle;
    metal.visible = !needle;
    lines.visible = needle && field > 0;
    lines.scale.z = 0.65 + field * 0.13;
    const h = Math.max(14, (18 * height) / width) * (close ? 0.73 : 1),
      w = (h * width) / height;
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    const a = (yaw * Math.PI) / 180,
      b = (pitch * Math.PI) / 180;
    const cx = close ? -0.4 : 0,
      cy = close ? 2.6 : 1.4;
    camera.position.set(
      cx + 45 * Math.cos(b) * Math.sin(a),
      cy + 45 * Math.sin(b),
      45 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(cx, cy, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const x = m.pass ? -6 + 12.5 * phase : -6 + 5 * (1 - Math.abs(2 * phase - 1));
    particle.visible = halo.visible = !m.cold;
    particle.position.set(x, m.energy * scale, 0);
    halo.position.copy(particle.position);
    halo.quaternion.copy(camera.quaternion);
    samples.forEach((o, i) => {
      o.visible = i < m.count;
      const t = (phase + i * 0.618) % 1;
      o.position.set(
        -0.86 + t * 7.6,
        (m.wall.peak + 0.06 + (i % 5) * 0.092) * scale,
        Math.sin(i * 7.12) * 2.2,
      );
    });
    const tags: Tag[] = [];
    function add(text: string, p: T.Vector3) {
      const q = p.project(camera);
      if (Math.abs(q.x) < 0.89 && Math.abs(q.y) < 0.91)
        tags.push({ text, x: ((1 + q.x) * width) / 2, y: ((1 - q.y) * height) / 2 });
    }
    if (Math.abs(yaw) < 47 && pitch < 32) {
      add(needle ? '针尖' : '金属', vec(needle ? -3.8 : -4.4, needle ? -1.7 : -3.3, 0));
      add('真空侧', vec(close ? 3.4 : 5, -1.25, 0));
      add(
        '势垒',
        vec(surface + (8 * m.curve.indexOf(Math.max(...m.curve))) / 300, m.wall.peak * scale + 1.32, 0),
      );
    }
    label(tags);
    slot.render(scene, camera, 0xfaf9f5, 0x171c1e);
  }
  function refresh() {
    if (previous) draw(...previous);
  }
  const slot = createStageSlot(host, {
    ariaLabel: '表面与势垒示意，拖动或用方向键旋转',
    onFailure: fail,
    onThemeChange: refresh,
  });
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  return {
    draw,
    destroy() {
      observer.disconnect();
      clear();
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
