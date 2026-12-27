import * as T from 'three';
import { getStageHub } from '../../visualization/renderer/stage-hub';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { annulus } from '../../physics/detector-response';
import { sidePath, lensPath, collectorHeight, gridX, type Path } from '../../physics/collection';
import { point, width } from '../../data/teaching-samples/atlas01';
export type View = { wd: number; mode: number; bias: number; yaw: number; pitch: number };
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
    scene.children.forEach((m) => (m as T.Mesh).geometry.dispose());
    scene.clear();
  }
  function build({ wd, mode, bias }: View) {
    clear();
    const cut = Math.PI / 2;
    // 绝缘支架连到极靴背侧，保留轴向通孔。
    for (const side of [-1, 1]) {
      mesh(new T.CylinderGeometry(0.18, 0.18, 0.89, 24), 'ceramic', side * 2.3, wd - 0.445, -2.8);
      mesh(
        new T.BoxGeometry(2.15, 0.25, 0.36),
        'ceramic',
        side * 4.42,
        wd + collectorHeight + 0.2,
        -0.85,
      );
    }
    const profile = [
      [1.4, 0],
      [4.7, 0],
      [5, 0.3],
      [7.4, 4.2],
      [7.4, 7],
      [5.4, 7],
      [5.4, 4.4],
      [2, 2.1],
      [1.4, 2],
      [1.4, 0],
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
    ring(0.11, 3.5, wd + collectorHeight, 0.4, mode === 1 ? 'water' : 'brass');
    ring(3.6, 5.1, wd + collectorHeight, 0.7, 'shield', cut, Math.PI);
    for (let i = 0; i < 4; i++)
      ring(
        annulus.inner,
        annulus.outer,
        wd - annulus.offset,
        0.31,
        mode === 2 ? (i < 2 ? 'water' : 'brass') : 'moly',
        (Math.PI * i) / 2 + 0.012,
        Math.PI / 2 - 0.024,
      );
    ring(1, 4, -1.75, 1.22, 'steel');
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
    const sleeve = ring(1.25, 1.55, 0, 4.6, 'shield');
    sleeve.rotation.z = -1.2;
    sleeve.position.set(10.9, 3.96, -1);
    const relief = new T.PlaneGeometry(5, 1.5, 100, 30);
    const attr = relief.getAttribute('position');
    for (let j = 0; j < attr.count; j++) {
      const x = Math.min(319, Math.round((attr.getX(j) + 2.5) * 64));
      attr.setZ(j, 0.015 + point((Math.round((0.75 - attr.getY(j)) * 64) + 112) * width + x).h * 0.14);
    }
    relief.computeVertexNormals();
    mesh(relief, 'copper', 0, 0.09, 1.05).rotation.x = -Math.PI / 2;
    const et = ring(1.65, 2.08, 0, 4.5, 'steel');
    et.rotation.z = Math.PI / 2;
    et.position.set(-gridX, 2.2, 0);
    mesh(new T.CylinderGeometry(1.64, 1.64, 0.35, 64), 'water', -11.7, 2.2).rotation.z = Math.PI / 2;
    mesh(new T.CylinderGeometry(1.3, 1.3, 3.6, 64), 'ceramic', -13.7, 2.2).rotation.z = Math.PI / 2;
    for (let i = -4; i <= 4; i++) {
      const len = 2 * Math.sqrt(1.65 ** 2 - (i * 0.34) ** 2);
      mesh(new T.BoxGeometry(0.045, len, 0.046), 'gold', -10, 2.2, i * 0.34);
      mesh(new T.BoxGeometry(0.045, 0.046, len), 'gold', -10, 2.2 + i * 0.34);
    }
    const sdd = mesh(new T.CylinderGeometry(1.18, 1.18, 6, 48), 'steel', 11, 4, -1);
    sdd.rotation.z = -1.2;
    const window = mesh(
      new T.CylinderGeometry(0.89, 0.89, 0.09, 48),
      'shadow',
      11 - 3.045 * Math.sin(1.2),
      4 - 3.045 * Math.cos(1.2),
      -1,
    );
    window.rotation.z = -1.2;
    path(
      [
        [0, wd + 8, 0],
        [0, 0, 0],
      ],
      0.037,
      beam,
    );
    mesh(new T.ConeGeometry(0.18, 0.65, 16), beam, 0, 0.46).rotation.z = Math.PI;
    if (mode === 0) {
      for (const a of [0.5, 0.75, 1, 1.25]) path(sidePath(bias, a, wd), 0.04, se);
      path(sidePath(bias, 0.23, wd, 15000), 0.035, bse);
    } else if (mode === 1) {
      for (let i = 0; i < 3; i++) path(lensPath(wd, i * 2.094), 0.033, se);
    } else {
      for (let i = 0; i < 16; i++) {
        const phi = ((i + 0.5) * Math.PI) / 8,
          r = i % 2 ? 4.7 : 2.3;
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
    const next = [v.wd, v.mode, v.bias].join('/');
    if (key !== next) {
      build(v);
      key = next;
    }
    const [w, h] = hub.ensureSize();
    if (!w || !h) return;
    const aspect = w / h,
      half = Math.max(
        v.wd * 0.5 + 6.5 + Math.abs(Math.sin((v.pitch * Math.PI) / 180)) * 5,
        16.8 / aspect,
      );
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    const a = (v.yaw * Math.PI) / 180,
      b = (v.pitch * Math.PI) / 180,
      y = v.wd * 0.5 + 2.7;
    camera.position.set(
      50 * Math.sin(a) * Math.cos(b),
      y + 50 * Math.sin(b),
      50 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    // 默认观察方向在投影端点旁指明当前收集部件。
    const anchor = [
      new T.Vector3(-12, 4.3, 0),
      new T.Vector3(0, v.wd + collectorHeight + 0.4, 0),
      new T.Vector3(4.9, v.wd - annulus.offset, 0),
    ][v.mode];
    camera.updateMatrixWorld();
    const p = anchor.project(camera);
    tag.hidden = Math.abs(v.yaw) > 45 || Math.abs(v.pitch) > 35;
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
      tag.remove();
      clear();
      [beam, se, bse, ...Object.values(alloy)].forEach((m) => m.dispose());
    },
  };
}
