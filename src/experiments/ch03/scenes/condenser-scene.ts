// 两级聚光镜（C1 + 喷射光阑 + C2 + 水冷套 + 真空束流管 + 物镜光阑）三维装配与缩倍场景。
import * as THREE from 'three';
import {
  CONDENSER_GEOMETRY,
  type CondenserOpticsResult,
  computeCondenserOptics,
} from '@/physics/condenser-optics';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { getStageHub } from '@/visualization/renderer/stage-hub';
import type { LensCameraMotion, SceneLabel } from './lens-scene';

export interface CondenserStationState {
  kind: 'condense';
  sourceUm?:number;
  detail: '' | 'd2' | 'd3' | 'spray';
  mode: number;
  v1: number;
  v2: number;
  zoomLock: boolean;
  cut: boolean;
  labels: boolean;
  spread: number;
  part: string;
  preview: string;
  play: boolean;
  particles: boolean;
  t: number;
}

export interface CondenserRenderOutput {
  labels: SceneLabel[];
  w: number;
  h: number;
  pixels: number;
  metrics: CondenserOpticsResult | null;
}

export interface CondenserSceneController {
  render: (s: CondenserStationState, motion: LensCameraMotion) => CondenserRenderOutput;
}

export function createCondenserScene(): CondenserSceneController {
  const PI = Math.PI;
  const tau = PI * 2;
  const { renderer, ensureSize } = getStageHub();
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-20, 20, 15, -15, 0.1, 240);
  const root = new THREE.Group();
  scene.add(root);

  const mats = createAlloyLibrary();
  const shell: THREE.Object3D[] = [];
  const cut: THREE.Object3D[] = [];
  const { vec, basic, group, mesh, part, barrel, line, clear, syncNight } = createGeometryHelpers(
    root,
    mats,
    shell,
    cut,
    true
  );

  const z2y = (axialMm: number) => 13.2 - axialMm * 0.1;
  const { sprayRadiusUm, apertureRadiusUm, zSpray, zAp } = CONDENSER_GEOMETRY;
  function displayRadius(axialMm: number, radialUm: number) {
    const radius = Math.abs(radialUm);
    if (axialMm !== zSpray && axialMm !== zAp) return 1.6 * Math.tanh(radialUm / 55);
    const ratio = radius / (axialMm === zSpray ? sprayRadiusUm : apertureRadiusUm);
    const opening = axialMm === zSpray ? 0.86 : 0.34;
    return Math.sign(radialUm) * (ratio <= 1 ? opening * ratio
      : opening + (1.56 - opening) * (1 - 1 / ratio));
  }
  const yC1 = z2y(100);
  const ySpray = z2y(152);
  const yC2 = z2y(210);
  const yAp = z2y(262);

  const parts: Record<string, THREE.Group> = {};
  function makePiece(id: string, baseY = 0, spreadY = 0): THREE.Group {
    const g = group();
    g.position.y = baseY;
    g.userData = { id, baseY, spreadY };
    parts[id] = g;
    return g;
  }

  const shield = makePiece('shield', 0, 0);
  barrel(shield, 10.35, 11.15, -14.1, 12.6, 'shield', 'section', 96);
  barrel(shield, 9.7, 11.5, 12.2, 12.85, 'iron', 'section', 96);
  barrel(shield, 9.7, 11.5, -14.35, -13.7, 'iron', 'section', 96);
  barrel(shield, 11.12, 11.2, 12.65, 12.88, 'lip', 'lip', 96);
  barrel(shield, 11.12, 11.2, -14.38, -14.15, 'lip', 'lip', 96);
  for (const yFlange of [12.86, -14.36]) {
    for (let j = 0; j < 10; j++) {
      const a = ((j + 0.5) * tau) / 10;
      const bg = group(shield);
      bg.position.set(10.65 * Math.cos(a), yFlange, 10.65 * Math.sin(a));
      if (bg.position.z > 0) shell.push(bg);
      mesh(bg, new THREE.CylinderGeometry(0.28, 0.28, 0.16, 18), 'steel');
    }
  }

  const liner = makePiece('tube', 0, 0);
  barrel(liner, 1.68, 2.05, -14.0, 13.1, 'steel', 'steel', 84);
  barrel(liner, 2.05, 2.55, 12.4, 13.1, 'lip', 'lip', 84);
  barrel(liner, 2.05, 2.55, -14.0, -13.4, 'lip', 'lip', 84);

  function buildCondenserLens(id: string, yCenter: number, spreadY: number): THREE.Group {
    const g = makePiece(id, yCenter, spreadY);
    for (const s of [1, -1]) {
      const yoke = group(g);
      yoke.scale.y = s;
      barrel(yoke, 4.2, 8.45, 2.05, 2.85, 'iron', 'section', 96);
      barrel(yoke, 4.2, 8.48, 2.85, 2.92, 'lip', 'lip', 96);
      barrel(yoke, 7.42, 8.45, 0.02, 2.05, 'iron', 'section', 96);
      barrel(yoke, 7.44, 8.42, 2.02, 2.06, 'shadow', 'shadow', 96);
      part(
        yoke,
        [
          [2.16, 0.52],
          [2.23, 0.45],
          [2.75, 0.45],
          [4.2, 1.35],
          [4.2, 2.88],
          [3.85, 2.91],
          [2.16, 1.65],
        ],
        'shoe',
        'shoe',
        96
      );
      barrel(yoke, 2.17, 2.72, 0.43, 0.46, 'lip', 'lip', 96);
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * tau) / 8;
        const bg = group(yoke);
        bg.position.set(7.92 * Math.cos(a), 2.93, 7.92 * Math.sin(a));
        if (bg.position.z > 0) shell.push(bg);
        mesh(bg, new THREE.CylinderGeometry(0.22, 0.22, 0.11, 14), 'edge');
      }
    }

    barrel(g, 4.35, 7.25, -1.92, 1.92, 'liner', 'liner', 84);
    for (const s of [-1, 1]) {
      barrel(g, 4.32, 7.28, 1.92 * s - 0.05, 1.92 * s + 0.05, 'edge', 'edge', 84);
    }
    for (const r of [4.38, 7.23]) {
      for (let j = 0; j < 10; j++) {
        const yy = (j - 4.5) * 0.37;
        for (let k = 0; k < 2; k++) {
          const w = mesh(g, new THREE.TorusGeometry(r, 0.18, 8, 72, PI), 'wire');
          w.rotation.x = (k ? 1 : -1) * (PI / 2);
          w.position.y = yy;
          if (k) shell.push(w);
        }
      }
    }
    for (const [r, d, m] of [
      [0.18, 0.015, 'wire'],
      [0.155, 0.03, 'copper'],
    ] as const) {
      const disk = new THREE.InstancedMesh(new THREE.CircleGeometry(r, 14), mats[m], 160);
      let idx = 0;
      for (const s of [-1, 1]) {
        for (let a = 0; a < 8; a++) {
          for (let j = 0; j < 10; j++) {
            disk.setMatrixAt(
              idx++,
              new THREE.Matrix4().makeTranslation(s * (4.52 + a * 0.36), (j - 4.5) * 0.37, d)
            );
          }
        }
      }
      g.add(disk);
      cut.push(disk);
    }

    barrel(g, 8.52, 9.45, -2.5, 2.5, 'water', 'waterCut', 84);
    for (const wy of [-1.45, 0, 1.45]) {
      const ch = new THREE.InstancedMesh(new THREE.CircleGeometry(0.34, 18), mats.shadow, 2);
      ch.setMatrixAt(0, new THREE.Matrix4().makeTranslation(8.98, wy, 0.025));
      ch.setMatrixAt(1, new THREE.Matrix4().makeTranslation(-8.98, wy, 0.025));
      g.add(ch);
      cut.push(ch);
    }
    const nozzle = mesh(g, new THREE.CylinderGeometry(0.24, 0.24, 1.0, 16), 'brass');
    nozzle.rotation.z = PI / 2;
    nozzle.position.set(9.85, 1.45, 0);
    return g;
  }

  buildCondenserLens('c1', yC1, 2.6);
  buildCondenserLens('c2', yC2, -2.2);

  const spray = makePiece('spray', ySpray, 0);
  barrel(spray, 0.86, 1.65, -0.16, 0.16, 'moly', 'molyFace', 72);
  barrel(spray, 0.86, 0.92, -0.18, 0.18, 'lip', 'lip', 72);

  const objAp = makePiece('objAp', yAp, -2.6);
  barrel(objAp, 0.34, 1.66, -0.18, 0.18, 'moly', 'molyFace', 72);
  barrel(objAp, 0.34, 0.4, -0.2, 0.2, 'lip', 'lip', 72);
  const holder = mesh(objAp, new THREE.BoxGeometry(7.8, 0.28, 0.55), 'steel');
  holder.position.set(5.55, 0, 0);

  const axisLine = line(root, [vec(0, 14.8, 0), vec(0, -16.2, 0)], 0x99a7ae, 0.65);
  const beamGroup = group();
  const hitGroup = group();
  const waistRings = [0, 1, 2].map((i) => {
    const r = mesh(root, new THREE.TorusGeometry(1, 0.055, 10, 48), basic(i === 0 ? 0xe06a1c : 0x05847a, 0.95));
    r.rotation.x = PI / 2;
    return r;
  });

  const imagePlane = group();
  const mat = basic(0x009b91, .13);
  mat.side = THREE.DoubleSide;
  mat.depthWrite = false;
  mesh(imagePlane, new THREE.CircleGeometry(1.62, 80), mat).rotation.x = -PI/2;
  mesh(imagePlane, new THREE.TorusGeometry(1.62, .018, 8, 80), basic(0x00847a)).rotation.x = PI/2;
  const lockPlane = group();
  const lockDiscMat = basic(0x05847a, 0.15);
  lockDiscMat.side = THREE.DoubleSide;
  const lockDisc = mesh(lockPlane, new THREE.CircleGeometry(2.1, 64), lockDiscMat);
  lockDisc.rotation.x = -PI / 2;
  const lockRim = mesh(lockPlane, new THREE.TorusGeometry(2.1, 0.045, 8, 64), basic(0x05847a, 0.92));
  lockRim.rotation.x = PI / 2;
  lockPlane.visible = false;

  let particles: THREE.InstancedMesh | null = null;
  let rayTracks: { pts: THREE.Vector3[]; passed: boolean }[] = [];
  let cached: CondenserOpticsResult | null = null;
  let lastKey = '';

  function rebuildBeams(s: CondenserStationState): CondenserOpticsResult {
    const key = [s.sourceUm,s.mode, s.v1.toFixed(2), s.v2.toFixed(2), s.zoomLock ? 1 : 0].join();
    if (key === lastKey && cached) return cached;
    lastKey = key;
    cached = computeCondenserOptics({
      sourceUm:s.sourceUm,
      mode: s.mode,
      v1: s.v1,
      v2: s.v2,
      zoomLock: s.zoomLock,
    });
    clear(beamGroup);
    clear(hitGroup);
    rayTracks = [];

    const allHits: THREE.Vector3[] = [];
    for (const tr of cached.tracks) {
      const pts = tr.segs.map(([axialMm, radialUm]) => {
        const radius = displayRadius(axialMm, radialUm);
        return vec(radius * tr.cs, z2y(axialMm), radius * tr.sn);
      });
      if (!tr.passed) {
        const hit = pts[pts.length - 1];
        hit.y += tr.stoppedAt === 'spray' ? .17 : .19;
        allHits.push(hit);
      }
      const col = tr.passed ? 0xf28a2d : 0xa65020;
      const alpha = tr.passed ? 0.82 : 0.48;
      line(beamGroup, pts, col, alpha);
      rayTracks.push({ pts, passed: tr.passed });
    }

    if (allHits.length) {
      const hm = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.062, 8, 6),
        basic(0xd05218, 0.88),
        allHits.length
      );
      const m4 = new THREE.Matrix4();
      allHits.forEach((hit, index) => hm.setMatrixAt(index, m4.makeTranslation(hit)));
      hitGroup.add(hm);
    }

    particles = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.048, 8, 6),
      basic(0xff993b),
      rayTracks.length * 3
    );
    particles.frustumCulled = false;
    beamGroup.add(particles);

    const r1 = 0.22;
    const r2 = Math.max(0.07, r1 * (cached.d2 / cached.d1) * 1.4);
    const r3 = Math.max(0.055, r1 * (cached.d3 / cached.d1) * 4.2);
    waistRings[0].position.y = z2y(0);
    waistRings[0].scale.setScalar(r1);
    waistRings[1].position.y = z2y(cached.zD2);
    waistRings[1].scale.setScalar(r2);
    waistRings[2].position.y = z2y(cached.zD3);
    waistRings[2].scale.setScalar(r3);
    lockPlane.position.y = z2y(cached.zLock);

    return cached;
  }

  function render(s: CondenserStationState, motion: LensCameraMotion): CondenserRenderOutput {
    const [w, h] = ensureSize();
    if (!renderer || !w || !h) return { labels: [], w: 0, h: 0, metrics: null, pixels: 1 };
    syncNight();

    const info = rebuildBeams(s);
    const { pitch, yaw, spread, zoom, cy } = motion;
    const range = (motion.fov / zoom) * Math.max(1, (1.35 * h) / w);
    cam.top = range / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    cam.position.set(
      96 * Math.sin(yaw) * Math.cos(pitch),
      cy + 96 * Math.sin(pitch),
      96 * Math.cos(pitch) * Math.cos(yaw)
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
    for (const g of Object.values(parts)) {
      const ud = g.userData as { id: string; baseY: number; spreadY: number };
      g.position.y = ud.baseY + spread * ud.spreadY;
      if (ud.id === 'shield') g.position.x = -spread * 5.2;
    }

    const isStruct = s.mode === 2;
    const local = !!s.detail;
    shield.visible = liner.visible = !local;
    holder.visible = !local;
    // Keep each lens while its deflection plane is in frame during a camera move.
    parts.c1.visible = !local || Math.abs(yC1-cy) < range/2;
    parts.c2.visible = !local || Math.abs(yC2-cy) < range/2;
    imagePlane.visible = local && s.detail !== 'spray';
    imagePlane.position.y = z2y(s.detail === 'd2' ? info.zD2 : info.zD3);
    beamGroup.visible = hitGroup.visible = !isStruct;
    waistRings.forEach((r) => (r.visible = !isStruct));
    lockPlane.visible = s.mode === 1 && (!local || (s.detail === 'd3' && !s.zoomLock));
    axisLine.visible = true;

    const target = s.preview || s.part;
    for (const [k, m] of Object.entries(mats)) {
      let hi = 0;
      if (target === 'shield' && k === 'shield') hi = 1;
      if (target === 'water' && (k === 'water' || k === 'waterCut' || k === 'brass')) hi = 1;
      if (target === 'lens' && (k === 'iron' || k === 'section' || k === 'shoe' || k === 'wire' || k === 'copper'))
        hi = 1;
      if (target === 'tube' && k === 'steel') hi = 1;
      if (target === 'ap' && (k === 'moly' || k === 'molyFace')) hi = 1;
      m.uniforms.selectPart.value = hi;
    }

    if (!isStruct && particles) {
      particles.visible = !!s.play || !!s.particles;
      if (particles.visible) {
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < rayTracks.length; i++) {
          const { pts } = rayTracks[i];
          for (let k = 0; k < 3; k++) {
            const u = (s.t + i * 0.37 + k / 3) % 1;
            const segF = u * (pts.length - 1);
            const idx = Math.min(pts.length - 2, Math.floor(segF));
            const pos = pts[idx].clone().lerp(pts[idx + 1], segF - idx);
            particles.setMatrixAt(3 * i + k, m4.makeTranslation(pos.x, pos.y, pos.z));
          }
        }
        particles.instanceMatrix.needsUpdate = true;
      }
    }

    const rawLabels: [string, THREE.Vector3, -1 | 1, string][] = [];
    if (s.labels && s.cut && local) {
      const d2 = s.detail !== 'd3';
      const z = d2 ? info.zD2 : info.zD3;
      if (s.detail !== 'spray') {
        rawLabels.push([d2 ? '第一像面 d₂' : '第二像面 d₃', vec(1.62, z2y(z), 0), 1, '']);
      }
      rawLabels.push(
        [d2 ? 'C1 极靴' : 'C2 极靴', vec(-2.46, (d2 ? yC1 : yC2)+.54, 0), -1, 'lens'],
        [d2 ? '喷射光阑' : '物镜光阑', vec(-1.32, d2 ? ySpray : yAp, 0), -1, 'ap']
      );
    } else if (s.labels && s.cut) {
      if (isStruct) {
        rawLabels.push(
          ['外层磁屏蔽筒', vec(-10.8 - spread * 5.2, 9.2, 0.1), -1, 'shield'],
          ['水冷套', vec(9.2, yC1 + spread * 2.6 + 1.4, 0.1), 1, 'water'],
          ['上聚光镜 C1', vec(-6.2, yC1 + spread * 2.6, 0.1), -1, 'lens'],
          ['真空束流管', vec(1.9, 8.4, 0.1), 1, 'tube'],
          ['喷射光阑', vec(-1.4, ySpray, 0.1), -1, 'ap'],
          ['下聚光镜 C2', vec(6.2, yC2 - spread * 2.2, 0.1), 1, 'lens'],
          ['物镜光阑', vec(4.8, yAp - spread * 2.6, 0.1), 1, 'ap']
        );
      } else {
        rawLabels.push(
          ['C1', vec(-7.8, yC1, 0.1), -1, 'lens'],
          ['喷射光阑', vec(1.6, ySpray, 0.1), 1, 'ap'],
          ['C2', vec(-7.8, yC2, 0.1), -1, 'lens'],
          ['物镜光阑', vec(3.6, yAp, 0.1), 1, 'ap'],
          ['束腰 d₂', vec(0.5, z2y(info.zD2), 0), 1, ''],
          ['像面 d₃', vec(-0.5, z2y(info.zD3), 0), -1, '']
        );
      }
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
