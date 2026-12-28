import * as T from 'three';
import { getStageHub } from '../../visualization/renderer/stage-hub';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { annulus, mount, radians, quadrants, segments, defaultWD } from '../../physics/chamber';
import { accessories, sampleStage } from '../../instrument/chamber-assembly';
import { channelPose, handover, type Pose } from './channel-motion';
import { replay } from './replay';
import { annotations, frame } from './chamber-camera';
import { atTime, type Path, type Flight } from '../../physics/collection';
import { type Conditions, type trajectories } from '../../physics/chamber-flight';
export type View = Conditions & { yaw: number; pitch: number; zoom: number };
export function chamber(host: HTMLElement, onFailure: () => void) {
  const hub = getStageHub(),
    renderer = hub.renderer;
  if (!renderer) throw Error('WebGL 2 不可用');
  const scene = new T.Scene(),
    alloy = createAlloyLibrary();
  const tableAlloy = createAlloyLibrary();
  const section = { value: false };
  for (const finish of Object.values(tableAlloy)) {
    finish.uniforms.section = section;
    finish.vertexShader = 'varying float sectionDepth;\n' + finish.vertexShader.replace(
      'void main() {', 'void main() { sectionDepth = (modelMatrix * vec4(position, 1.)).z;');
    finish.fragmentShader = 'varying float sectionDepth; uniform bool section;\n' +
      finish.fragmentShader.replace('void main() {', 'void main() { if (section && sectionDepth > 0.) discard;');
  }
  const camera = new T.OrthographicCamera(-19, 19, 10, -10, 0.1, 130);
  const beam = new T.MeshBasicMaterial({ color: 0xc45a20 }),
    se = new T.MeshBasicMaterial({ color: 0x008576 }),
    bse = new T.MeshBasicMaterial({ color: 0xc3450a });
  const notes = annotations(host);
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
    return mesh(new T.TubeGeometry(curve, Math.max(4, points.length), r, 7, false), mat);
  }
  const markers: { marker: T.Mesh; flight: Flight; trail: T.Mesh; guide: T.Mesh }[] = [];
  const ghost = new T.MeshBasicMaterial({ color: 0x596c68, transparent: true, opacity: .25, depthWrite: false });
  const light = new T.MeshBasicMaterial({ color: 0xffb127 });
  const gain = new T.MeshBasicMaterial({ color: 0xa9360c });
  const burst: T.Mesh[] = [];
  const multiplier: Path = [[-15.65, 0, .44]];
  for (let index = 0; index < 6; index++)
    multiplier.push([-16.05 - index * .46, index % 2 ? .64 : -.64, .65]);
  multiplier.push([-18.59, 0, .6]);
  let halo: T.Mesh;
  const photon = new T.MeshBasicMaterial({ color: 0x694bb0 });
  const pulse = new T.MeshBasicMaterial({ color: 0xff8c14 });
  let primary: T.Mesh;
  const previous = new T.Scene();
  const overlay = document.createElement('canvas');
  overlay.className = 'channel-blend';
  overlay.setAttribute('aria-hidden', 'true');
  const context = overlay.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pose: Pose | undefined;
  let origin: Pose | undefined;
  let former: View | undefined;
  let start = 0;
  let fraction = 1;
  let animation = 0;
  function release() {
    cancelAnimationFrame(animation);
    animation = 0;
    fraction = 1;
    origin = former = undefined;
    previous.traverse(node => (node as T.Mesh).geometry?.dispose());
    previous.clear();
    overlay.remove();
    host.style.removeProperty('--note-opacity');
    host.removeAttribute('data-switching');
  }
  function clear() {
    markers.length = burst.length = 0;
    scene.traverse((node) => (node as T.Mesh).geometry?.dispose());
    scene.clear();
  }
  function build({ wd, mode, tilt, turn, mask, inserted, eds }: View, tracks: ReturnType<typeof trajectories>) {
    clear();
    const cut = Math.PI / 2;
    const probes = accessories(alloy, wd, inserted, mask, mode === 1, eds);
    scene.add(probes);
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
    ring(5.42, 7.3, wd + 6.6, 0.31, 'iron', cut, Math.PI);
    ring(5.42, 7.3, wd + 6.2, 0.25, 'brass', cut, Math.PI);
    ring(1.42, 1.7, wd + 2, 1.58, 'liner', cut, Math.PI);
    ring(1.7, 2.06, wd + 2, 0.26, 'copper', cut, Math.PI);
    const frameStart = scene.children.length;
    for (const [horizontal, level] of [[-18.9, wd - defaultWD + mount.gridHeight],
      [17.2 * Math.cos(mount.edsAngle * radians), wd - defaultWD + 17.2 * Math.sin(mount.edsAngle * radians)]]) {
      mesh(new T.BoxGeometry(1.4, 4.6, 0.45), 'iron', horizontal, level, -8.25);
    }
    mesh(new T.BoxGeometry(34.5, 0.85, 1.1), 'iron', -2.3, wd + 1, -8.25);
    mesh(new T.BoxGeometry(1, 0.35, 4.4), 'steel', 0, wd + 1, -6.65);
    for (const [horizontal, level] of [[-18.9, wd - defaultWD + mount.gridHeight],
      [17.2 * Math.cos(mount.edsAngle * radians), wd - defaultWD + 17.2 * Math.sin(mount.edsAngle * radians)]]) {
      mesh(new T.BoxGeometry(0.8, wd + 1 - level, 0.6), 'iron', horizontal, (level + wd + 1) / 2, -8.25);
    }
    for (const part of scene.children.slice(frameStart)) part.name = 'support';
    scene.add(sampleStage(tableAlloy, tilt, turn));
    path(
      [
        [0, wd + 8, 0],
        [0, 0, 0],
      ],
      0.037,
      beam,
    );
    mesh(new T.ConeGeometry(0.18, 0.65, 16), beam, 0, 0.46).rotation.z = Math.PI;
    primary = mesh(new T.SphereGeometry(0.23, 18, 12), pulse);
    halo = mesh(new T.TorusGeometry(0.36, 0.042, 9, 48), pulse);
    if (mode === 0) {
      for (let index = 0; index < 7; index++)
        burst.push(mesh(new T.SphereGeometry(.12, 14, 10), light));
    }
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
      const samples = Array.from({ length: 161 }, (_, index) => atTime(flight, index / 160));
      const curve = new T.CatmullRomCurve3(samples.map(position => new T.Vector3(...position)), false, 'catmullrom');
      curve.getPointAt = (fraction, target) => curve.getPoint(fraction, target);
      const trail = mesh(new T.TubeGeometry(curve, 160, mode === 2 ? .039 : .054, 6, false), material);
      const guide = path(flight.path, .019, ghost)!;
      const marker = mesh(new T.SphereGeometry(mode === 2 ? .135 : .18, 16, 10), material);
      markers.push({ marker, flight, trail, guide });
    }
  }
  let current: ReturnType<typeof trajectories> | undefined;
  let view: View | undefined;
  function draw(v: View, tracks: ReturnType<typeof trajectories>) {
    if (view && pose && v.mode !== view.mode && !reduced.matches && !document.hidden) {
      if (fraction >= .5) {
        release();
        former = view;
        previous.add(...scene.children.slice());
      } else {
        cancelAnimationFrame(animation);
      }
      origin = pose;
      fraction = 0;
      start = performance.now();
      host.setAttribute('data-switching', '');
      animation = requestAnimationFrame(step);
    } else if (origin && view && (view.yaw !== v.yaw || view.pitch !== v.pitch || view.zoom !== v.zoom)) {
      release();
    }
    view = v;
    if (tracks !== current) {
      build(v, tracks);
      current = tracks;
    }
    const overview = v.zoom < 1 || Math.abs(v.yaw) > 38;
    section.value = !overview && v.pitch < -4;
    scene.traverse(part => {
      if (part.name === 'support') part.visible = overview;
      if (part.name === 'et') part.visible = overview || v.mode === 0;
      if (part.name === 'eds') part.visible = overview || v.mode === 3;
      if (part.name === 'front') part.visible = overview;
    });
    project(v);
  }
  function step(now: number) {
    if (!view || !origin) return;
    fraction = reduced.matches || document.hidden ? 1 : Math.min(1, Math.max(0, (now - start) / 720));
    if (fraction === 1) release();
    else animation = requestAnimationFrame(step);
    project(view);
  }
  function project(v: View) {
    const [w, h] = hub.ensureSize();
    if (!w || !h) return;
    const aspect = w / h;
    const destination = { ...frame(v, w, h), yaw: v.yaw, pitch: v.pitch };
    pose = origin ? channelPose(origin, destination, fraction) : destination;
    const { center, middle, half } = pose;
    const { labels: alpha } = handover(fraction);
    if (origin) host.style.setProperty('--note-opacity', String(alpha));
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    const a = pose.yaw * radians,
      b = pose.pitch * radians,
      y = middle;
    camera.position.set(
      50 * Math.sin(a) * Math.cos(b),
      y + 50 * Math.sin(b),
      50 * Math.cos(a) * Math.cos(b),
    );
    camera.position.x += center;
    camera.lookAt(center, y, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const caption = former && fraction < .5 ? former : v;
    if (alpha > 0) notes.draw(caption, camera, w, h);
    labels.forEach((label, index) => {
      const sector = quadrants[index];
      const projected = new T.Vector3(sector.horizontal * 2.5, caption.wd - annulus.offset, sector.depth * 2.5).project(camera);
      label.hidden = caption.mode !== 2 || !caption.inserted || caption.pitch > -15 || Math.abs(caption.yaw) > 35 || Math.abs(projected.x) > .91 || Math.abs(projected.y) > .78 || (w < 510 && caption.zoom < 1);
      label.textContent = segments[index] + (caption.mask & (1 << index) ? ' ×' : '');
      label.style.left = 50 + 50 * projected.x + '%';
      label.style.top = 50 - 50 * projected.y + '%';
    });
    const night = document.body.classList.contains('night');
    renderer!.setClearColor(night ? 0x22292c : 0xf7f6ef, 1);
    se.color.setHex(night ? 0x61d7be : 0x008576);
    bse.color.setHex(night ? 0xff9458 : 0xc3450a);
    beam.color.setHex(night ? 0xffac65 : 0xc45a20);
    animate(phase, true);
  }
  let phase = 1, selected = -1;
  function select(index: number) {
    selected = index;
    animate(phase);
  }
  function animate(progress: number, cameraFrame = false) {
    phase = progress;
    if (origin && !cameraFrame) return;
    if (!view || !primary || canvas.parentElement !== host) return;
    const chosen = current?.flights[selected];
    const { incident, travel, read, light: propagation, gain: multiplication } = replay(progress, chosen);
    const scale = Math.max(1, camera.top * 2 / Math.max(1, canvas.clientHeight) * 23);
    primary.visible = incident < 1;
    primary.position.y = (view.wd + 7) * (1 - incident);
    primary.scale.setScalar(scale);
    halo.visible = false;
    for (const { marker, flight, trail, guide } of markers) {
      const highlight = selected >= 0 && chosen === flight;
      marker.scale.setScalar((highlight ? 1.6 : 1) * scale);
      marker.visible = incident === 1 && read === 0;
      guide.visible = !highlight || travel < 1;
      marker.position.set(...atTime(flight, travel));
      trail.geometry.setDrawRange(0, Math.floor(travel * 160) * 36);
      trail.material = selected < 0 || highlight || view.mode !== 0 ? marker.material : ghost;
      if (highlight && incident === 1 && read === 0) {
        halo.visible = true;
        halo.position.copy(marker.position);
        halo.quaternion.copy(camera.quaternion);
        halo.scale.setScalar(1.15 * scale);
        halo.material = marker.material;
      }
    }
    if (view.mode === 0 && read > 0) {
      const level = view.wd - defaultWD + mount.gridHeight;
      const step = Math.min(6, Math.floor(multiplication * 7));
      const offset = multiplication * 7 - step;
      const start = multiplier[step], finish = multiplier[step+1];
      const count = propagation < 1 ? 3 : step + 1;
      for (const [index, dot] of burst.entries()) {
        dot.visible = index < count;
        dot.material = propagation < 1 ? light : gain;
        if (propagation < 1) {
          const impact = chosen!.path.at(-1)![1];
          dot.position.set(-11.525 - propagation * 4.09,
            impact * (1 - propagation) + level * propagation + (index - 1) * .34 * Math.sin(Math.PI * propagation), .38);
        } else {
          dot.position.set(start[0] + (finish[0]-start[0])*offset, level + start[1] +
            (finish[1]-start[1])*offset + (index - (count-1)*.5)*.108, .76);
        }
        dot.scale.setScalar(scale * (propagation < 1 ? 1.35 : .8));
      }
      halo.visible = true;
      halo.position.copy(burst[0].position);
      halo.material = propagation < 1 ? light : gain;
      halo.quaternion.copy(camera.quaternion);
      halo.scale.setScalar(scale * 1.2);
    } else {
      for (const dot of burst) dot.visible = false;
    }
    const { mix } = handover(fraction);
    if (former && mix < 1) {
      const cut = section.value;
      section.value = former.zoom >= 1 && Math.abs(former.yaw) <= 38 && former.pitch < -4;
      renderer!.render(previous, camera);
      section.value = cut;
      if (mix === 0) {
        overlay.remove();
        return;
      }
      if (context) {
        if (overlay.width !== canvas.width) overlay.width = canvas.width;
        if (overlay.height !== canvas.height) overlay.height = canvas.height;
        context.drawImage(canvas, 0, 0);
        overlay.style.opacity = String(1 - mix);
        if (!overlay.parentElement) host.append(overlay);
      }
    } else overlay.remove();
    renderer!.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    if (view && current) draw(view, current);
  });
  resize.observe(host);
  return {
    draw, animate, select,
    destroy() {
      release();
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost', onFailure);
      canvas.remove();
      labels.forEach(label => label.remove());
      notes.remove();
      clear();
      [beam, se, bse, photon, pulse, ghost, light, gain, ...Object.values(alloy), ...Object.values(tableAlloy)].forEach((m) => m.dispose());
    },
  };
}
