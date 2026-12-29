// 三级与四级电子束偏转选孔 + 环形六孔钼光阑盘 + 有限束径厚板截断三维场景。
import { createBoreSection } from './bore-section';
import * as THREE from 'three';
import {
  SELECTOR_AXIAL_Y,
  SELECTOR_DISK_HOLES,
  SELECTOR_RING_RADIUS,
  type SelectorOpticsResult,
  computeSelectorOptics,
} from '@/physics/deflector-selector';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { getStageHub } from '@/visualization/renderer/stage-hub';
import type { LensCameraMotion, SceneLabel } from './lens-scene';

export interface SelectorStationState {
  kind: 'selector';
  detail: '' | 'bore';
  mode: number;
  stages: 2 | 3 | 4;
  diskHole: number;
  thick: number;
  misalign: number;
  cut: boolean;
  labels: boolean;
  spread: number;
  part: string;
  preview: string;
  play: boolean;
  particles: boolean;
  t: number;
}

export interface SelectorRenderOutput {
  labels: SceneLabel[];
  w: number;
  h: number;
  pixels: number;
  metrics: SelectorOpticsResult | null;
}

export interface SelectorSceneController {
  render: (s: SelectorStationState, motion: LensCameraMotion) => SelectorRenderOutput;
}

export function createSelectorScene(): SelectorSceneController {
  const PI = Math.PI;
  const tau = PI * 2;
  const { renderer, ensureSize } = getStageHub();
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-20, 20, 15, -15, 0.1, 220);
  const root = new THREE.Group();
  scene.add(root);

  const mats = createAlloyLibrary();
  const shell: THREE.Object3D[] = [];
  const cut: THREE.Object3D[] = [];
  const { vec, basic, group, mesh, part, barrel, line, clear, makeArrow, setArrow, syncNight } = createGeometryHelpers(
    root,
    mats,
    shell,
    cut,
    true
  );

  const detailRoot = new THREE.Group();
  scene.add(detailRoot);
  const bore = createBoreSection(createGeometryHelpers(detailRoot, mats, shell, cut, true));

  const { yAp, yObj } = SELECTOR_AXIAL_Y;

  const outerShell = group();
  barrel(outerShell, 6.0, 6.6, -10.2, 10.2, 'shield', 'section', 84);
  barrel(outerShell, 5.8, 6.85, 9.7, 10.25, 'iron', 'section', 84);
  barrel(outerShell, 5.8, 6.85, -10.25, -9.7, 'iron', 'section', 84);

  const objTop = group();
  objTop.position.y = yObj;
  part(
    objTop,
    [
      [1.25, -0.95],
      [1.38, -1.05],
      [2.4, -1.05],
      [4.6, -0.15],
      [4.6, 0.6],
      [3.9, 0.6],
      [1.25, -0.2],
    ],
    'shoe',
    'shoe',
    84
  );

  function buildDeflector(tag: string): THREE.Group {
    const g = group();
    barrel(g, 4.35, 4.9, -0.78, 0.78, 'ceramic', 'ceramic', 64);
    barrel(g, 4.9, 5.35, -0.82, 0.82, 'iron', 'section', 64);
    for (const y of [-.79, .79]) barrel(g, 4.88, 5.4, y-.05, y+.05, 'lip');
    for (let q = 0; q < 8; q++) {
      const a = (q * tau) / 8;
      const pg = group(g);
      pg.rotation.y = a;
      // Curved pole face, insulated feedthrough and contact shoulder.
      const pole = new THREE.Shape();
      pole.absarc(0, 0, 4.12, -.22, .22, false);
      pole.absarc(0, 0, 3.78, .22, -.22, true);
      pole.closePath();
      const segment = new THREE.ExtrudeGeometry(pole, {
        depth: 1.24, bevelSegments: 3, bevelThickness: .05, bevelSize: .05, curveSegments: 16
      });
      segment.translate(0, 0, -.62);
      segment.rotateX(Math.PI/2);
      mesh(pg, segment, 'gold');
      const seat = mesh(pg, new THREE.CylinderGeometry(.22, .22, .18, 24), 'ceramic');
      seat.rotation.z = PI/2;
      seat.position.x = 4.26;
      const pin = mesh(pg, new THREE.CylinderGeometry(0.08, 0.08, 0.7, 10), 'brass');
      pin.rotation.z = PI / 2;
      pin.position.set(4.55, 0, 0);
      if (Math.sin(a) < -0.45) shell.push(pg);
    }
    g.userData = { tag };
    return g;
  }
  const defs = [0, 1, 2, 3].map((i) => buildDeflector(`D${i + 1}`));

  const kicks = defs.map(() => makeArrow(root, 0x598ada, .063, .19, .43));
  const diskWrap = group();
  diskWrap.position.y = yAp;
  const diskShape = new THREE.Shape();
  diskShape.absarc(0, 0, 4.55, 0, tau, false);
  for (const h of SELECTOR_DISK_HOLES) {
    const p = new THREE.Path();
    p.absarc(h.x, -h.z, h.r, 0, tau, true);
    diskShape.holes.push(p);
  }
  const diskGeo = new THREE.ExtrudeGeometry(diskShape, { depth: 1, bevelEnabled: false, curveSegments: 28 });
  diskGeo.rotateX(-PI / 2);
  diskGeo.translate(0, -0.5, 0);
  const diskMesh = mesh(diskWrap, diskGeo, 'moly');

  barrel(diskWrap, 4.55, 5.3, -0.36, 0.36, 'steel', 'steel', 72);
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    const sc = mesh(diskWrap, new THREE.CylinderGeometry(0.14, 0.14, 0.8, 12), 'lip');
    sc.position.set(4.92 * Math.cos(a), 0, 4.92 * Math.sin(a));
    if (sc.position.z > 0) shell.push(sc);
  }

  const ringPts = Array.from({ length: 65 }, (_, i) =>
    vec(SELECTOR_RING_RADIUS * Math.cos((i * tau) / 64), 0.02, SELECTOR_RING_RADIUS * Math.sin((i * tau) / 64))
  );
  const ringGuide = line(diskWrap, ringPts, 0x057e77, 0.65);
  const holeHalo = mesh(diskWrap, new THREE.TorusGeometry(1, 0.055, 8, 36), basic(0x05847a, 0.95));
  holeHalo.rotation.x = PI / 2;

  line(root, [vec(0, 11.6, 0), vec(0, -12.6, 0)], 0x99a7ae, 0.65);
  const beamGroup = group();
  let particles: THREE.InstancedMesh | null = null;
  let centerPts: THREE.Vector3[] = [];
  let lastKey = '';
  let cached: SelectorOpticsResult | null = null;

  function rebuildPath(s: SelectorStationState): SelectorOpticsResult {
    const key = [s.stages, s.diskHole, s.thick, s.misalign.toFixed(2)].join();
    if (key === lastKey && cached) return cached;
    lastKey = key;

    const info = computeSelectorOptics({
      stages: s.stages,
      diskHole: s.diskHole,
      thick: s.thick,
      misalign: s.misalign,
    });
    const { hole, nodes, overlap, blocked, cutIdx } = info;
    const cs = Math.cos(hole.ang);
    const sn = Math.sin(hole.ang);

    clear(beamGroup);
    centerPts = nodes.map(([r, y]) => vec(r * cs, y, r * sn));

    if (!blocked) {
      line(beamGroup, centerPts, 0xd85512, 0.98);
      const rBeam = hole.r * 0.94;
      for (let k = 0; k < 8; k++) {
        const pa = (k * tau) / 8;
        const offset = 1 - overlap.aspect;
        const radial = Math.cos(pa) * overlap.aspect;
        const tangent = Math.sign(Math.sin(pa)) * Math.sqrt(Math.max(0, 1 - (Math.abs(radial) + offset) ** 2));
        const pts = centerPts.map(pt => vec(
          pt.x + rBeam * (radial * cs - tangent * sn),
          pt.y,
          pt.z + rBeam * (radial * sn + tangent * cs)
        ));
        line(beamGroup, pts, 0xf08c32, 0.48);
      }
    } else {
      line(beamGroup, centerPts.slice(0, cutIdx + 1), 0xd85512, 0.98);
      const dash = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(centerPts.slice(cutIdx)),
        new THREE.LineDashedMaterial({
          color: 0xb54420,
          dashSize: 0.35,
          gapSize: 0.3,
          transparent: true,
          opacity: 0.65,
        })
      );
      dash.computeLineDistances();
      beamGroup.add(dash);
    }

    particles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), basic(0xff9436), 12);
    particles.frustumCulled = false;
    beamGroup.add(particles);

    cached = info;
    return info;
  }

  function render(s: SelectorStationState, motion: LensCameraMotion): SelectorRenderOutput {
    const [w, h] = ensureSize();
    if (!renderer || !w || !h) return { labels: [], w: 0, h: 0, metrics: null, pixels: 1 };
    syncNight();

    const info = rebuildPath(s);
    const { pitch, yaw, zoom, cy } = motion;
    const range = (motion.fov / zoom) * Math.max(1, (1.32 * h) / w);
    cam.top = range / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    cam.position.set(
      90 * Math.sin(yaw) * Math.cos(pitch),
      cy + 90 * Math.sin(pitch),
      90 * Math.cos(pitch) * Math.cos(yaw)
    );
    cam.lookAt(0, cy, 0);
    cam.updateMatrixWorld();

    const project = (pt: THREE.Vector3): [number, number] => {
      const v = pt.clone().project(cam);
      return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
    };

    const local = s.detail === 'bore';
    const diskOnly = s.mode === 1 && !local;
    root.visible = !local;
    detailRoot.visible = local;
    outerShell.visible = objTop.visible = !diskOnly;
    const full = !s.cut;
    shell.forEach((m) => (m.visible = full));
    cut.forEach((m) => (m.visible = !full));

    if (local) {
      const half = bore.update(info, s.thick, s.t);
      const labels: SceneLabel[] = [];
      if (s.labels && s.cut) {
        labels.push(
          {text:'上孔口', xy:project(vec(-2, half, 0)), side:-1, id:''},
          {text:'下孔口', xy:project(vec(2, -half, 0)), side:1, id:''}
        );
      }
      renderer.render(scene, cam);
      return { labels, w, h, metrics: info, pixels:h/range };
    }

    defs.forEach((d, i) => {
      d.visible = !diskOnly && i < info.ys.length;
      if (d.visible) d.position.y = info.ys[i];
      const kick = Number(info.ratios[i]);
      const y = info.ys[i];
      const pt = centerPts.find(p => p.y === y);
      kicks[i].group.visible = !!(d.visible && pt && kick && s.labels && s.cut &&
        (!info.blocked || y > yAp) && Math.abs(yaw)<1.2 && Math.abs(pitch)<1.1);
      if (kicks[i].group.visible && pt) {
        const dir = vec(Math.cos(info.hole.ang), 0, Math.sin(info.hole.ang)).multiplyScalar(Math.sign(kick));
        setArrow(kicks[i], pt, dir, 1.48);
      }
    });

    // Selecting another bore on this same plate must not change its thickness.
    const t3d = s.thick * .005;
    diskMesh.scale.y = t3d;
    ringGuide.visible = diskOnly;
    if (diskOnly) {
      // Show the complete carrier when inspecting the hole pattern.
      shell.forEach((m) => { if (m.parent === diskWrap) m.visible = true; });
      cut.forEach((m) => { if (m.parent === diskWrap) m.visible = false; });
    }
    ringGuide.position.y = t3d / 2 + 0.03;
    holeHalo.position.set(info.hole.x, t3d / 2 + 0.05, info.hole.z);
    holeHalo.scale.setScalar(info.hole.r + 0.09);

    if (particles) {
      const activePts = info.blocked ? centerPts.slice(0, info.cutIdx + 1) : centerPts;
      particles.visible = (!!s.play || !!s.particles) && activePts.length > 1;
      if (particles.visible) {
        const m4 = new THREE.Matrix4();
        for (let k = 0; k < 12; k++) {
          const u = (s.t + k / 12) % 1;
          const segF = u * (activePts.length - 1);
          const idx = Math.min(activePts.length - 2, Math.floor(segF));
          const pos = activePts[idx].clone().lerp(activePts[idx + 1], segF - idx);
          particles.setMatrixAt(k, m4.makeTranslation(pos.x, pos.y, pos.z));
        }
        particles.instanceMatrix.needsUpdate = true;
      }
    }

    const rawLabels: [string, THREE.Vector3, -1 | 1, string][] = [];
    if (s.labels && diskOnly && pitch > .45) {
      for (const hole of SELECTOR_DISK_HOLES) {
        rawLabels.push([hole.label, vec(hole.x, t3d / 2, hole.z), hole.x > 0 ? 1 : -1, 'dhole'+hole.id]);
      }
    } else if (!diskOnly && s.labels && s.cut) {
      info.ys.forEach((yy, i) => {
        rawLabels.push([`D${i + 1} (${info.ratios[i]})`, vec(-5.2, yy, 0.1), -1, '']);
      });
      rawLabels.push(
        [`多孔钼盘 (${info.hole.label})`, vec(4.8, yAp, 0.1), 1, ''],
        ['物镜入口', vec(3.8, yObj, 0.1), 1, '']
      );
    }

    renderer.render(scene, cam);
    return {
      labels: rawLabels.map(([text, pos, side, id]) => ({ text, xy: project(pos), side, id })),
      w,
      h,
      metrics: info,
      pixels: h / range,
    };
  }

  return { render };
}
