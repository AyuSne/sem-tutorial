// 三级与四级电子束偏转选孔 + 环形六孔钼光阑盘 + 有限束径厚板截断三维场景。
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
  const { vec, basic, group, mesh, part, barrel, line, clear, syncNight } = createGeometryHelpers(
    root,
    mats,
    shell,
    cut
  );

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
    for (let q = 0; q < 8; q++) {
      const a = (q * tau) / 8;
      const pg = group(g);
      pg.rotation.y = a;
      mesh(pg, new THREE.BoxGeometry(0.36, 1.35, 0.92), 'gold').position.set(3.98, 0, 0);
      const pin = mesh(pg, new THREE.CylinderGeometry(0.08, 0.08, 0.7, 10), 'brass');
      pin.rotation.z = PI / 2;
      pin.position.set(4.55, 0, 0);
      if (Math.sin(a) > 0.45) shell.push(pg);
    }
    g.userData = { tag };
    return g;
  }
  const defs = [0, 1, 2, 3].map((i) => buildDeflector(`D${i + 1}`));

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
    const { hole, stages, nodes, overlap, blocked, cutIdx } = info;
    const cs = Math.cos(hole.ang);
    const sn = Math.sin(hole.ang);

    clear(beamGroup);
    centerPts = nodes.map(([r, y]) => vec(r * cs, y, r * sn));

    if (!blocked) {
      line(beamGroup, centerPts, 0xd85512, 0.98, true);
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
        line(beamGroup, pts, stages === 4 || !hole.ring ? 0x06887e : 0xf08c32, 0.48);
      }
    } else {
      line(beamGroup, centerPts.slice(0, cutIdx + 1), 0xd85512, 0.98, true);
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

    const full = !s.cut;
    shell.forEach((m) => (m.visible = full));
    cut.forEach((m) => (m.visible = !full));

    defs.forEach((d, i) => {
      d.visible = i < info.ys.length;
      if (d.visible) d.position.y = info.ys[i];
    });

    const t3d = Math.min(1.04, 2 * info.hole.r * s.thick / info.hole.um * 0.1 / (SELECTOR_RING_RADIUS / 7.2));
    diskMesh.scale.y = t3d;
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
    if (s.labels) {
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
