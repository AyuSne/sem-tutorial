import * as T from 'three';
import { getStageHub } from '../../visualization/renderer/stage-hub';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { annulus, mount, radians, quadrants, segments, defaultWD } from '../../physics/chamber';
import { openDirection } from '../../physics/segmented-bse';
import { accessories } from '../../instrument/chamber-assembly';
import { sidePath, lensPath, collectorHeight, gridX, type Path } from '../../physics/collection';
import { point, width } from '../../data/teaching-samples/atlas01';
export type View = { wd: number; mode: number; bias: number; yaw: number; pitch: number; tilt: number; turn: number; mask: number; inserted: boolean; eds: boolean; probe: number };
export function chamber(host: HTMLElement, onFailure: () => void) {
  const hub = getStageHub(),
    renderer = hub.renderer;
  if (!renderer) throw Error('WebGL 2 不可用');
  const scene = new T.Scene(),
    alloy = createAlloyLibrary();
  const camera = new T.OrthographicCamera(-19, 19, 10, -10, 0.1, 130);
  const beam = new T.MeshBasicMaterial({ color: 0xc45a20 }),
    se = new T.MeshBasicMaterial({ color: 0x008576 }),
    bse = new T.MeshBasicMaterial({ color: 0xa43f15 });
  const tag = document.createElement('span');
  tag.className = 'l5-tag';
  host.append(tag);
  const labels = segments.map(name => {
    const label = document.createElement('span');
    label.className = 'l5-tag';
    label.textContent = name;
    host.append(label);
    return label;
  });
  const canvas = hub.canvas;
  canvas.setAttribute('aria-label', '样品室参考剖面，可拖动或使用方向键旋转');
  host.append(canvas);
  canvas.addEventListener('webglcontextlost', onFailure);
  function mesh(g: T.BufferGeometry, mat: AlloyName | T.Material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(g, typeof mat === 'string' ? alloy[mat] : mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }
  function ring(
    r: number,
    R: number,
    y: number,
    t: number,
    mat: AlloyName,
    start = 0,
    len = Math.PI * 2,
  ) {
    const cross = [
      [r, y],
      [R - 0.06, y],
      [R, y + 0.06],
      [R, y + t],
      [r, y + t],
      [r, y],
    ].map(([x, h]) => new T.Vector2(x, h));
    return mesh(new T.LatheGeometry(cross, 96, start, len), mat);
  }
  function path(points: Path, r: number, mat: T.Material) {
    if (points.length < 2) return;
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    mesh(new T.TubeGeometry(curve, Math.max(4, points.length), r, 7, false), mat);
  }
  function clear() {
    scene.traverse((node) => (node as T.Mesh).geometry?.dispose());
    scene.clear();
  }
  function build({ wd, mode, bias, tilt, turn, mask, inserted, eds, probe }: View) {
    clear();
    const cut = Math.PI / 2;
    scene.add(accessories(alloy, wd, inserted, mask, mode === 1, eds));
    const profile = [
      [mount.poleBore, 0],
      [4.7, 0],
      [5, 0.3],
      [7.4, 4.2],
      [7.4, 7],
      [5.4, 7],
      [5.4, 4.4],
      [2, 2.1],
      [mount.poleBore, 2],
      [mount.poleBore, 0],
    ];
    mesh(
      new T.LatheGeometry(
        profile.map(([x, h]) => new T.Vector2(x, h)),
        96,
        cut,
        Math.PI,
      ),
      'shoe',
      0,
      wd,
    );
    ring(1.42, 4.6, wd - 0.24, 0.24, 'edge', cut, Math.PI);
    for (const [horizontal, level] of [[-18.9, wd - defaultWD + mount.gridHeight],
      [17.2 * Math.cos(mount.edsAngle * radians), wd - defaultWD + 17.2 * Math.sin(mount.edsAngle * radians)]]) {
      mesh(new T.BoxGeometry(1.4, 4.6, 0.45), 'iron', horizontal, level, -8.25);
    }
    mesh(new T.BoxGeometry(34.5, 0.35, 1.1), 'iron', -2.3, wd + 1, -8.25);
    mesh(new T.BoxGeometry(1, 0.35, 4.4), 'steel', 0, wd + 1, -6.65);
    for (const [horizontal, level] of [[-18.9, wd - defaultWD + mount.gridHeight],
      [17.2 * Math.cos(mount.edsAngle * radians), wd - defaultWD + 17.2 * Math.sin(mount.edsAngle * radians)]]) {
      mesh(new T.BoxGeometry(0.8, wd + 1 - level, 0.6), 'iron', horizontal, (level + wd + 1) / 2, -8.25);
    }
    const table = new T.Group();
    const disk = new T.Group();
    scene.add(table);
    table.add(disk);
    table.rotation.z = -tilt * radians;
    disk.rotation.y = -turn * Math.PI / 2;
    ring(1.05, 1.8, -5.2, 1.45, 'iron');
    mesh(new T.BoxGeometry(0.8, 0.46, 7.2), 'shield', 0, -4, 0);
    mesh(new T.BoxGeometry(5.8, 0.34, 4.8), 'steel', 0, -5.35);
    mesh(new T.BoxGeometry(6.8, 0.45, 5.5), 'shield', 0, -5.75);
    for (const sign of [-1,1]) {
      mesh(new T.BoxGeometry(0.68, 4.2, 0.42), 'iron', 0, -2.1, sign * 4.72);
      mesh(new T.CylinderGeometry(0.48, 0.48, 1.35, 24), 'lip', 0, 0, sign * 4.45).rotation.x = Math.PI / 2;
      mesh(new T.BoxGeometry(0.6, 0.42, 3.2), 'iron', 0, -4, sign * 3.15);
    }
    const start = scene.children.length;
    ring(1, 3.9, -1.2, 0.65, 'steel');
    mesh(new T.CylinderGeometry(4.25, 4.25, 0.5, 96), 'edge', 0, -0.3);
    mesh(new T.BoxGeometry(5, 0.05, 3.75), 'shoe', 0, -0.025);
    // 样品微区独立放大，保留上排四个嵌片与下排剖面。
    for (let i = 0; i < 4; i++)
      mesh(
        new T.CylinderGeometry(0.45, 0.45, 0.02, 48),
        (['shadow', 'iron', 'wire', 'gold'] as const)[i],
        (i - 1.5) * 1.25,
        0.01,
        -0.82,
      );
    const relief = new T.PlaneGeometry(5, 1.5, 100, 30);
    const attr = relief.getAttribute('position');
    for (let j = 0; j < attr.count; j++) {
      const x = Math.min(319, Math.round((attr.getX(j) + 2.5) * 64));
      attr.setZ(j, 0.015 + point((Math.round((0.75 - attr.getY(j)) * 64) + 112) * width + x).h * 0.14);
    }
    relief.computeVertexNormals();
    mesh(relief, 'copper', 0, 0.09, 1.05).rotation.x = -Math.PI / 2;
    for (const part of scene.children.slice(start)) disk.add(part);
    path(
      [
        [0, wd + 8, 0],
        [0, 0, 0],
      ],
      0.037,
      beam,
    );
    mesh(new T.ConeGeometry(0.18, 0.65, 16), beam, 0, 0.46).rotation.z = Math.PI;
    if (tilt !== 0) return;
    if (mode === 0) {
      for (const a of [0.5, 0.75, 1, 1.25]) path(sidePath(bias, a, wd), 0.04, se);
      path(sidePath(bias, 0.23, wd, 15000), 0.035, bse);
    } else if (mode === 1) {
      for (let i = 0; i < 3; i++) path(lensPath(wd, i * 2.094), 0.033, se);
    } else if (inserted) {
      const surface = point(probe);
      const rotation = turn * Math.PI / 2;
      const normal = new T.Vector3(
        surface.nx * Math.cos(rotation) - surface.ny * Math.sin(rotation),
        surface.nz, surface.nx * Math.sin(rotation) + surface.ny * Math.cos(rotation));
      const length = Math.min(3.2, (wd - annulus.offset) * 0.64);
      path([[0, 0, 0], normal.clone().multiplyScalar(length).toArray()], 0.057, se);
      const tip = mesh(new T.ConeGeometry(0.16, 0.48, 16), se);
      tip.position.copy(normal).multiplyScalar(length);
      tip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), normal);
      for (let i = 0; i < 16; i++) {
        const phi = ((i + 0.5) * Math.PI) / 8,
          r = i % 2 ? 4.7 : 2.3;
        const sector = quadrants.findIndex(({ horizontal, depth }) => horizontal === Math.sign(Math.cos(phi)) && depth === Math.sign(Math.sin(phi)));
        if (mask & (1 << sector) || !openDirection(surface, wd, r, phi, turn)) continue;
        path(
          [
            [0, 0, 0],
            [r * Math.cos(phi), wd - annulus.offset, r * Math.sin(phi)],
          ],
          0.028,
          bse,
        );
      }
    }
  }
  let key = '',
    view: View | undefined;
  function draw(v: View) {
    view = v;
    const next = [v.wd, v.mode, v.bias, v.turn, v.tilt, v.mask, v.inserted, v.eds, v.probe].join('/');
    if (key !== next) {
      build(v);
      key = next;
    }
    const [w, h] = hub.ensureSize();
    if (!w || !h) return;
    const aspect = w / h,
      half = Math.max(
        v.wd * 0.5 + 7.5 + Math.abs(Math.sin((v.pitch * Math.PI) / 180)) * 5,
        22 / aspect,
      );
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    const a = (v.yaw * Math.PI) / 180,
      b = (v.pitch * Math.PI) / 180,
      y = v.wd * 0.5 + 0.7;
    camera.position.set(
      50 * Math.sin(a) * Math.cos(b),
      y + 50 * Math.sin(b),
      50 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    // 默认观察方向在投影端点旁指明当前收集部件。
    const anchor = [
      new T.Vector3(-gridX, v.wd - defaultWD + mount.gridHeight + 2.1, 0),
      new T.Vector3(0, v.wd + collectorHeight + 0.4, 0),
      new T.Vector3(4.9, v.wd - annulus.offset, 0),
    ][v.mode];
    camera.updateMatrixWorld();
    const p = anchor.project(camera);
    labels.forEach((label, index) => {
      const sector = quadrants[index];
      const projected = new T.Vector3(sector.horizontal * 2.5, v.wd - annulus.offset, sector.depth * 2.5).project(camera);
      label.hidden = v.mode !== 2 || !v.inserted || v.pitch > -15 || Math.abs(v.yaw) > 35 || w < 520;
      label.textContent = segments[index] + (v.mask & (1 << index) ? ' ×' : '');
      label.style.left = 50 + 50 * projected.x + '%';
      label.style.top = 50 - 50 * projected.y + '%';
    });
    tag.hidden = v.mode === 2 || Math.abs(v.yaw) > 45 || Math.abs(v.pitch) > 35;
    tag.textContent = ['ET · 收集栅网', 'In-lens · 镜筒内环', 'BSE · 分瓣环'][v.mode];
    tag.style.left = Math.max(18, Math.min(82, 50 + 50 * p.x)) + '%';
    tag.style.top = 50 - 50 * p.y + '%';
    renderer!.setClearColor(0xf0f0ea, 1);
    renderer!.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    if (view) draw(view);
  });
  resize.observe(host);
  return {
    draw,
    destroy() {
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost', onFailure);
      canvas.remove();
      labels.forEach(label => label.remove());
      tag.remove();
      clear();
      [beam, se, bse, ...Object.values(alloy)].forEach((m) => m.dispose());
    },
  };
}
