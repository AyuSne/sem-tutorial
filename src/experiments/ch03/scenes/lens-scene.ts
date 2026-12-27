// 轴对称电磁透镜三维场景（对应 #lens0 结构、#lens1 磁场、#lens2 单电子、#lens3 聚焦与束斑截面）。
import * as THREE from 'three';
import { type LensFieldDataset, sampleLensField } from '@/physics/lens-field';
import { type RaySample, type RayTraceResult, locateRayTime, traceLensRay } from '@/physics/lens-ray';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { getStageHub } from '@/visualization/renderer/stage-hub';

export interface SceneLabel {
  text: string;
  xy: [number, number];
  side: -1 | 1;
  id: string;
}

export interface VectorTag {
  text: string;
  cls: string;
  xy: [number, number];
}

export interface SliceHit {
  x: number;
  y: number;
  outer: boolean;
}

export interface LensCameraMotion {
  cy: number;
  fov: number;
  pitch: number;
  yaw: number;
  zoom: number;
  spread: number;
}

export interface LensStationState {
  kind: 'lens';
  mode: number;
  I: number;
  V: number;
  sign: 1 | -1;
  probe: number;
  t: number;
  vector: number;
  spread: number;
  labels: boolean;
  cut: boolean;
  bare: boolean;
  flux: boolean;
  pair: boolean;
  part: string;
  preview: string;
  play: boolean;
  particles: boolean;
  slice: boolean;
  sliceLock: boolean;
  z: number;
}

export interface LensCalcOutput {
  focus: number | null;
  peak: number;
  dataset: RayTraceResult;
  pairDataset: RayTraceResult;
  outer: number | null;
}

export interface LensRenderOutput {
  hits: SliceHit[];
  pixels: number;
  labels: SceneLabel[];
  vecTags: VectorTag[];
  w: number;
  h: number;
  now: RaySample | null;
  pairNow: RaySample | null;
}

export interface LensSceneController {
  calc: (s: LensStationState) => LensCalcOutput;
  render: (s: LensStationState, motion: LensCameraMotion) => LensRenderOutput;
}

export function createLensScene(fieldDataset: LensFieldDataset): LensSceneController {
  const PI = Math.PI;
  const tau = PI * 2;
  const { renderer, ensureSize } = getStageHub();
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-20, 20, 15, -15, 0.1, 210);
  const root = new THREE.Group();
  scene.add(root);

  const mats = createAlloyLibrary();
  const all: THREE.Group[] = [];
  const shell: THREE.Object3D[] = [];
  const cut: THREE.Object3D[] = [];
  const { vec, basic, group, mesh, part, barrel, line, clear, makeArrow, setArrow, syncNight } =
    createGeometryHelpers(root, mats, shell, cut);

  function piece(role: 'yoke' | 'pole' | 'wire', s: number): THREE.Group {
    const g = group();
    g.userData = { role, s };
    all.push(g);
    return g;
  }

  for (const s of [1, -1]) {
    const plate = piece('yoke', s);
    const pole = piece('pole', s);
    plate.scale.y = pole.scale.y = s;

    barrel(plate, 5.6, 13.99, 5.2, 6.975, 'iron', 'section', 112);
    barrel(plate, 5.6, 14, 6.975, 7.035, 'lip', 'lip', 112);
    barrel(plate, 11.6, 14, 0.018, 5.17, 'iron', 'section', 112);
    barrel(plate, 11.61, 13.96, 5.165, 5.2, 'shadow', 'shadow', 112);
    barrel(plate, 11.61, 13.92, 0, 0.022, 'edge', 'edge', 112);
    barrel(plate, 13.991, 14.015, 4.64, 4.73, 'edge', 'edge', 112);
    barrel(plate, 13.994, 14.01, 4.78, 4.825, 'lip', 'lip', 112);
    barrel(plate, 13.996, 14.01, 0.22, 0.31, 'edge', 'edge', 112);
    for (const r of [5.72, 6.03, 11.87, 13.7]) {
      barrel(plate, r, r + 0.041, 7.032, 7.044, 'edge', 'edge', 112);
    }

    part(
      pole,
      [
        [2, 1.29],
        [2.067, 1.2],
        [3, 1.2],
        [5.6, 2.89],
        [5.6, 6.99],
        [5.51, 7.035],
        [5.16, 7.035],
        [2.03, 3.1],
        [2, 3.01],
      ],
      'shoe',
      'shoe',
      112
    );
    barrel(pole, 5.53, 5.61, 7, 7.05, 'edge', 'edge', 112);
    barrel(pole, 2.015, 2.95, 1.18, 1.206, 'lip', 'lip', 112);

    for (let j = 0; j < 12; j++) {
      const a = ((j + 0.5) * tau) / 12;
      const g = group(plate);
      g.position.set(12.82 * Math.cos(a), 7.034, 12.82 * Math.sin(a));
      if (g.position.z > 0) shell.push(g);
      for (const [r, hh, y, m, k] of [
        [0.49, 0.026, 0.006, 'edge', 36],
        [0.463, 0.03, 0.012, 'shadow', 36],
        [0.39, 0.052, 0.04, 'iron', 36],
        [0.194, 0.023, 0.073, 'shadow', 6],
      ] as const) {
        mesh(g, new THREE.CylinderGeometry(r, r, hh, k), m).position.y = y;
      }
      mesh(g, new THREE.TorusGeometry(0.37, 0.021, 6, 32), 'lip').rotation.x = PI / 2;
    }
  }

  const winding = piece('wire', 0);
  barrel(winding, 5.9, 11.12, -4.91, 4.91, 'liner', 'liner', 112);
  barrel(winding, 5.84, 5.91, -4.94, 4.94, 'edge', 'edge', 112);
  for (const side of [-1, 1]) {
    barrel(winding, 5.83, 11.19, 4.91 * side - 0.07, 4.91 * side + 0.07, 'edge', 'edge', 112);
    barrel(winding, 5.83, 11.19, 4.91 * side - 0.02, 4.91 * side + 0.02, 'lip', 'lip', 112);
  }
  for (const r of [5.89, 11.105]) {
    for (let j = 0; j < 24; j++) {
      const y = (j - 11.5) * 0.4;
      for (let k = 0; k < 2; k++) {
        const wire = mesh(winding, new THREE.TorusGeometry(r, 0.197, 10, 84, PI), 'wire');
        wire.rotation.x = (k ? 1 : -1) * (PI / 2);
        wire.position.y = y;
        if (k) shell.push(wire);
      }
    }
  }
  for (const [r, d, m] of [
    [0.197, 0.015, 'wire'],
    [0.176, 0.03, 'copper'],
  ] as const) {
    const disk = new THREE.InstancedMesh(new THREE.CircleGeometry(r, 20), mats[m], 576);
    let idx = 0;
    for (const s of [-1, 1]) {
      for (let a = 0; a < 12; a++) {
        for (let j = 0; j < 24; j++) {
          disk.setMatrixAt(
            idx++,
            new THREE.Matrix4().makeTranslation(s * (6 + ((a + 0.5) * 5) / 12), (j - 11.5) * 0.4, d)
          );
        }
      }
    }
    winding.add(disk);
    cut.push(disk);
  }
  for (const s of [1, -1]) {
    for (let j = 0; j < 12; j++) {
      barrel(
        winding,
        6 + (j * 5) / 12,
        6.38 + (j * 5) / 12,
        s * 4.99 - 0.02,
        s * 4.99 + 0.02,
        'wire',
        'wire',
        96
      );
    }
  }

  const axes = group();
  const flux = group();
  const beam = group();
  const dots = group();
  const forces = group();
  line(axes, [vec(0, 19, 0), vec(0, -21, 0)], 0x99a7ae, 0.7);

  const fluxLines: THREE.Line[] = [];
  const guides: [THREE.Mesh, THREE.Vector3][] = [];
  function addGuide(pt: THREE.Vector3, tangent: THREE.Vector3, scale = 1): void {
    const mat = basic(0x007971);
    mat.depthTest = false;
    const arrow = mesh(flux, new THREE.ConeGeometry(0.17 * scale, 0.52 * scale, 14), mat);
    arrow.renderOrder = 6;
    arrow.position.copy(pt);
    guides.push([arrow, tangent.clone().normalize()]);
  }

  fieldDataset.contours.forEach((p, i) => {
    if (i === 13) return;
    const rev = [...p].reverse().map(([r, z]): [number, number] => [r, -z]);
    const loop = p.concat(rev);
    for (const sign of [-1, 1]) {
      const pts = loop.map(([r, z]) => vec(sign * r, -z, 0.13));
      fluxLines.push(line(flux, pts, 0x057e77, 0.92, true));
      if ([0, 2, 4].includes(i) && pts.length > 6) {
        addGuide(pts[2], pts[4].clone().sub(pts[0]), 0.92);
      }
      if ([2, 5, 8].includes(i)) {
        const idx = pts.findIndex((pt) => pt.y < -4.8);
        if (idx > 1 && idx < pts.length - 2) {
          addGuide(pts[idx], pts[idx + 1].clone().sub(pts[idx - 1]), 0.88);
        }
      }
      if ([3, 7, 11].includes(i) && p.length > 6) {
        const half = p.length - 1;
        if (half > 2 && half < pts.length - 2) {
          addGuide(pts[half], pts[half + 2].clone().sub(pts[half - 2]), 0.95);
        }
      }
    }
  });

  let dataset: RayTraceResult | null = null;
  let pairDataset: RayTraceResult | null = null;
  let focus: number | null = null;
  let dir = 1;

  const ball = mesh(root, new THREE.SphereGeometry(0.155, 24, 14), basic(0xe56114));
  const pairBall = mesh(root, new THREE.SphereGeometry(0.13, 20, 12), basic(0x0b968a));
  const focusDot = mesh(root, new THREE.SphereGeometry(0.135, 20, 12), basic(0xb74e13));

  const slice = group();
  const discMat = basic(0x108377, 0.14);
  discMat.side = THREE.DoubleSide;
  const disc = mesh(slice, new THREE.CircleGeometry(4.1, 96), discMat);
  disc.rotation.x = -PI / 2;
  const rim = mesh(slice, new THREE.TorusGeometry(4.1, 0.026, 6, 80), basic(0x128476));
  rim.rotation.x = -PI / 2;

  const marks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.078, 10, 7), basic(0xffffff), 40);
  marks.frustumCulled = false;
  slice.add(marks);
  const colOuter = new THREE.Color(0xd05b12);
  const colInner = new THREE.Color(0x067f77);
  const pin = mesh(root, new THREE.SphereGeometry(0.135, 20, 12), basic(0x057f79));

  let rays: { path: THREE.Vector3[]; ray: RaySample[]; outer: boolean }[] = [];
  let particles: THREE.InstancedMesh | null = null;
  let track: THREE.Line | null = null;
  let pairTrack: THREE.Line | null = null;

  const arrows = [0x08857e, 0xcb5c13, 0x3c64b0].map((col) => makeArrow(forces, col, 0.042, 0.13, 0.36));
  const pairForceArrow = makeArrow(forces, 0x3c64b0, 0.034, 0.105, 0.29);

  function calc(s: LensStationState): LensCalcOutput {
    const I = s.I * s.sign;
    dir = s.sign;
    clear(beam);
    clear(dots);
    rays = [];

    dataset = traceLensRay(fieldDataset, 1.08, I, s.V);
    pairDataset = traceLensRay(fieldDataset, 0.54, I, s.V);
    focus = traceLensRay(fieldDataset, 0.12, I, s.V).focus;

    let outer: number | null = null;
    for (const r of [0.38, 0.76, 1.1, 1.4]) {
      const ray = traceLensRay(fieldDataset, r, I, s.V);
      const a = ray.out;
      if (r === 1.4) outer = ray.focus;
      for (let i = 0; i < 10; i++) {
        const angle = (i * tau) / 10;
        const cs = Math.cos(angle);
        const sn = Math.sin(angle);
        const path = a.map((o) => vec(o.x * cs - o.y * sn, -o.z, o.x * sn + o.y * cs));
        rays.push({ path, ray: a, outer: r > 1.25 });
        line(beam, path, r > 1 ? 0xd05b12 : 0xf28a2d, 0.53);
      }
    }

    particles = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.064, 7, 5),
      basic(0xe9690e),
      rays.length * 4
    );
    particles.frustumCulled = false;
    dots.add(particles);

    const pts = dataset.out.map((o) => vec(o.x, -o.z, o.y));
    track = line(dots, pts, 0xc25115, 0.98);
    line(dots, pts, 0xe06922, 0.32);
    const pairPts = pairDataset.out.map((o) => vec(o.x, -o.z, o.y));
    pairTrack = line(dots, pairPts, 0x0b968a, 0.88);

    focusDot.position.set(0, -(focus || 0), 0);
    for (const [arrow, tangent] of guides) {
      arrow.quaternion.setFromUnitVectors(vec(0, 1, 0), tangent.clone().multiplyScalar(dir));
    }

    return {
      focus,
      peak: sampleLensField(fieldDataset, 0, 0, I)[0],
      dataset,
      pairDataset,
      outer,
    };
  }

  function render(s: LensStationState, motion: LensCameraMotion): LensRenderOutput {
    const [w, h] = ensureSize();
    if (!renderer || !w || !h || !dataset) {
      return { hits: [], pixels: 1, labels: [], vecTags: [], w: 0, h: 0, now: null, pairNow: null };
    }
    syncNight();

    const { pitch, yaw, spread, zoom, cy } = motion;
    const one = s.mode === 2;
    const fieldMode = s.mode === 1;
    const bundle = s.mode === 3;
    const structure = s.mode === 0;

    const range = one
      ? (motion.fov / zoom) * Math.max(1, (1.12 * h) / w)
      : (motion.fov / zoom) * Math.max(1, (1.44 * h) / w);

    cam.top = range / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    cam.position.set(
      88 * Math.sin(yaw) * Math.cos(pitch),
      cy + 88 * Math.sin(pitch),
      88 * Math.cos(pitch) * Math.cos(yaw)
    );
    cam.lookAt(0, cy, 0);
    cam.updateMatrixWorld();

    const project = (pt: THREE.Vector3): [number, number] => {
      const v = pt.clone().project(cam);
      return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
    };

    const full = structure && !s.cut;
    shell.forEach((m) => (m.visible = full));
    cut.forEach((m) => (m.visible = !full));
    for (const g of all) {
      const { role, s: sign } = g.userData as { role: string; s: number };
      g.position.y = sign * spread * (role === 'pole' ? 2.4 : 7.8);
      g.visible = (!one || role === 'pole') && (!s.bare || !structure || role === 'wire');
    }

    const highlightTarget = s.preview || s.part;
    const partMap: Partial<Record<string, string>> = {
      shoe: 'shoe',
      section: 'iron',
      iron: 'iron',
      copper: 'copper',
      wire: 'copper',
    };
    for (const [k, m] of Object.entries(mats)) {
      m.uniforms.selectPart.value = highlightTarget && partMap[k] === highlightTarget ? 1 : 0;
    }

    const showFlux = !!s.I && (fieldMode || (bundle && s.flux) || (one && s.flux));
    flux.visible = showFlux;
    if (showFlux) {
      const alpha = one ? 0.36 : 0.92;
      for (const l of fluxLines) (l.material as THREE.LineBasicMaterial).opacity = alpha;
      for (const [a] of guides) (a.material as THREE.MeshBasicMaterial).opacity = one ? 0.45 : 1;
    }

    axes.visible = !structure;
    pin.visible = fieldMode;
    pin.position.y = -s.probe;
    beam.visible = bundle;
    if (particles) particles.visible = bundle && s.particles;
    focusDot.visible = focus !== null && bundle;
    dots.visible = bundle || one;
    for (const child of dots.children) {
      if (child === particles) continue;
      child.visible = one && (child !== pairTrack || !!s.pair);
    }

    ball.visible = forces.visible = one;
    pairBall.visible = one && !!s.pair;
    pairForceArrow.group.visible = false;

    const rawLabels: [string, THREE.Vector3, -1 | 1, string][] = [];
    const hits: SliceHit[] = [];

    slice.visible = bundle && s.slice;
    if (slice.visible) {
      slice.position.y = -s.z;
      const mat4 = new THREE.Matrix4();
      for (let i = 0; i < rays.length; i++) {
        const { path, outer } = rays[i];
        const u = (17 + s.z) / 0.04;
        const j = Math.floor(u);
        const pos = path[j + 1] ? path[j].clone().lerp(path[j + 1], u - j) : path[j];
        if (!pos) continue;
        marks.setMatrixAt(hits.length, mat4.makeTranslation(pos.x, 0, pos.z));
        marks.setColorAt(hits.length, outer ? colOuter : colInner);
        hits.push({ x: pos.x, y: pos.z, outer });
      }
      marks.count = hits.length;
      marks.instanceMatrix.needsUpdate = true;
      if (marks.instanceColor) marks.instanceColor.needsUpdate = true;
      rawLabels.push(['观察面', vec(3.95, -s.z, 0), 1, '']);
    }

    if (bundle && s.particles && particles) {
      const mat4 = new THREE.Matrix4();
      const totalT = dataset.out[dataset.out.length - 1].t;
      for (let i = 0; i < rays.length; i++) {
        const { path, ray } = rays[i];
        for (let k = 0; k < 4; k++) {
          const t = ((s.t + i * 0.618 + k * 0.25) % 1) * totalT;
          const a = locateRayTime(ray, t);
          const pos = t > ray[ray.length - 1].t ? vec(0, 200, 0) : path[a];
          particles.setMatrixAt(4 * i + k, mat4.makeTranslation(pos.x, pos.y, pos.z));
        }
      }
      particles.instanceMatrix.needsUpdate = true;
    }

    if (structure && s.labels) {
      if (!full && !s.bare) {
        rawLabels.push(
          ['磁轭', vec(-12.75, 4 + spread * 7.8, 0.18), -1, 'iron'],
          ['极靴', vec(3.32, -2.4 - spread * 2.4, 0.15), 1, 'shoe']
        );
      }
      if (!full) rawLabels.push(['励磁线圈', vec(9, 2.4, 0.18), 1, 'copper']);
    }
    if (bundle && focus !== null) rawLabels.push(['近轴焦点', focusDot.position, -1, '']);
    if (fieldMode) rawLabels.push(['探针', pin.position, 1, '']);

    const vecTags: VectorTag[] = [];
    let now: RaySample | null = null;
    let pairNow: RaySample | null = null;

    if (one) {
      const tTarget = s.t * dataset.out[dataset.out.length - 1].t;
      const idx = locateRayTime(dataset.out, tTarget);
      const o = (now = dataset.out[idx]);
      track?.geometry.setDrawRange(0, idx + 1);
      ball.position.set(o.x, -o.z, o.y);

      const vs = [
        vec(o.br * o.ux, -o.bz, o.br * o.uy),
        vec(o.a, -o.d, o.b),
        vec(o.fr * o.ux - o.ft * o.uy, -o.fz, o.fr * o.uy + o.ft * o.ux),
      ];
      const peakB = Math.max(0.02, Math.abs(sampleLensField(fieldDataset, 0, 0, s.I * s.sign)[0]));
      const scaleF = dataset.speed * 1.602176634e-4;
      const lens = [2.75, 1.85, 2.35];
      const names = ['B', 'v', 'F'];
      const cls = ['vb', 'vv', 'vf'];

      arrows.forEach((ar, i) => {
        const mag = vs[i].length();
        let factor = 1;
        if (i === 0) factor = Math.min(1, mag / (peakB * 0.12));
        if (i === 2) factor = Math.min(1, (mag * scaleF) / 45);
        ar.group.visible = (s.vector < 0 || s.vector === i) && mag > 1e-7 && factor > 0.16;
        if (ar.group.visible) {
          const curLen = lens[i] * (0.42 + 0.58 * factor);
          setArrow(ar, ball.position, vs[i], curLen);
          const tip = ball.position.clone().add(vs[i].clone().normalize().multiplyScalar(curLen + 0.28));
          vecTags.push({ text: names[i], cls: cls[i], xy: project(tip) });
        }
      });

      if (s.pair && pairDataset) {
        const pidx = locateRayTime(pairDataset.out, tTarget);
        const po = (pairNow = pairDataset.out[pidx]);
        pairTrack?.geometry.setDrawRange(0, pidx + 1);
        pairBall.position.set(po.x, -po.z, po.y);
        const pf = vec(po.fr * po.ux - po.ft * po.uy, -po.fz, po.fr * po.uy + po.ft * po.ux);
        const mainF = vs[2].length();
        const pairF = pf.length();
        if ((s.vector < 0 || s.vector === 2) && pairF * scaleF > 8 && mainF * scaleF > 8) {
          pairForceArrow.group.visible = true;
          const scaled = Math.max(0.55, Math.min(2.2, lens[2] * (pairF / mainF)));
          setArrow(pairForceArrow, pairBall.position, pf, scaled);
        }
      }
    }

    renderer.render(scene, cam);

    return {
      hits,
      pixels: h / range,
      labels: rawLabels.map(([text, pos, side, id]) => ({ text, xy: project(pos), side, id })),
      vecTags,
      w,
      h,
      now,
      pairNow,
    };
  }

  return { calc, render };
}
