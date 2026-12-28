import * as T from 'three';
import { getStageHub } from '../../visualization/renderer/stage-hub';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { annulus, mount, radians, quadrants, segments, defaultWD } from '../../physics/chamber';
import { accessories, sampleStage } from '../../instrument/chamber-assembly';
import { atTime, collectorHeight, gridX, type Path, type Flight } from '../../physics/collection';
import { type Conditions, type trajectories } from '../../physics/chamber-flight';
export type View = Conditions & { yaw: number; pitch: number; zoom: number };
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
    const curve = new T.CatmullRomCurve3(points.map((position) => new T.Vector3(...position)), false, 'catmullrom');
    mesh(new T.TubeGeometry(curve, Math.max(4, points.length), r, 7, false), mat);
  }
  const markers: { marker: T.Mesh; flight: Flight }[] = [];
  const photon = new T.MeshBasicMaterial({ color: 0x694bb0 });
  const pulse = new T.MeshBasicMaterial({ color: 0xff8c14 });
  let primary: T.Mesh;
  function clear() {
    markers.length = 0;
    scene.traverse((node) => (node as T.Mesh).geometry?.dispose());
    scene.clear();
  }
  function build({ wd, mode, tilt, turn, mask, inserted, eds }: View, tracks: ReturnType<typeof trajectories>) {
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
    scene.add(sampleStage(alloy, tilt, turn));
    path(
      [
        [0, wd + 8, 0],
        [0, 0, 0],
      ],
      0.037,
      beam,
    );
    mesh(new T.ConeGeometry(0.18, 0.65, 16), beam, 0, 0.46).rotation.z = Math.PI;
    primary = mesh(new T.SphereGeometry(0.18, 14, 10), pulse);
    if (mode === 2 && inserted && tracks.flights.length) {
      const normal = new T.Vector3(...tracks.normal);
      const length = Math.min(3.2, (wd - annulus.offset) * 0.64);
      path([[0, 0, 0], normal.clone().multiplyScalar(length).toArray()], 0.052, se);
      const tip = mesh(new T.ConeGeometry(0.16, 0.48, 16), se);
      tip.position.copy(normal).multiplyScalar(length);
      tip.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), normal);
    }
    for (const flight of tracks.flights) {
      if (flight.path.length < 2) continue;
      const material = mode === 3 ? photon : flight.energy === 4 ? se : bse;
      path(flight.path, mode === 2 ? 0.021 : 0.036, material);
      const marker = mesh(new T.SphereGeometry(mode === 2 ? 0.115 : 0.165, 14, 10), material);
      markers.push({ marker, flight });
    }
  }
  let current: ReturnType<typeof trajectories> | undefined;
  let view: View | undefined;
  function draw(v: View, tracks: ReturnType<typeof trajectories>) {
    view = v;
    if (tracks !== current) {
      build(v, tracks);
      current = tracks;
    }
    const [w, h] = hub.ensureSize();
    if (!w || !h) return;
    const aspect = w / h,
      half = Math.max(
        v.wd * 0.5 + 7.5 + Math.abs(Math.sin((v.pitch * Math.PI) / 180)) * 5,
        22 / aspect,
      ) / v.zoom;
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
    const center = (1 - 1 / v.zoom) * (v.mode === 0 ? -13 : v.mode === 3 ? 7 : 0);
    camera.position.x += center;
    camera.lookAt(center, y, 0);
    camera.updateProjectionMatrix();
    // 默认观察方向在投影端点旁指明当前收集部件。
    const anchor = [
      new T.Vector3(-gridX, v.wd - defaultWD + mount.gridHeight + 2.1, 0),
      new T.Vector3(0, v.wd + collectorHeight + 0.4, 0),
      new T.Vector3(4.9, v.wd - annulus.offset, 0),
      new T.Vector3(8, v.wd - 1.7, 0),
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
    tag.hidden = (v.mode === 3 && !v.eds) || Math.abs(p.y) > 0.8 || v.mode === 2 || Math.abs(v.yaw) > 45 || Math.abs(v.pitch) > 35;
    tag.textContent = ['ET · 收集栅网', 'In-lens · 镜筒内环', 'BSE · 分瓣环', 'EDS · 入射窗'][v.mode];
    tag.style.left = Math.max(18, Math.min(82, 50 + 50 * p.x)) + '%';
    tag.style.top = 50 - 50 * p.y + '%';
    renderer!.setClearColor(0xf0f0ea, 1);
    animate(phase);
  }
  let phase = 1, selected = -1;
  function select(index: number) {
    selected = index;
    animate(phase);
  }
  function animate(progress: number) {
    phase = progress;
    if (!view || !primary || canvas.parentElement !== host) return;
    primary.visible = progress < 0.18;
    primary.position.y = (view.wd + 7) * (1 - progress / 0.18);
    for (const { marker, flight } of markers) {
      const highlight = selected >= 0 && current?.flights[selected] === flight;
      marker.scale.setScalar(highlight ? 1.7 : 1);
      marker.visible = progress >= 0.18;
      marker.material = highlight && progress >= 0.72 && flight.result === '击中闪烁体'
        ? pulse : view.mode === 3 ? photon : flight.energy === 4 ? se : bse;
      marker.position.set(...atTime(flight, Math.min(1, Math.max(0, (progress - 0.18) / 0.54))));
    }
    renderer!.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    if (view && current) draw(view, current);
  });
  resize.observe(host);
  return {
    draw, animate, select,
    destroy() {
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost', onFailure);
      canvas.remove();
      labels.forEach(label => label.remove());
      tag.remove();
      clear();
      [beam, se, bse, photon, pulse, ...Object.values(alloy)].forEach((m) => m.dispose());
    },
  };
}
