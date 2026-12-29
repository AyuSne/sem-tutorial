// 物镜光阑（钼五孔推拉条 + 可伸缩金属波纹管 + 加热电极 + 双级直流对中线圈）三维场景。
import * as THREE from 'three';
import {
  APERTURE_AXIAL_Y,
  APERTURE_HOLES,
  type ApertureMetrics,
  computeApertureOptics,
} from '@/physics/aperture-optics';
import { createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { getStageHub } from '@/visualization/renderer/stage-hub';
import type { LensCameraMotion, SceneLabel } from './lens-scene';

export interface ApertureCameraMotion extends LensCameraMotion {
  stripX?: number;
}

export interface ApertureStationState {
  kind: 'aperture';
  detail: '' | 'strip';
  mode: number;
  holeIdx: number;
  shift: number;
  tilt: number;
  cut: boolean;
  labels: boolean;
  spread: number;
  part: string;
  preview: string;
  play: boolean;
  particles: boolean;
  t: number;
}

export interface ApertureRenderOutput {
  labels: SceneLabel[];
  w: number;
  h: number;
  pixels: number;
  metrics: ApertureMetrics | null;
  targetX?: number;
}

export interface ApertureSceneController {
  render: (s: ApertureStationState, motion: ApertureCameraMotion) => ApertureRenderOutput;
}

export function createApertureScene(): ApertureSceneController {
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
  const { vec, basic, group, mesh, part, barrel, line, clear, makeArrow, setArrow, syncNight } =
    createGeometryHelpers(root, mats, shell, cut, true);

  const { yUp, yLow, yAp, yObj, ySample } = APERTURE_AXIAL_Y;

  const housing = group();
  barrel(housing, 5.6, 6.55, -5.4, 9.4, 'shield', 'section', 84);
  barrel(housing, 5.2, 5.6, -5.4, 9.4, 'steel', 'steel', 84);
  barrel(housing, 5.15, 6.85, 9.0, 9.5, 'iron', 'section', 84);
  barrel(housing, 5.15, 6.85, -5.5, -5.0, 'iron', 'section', 84);

  const sidePort = group(housing);
  sidePort.position.set(6.55, yAp, 0);
  sidePort.rotation.z = -PI / 2;
  mesh(sidePort, new THREE.CylinderGeometry(1.45, 1.45, 0.85, 36), 'steel').position.y = 0.4;
  mesh(sidePort, new THREE.CylinderGeometry(1.95, 1.95, 0.32, 36), 'iron').position.y = 0.95;
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    const bolt = mesh(sidePort, new THREE.CylinderGeometry(0.13, 0.13, 0.15, 12), 'lip');
    bolt.position.set(1.68 * Math.cos(a), 1.15, 1.68 * Math.sin(a));
  }

  const objGuide = group();
  objGuide.position.y = yObj;
  part(
    objGuide,
    [
      [1.55, -0.9],
      [1.65, -0.98],
      [2.6, -0.98],
      [4.8, -0.1],
      [4.8, 0.75],
      [4.1, 0.75],
      [1.55, -0.15],
    ],
    'shoe',
    'shoe',
    84
  );

  const coilsGroup = group();
  for (const yy of [yUp, yLow]) {
    const cg = group(coilsGroup);
    cg.position.y = yy;
    barrel(cg, 2.35, 2.75, -1.05, 1.05, 'ceramic', 'ceramic', 64);
    for (let q = 0; q < 4; q++) {
      const a = (q * PI) / 2;
      const qg = group(cg);
      qg.rotation.y = a;
      const winding = new THREE.Shape();
      winding.absarc(0, 0, .58, 0, tau, false);
      const core = new THREE.Path();
      core.absarc(0, 0, .36, 0, tau, true);
      winding.holes.push(core);
      const former = new THREE.ExtrudeGeometry(winding, { depth: .89, bevelEnabled:false });
      former.rotateY(PI/2);
      mesh(qg, former, 'liner').position.x = 2.76;
      for (let k = 0; k < 8; k++) {
        const turn = mesh(qg, new THREE.TorusGeometry(.65, .055, 10, 48), 'wire');
        turn.rotation.y = PI/2;
        turn.position.x = 2.82 + k*.11;
      }
      const pole = mesh(qg, new THREE.CylinderGeometry(.35, .35, 1.02, 32), 'iron');
      pole.rotation.z = PI/2;
      pole.position.x = 3.26;
      if (q === 3) shell.push(qg);
    }
  }
  const bArrows = [0, 1].map(() => makeArrow(root, 0x08857e, 0.05, 0.15, 0.4));

  const stripGroup = group();
  stripGroup.position.y = yAp;
  const stripShape = new THREE.Shape();
  const sw = 5.1;
  const sh = 0.95;
  stripShape.moveTo(-sw, -sh);
  stripShape.lineTo(sw, -sh);
  stripShape.lineTo(sw, sh);
  stripShape.lineTo(-sw, sh);
  stripShape.closePath();
  for (const h of APERTURE_HOLES) {
    const holePath = new THREE.Path();
    holePath.absarc(h.x, 0, h.r, 0, tau, true);
    stripShape.holes.push(holePath);
  }
  const stripGeo = new THREE.ExtrudeGeometry(stripShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 32,
  });
  stripGeo.rotateX(-PI / 2);
  stripGeo.translate(0, -0.12, 0);
  mesh(stripGroup, stripGeo, 'moly');

  for (const hole of APERTURE_HOLES) {
    const rim = mesh(stripGroup, new THREE.TorusGeometry(hole.r+.035, .018, 8, 64), 'lip');
    rim.rotation.x = PI/2;
    rim.position.set(hole.x, .15, 0);
  }
  const activeHoleRing = mesh(stripGroup, new THREE.TorusGeometry(1, 0.045, 8, 40), basic(0x05847a, 0.95));
  activeHoleRing.rotation.x = PI / 2;
  activeHoleRing.position.y = 0.17;

  const clampSeat = group(stripGroup);
  clampSeat.position.set(5.45, 0, 0);
  mesh(clampSeat, new THREE.BoxGeometry(1.1, 0.52, 2.1), 'steel');
  for (const zs of [-0.68, 0.68]) {
    mesh(clampSeat, new THREE.CylinderGeometry(0.12, 0.12, 0.6, 14), 'lip').position.set(0.15, 0, zs);
    const ins = mesh(clampSeat, new THREE.CylinderGeometry(0.15, 0.15, 1.2, 14), 'ceramic');
    ins.rotation.z = PI / 2;
    ins.position.set(1.05, 0.04, zs * 0.65);
    const lead = mesh(clampSeat, new THREE.CylinderGeometry(0.05, 0.05, 3.2, 10), 'gold');
    lead.rotation.z = PI / 2;
    lead.position.set(2.3, 0.04, zs * 0.65);
  }

  const rod = mesh(stripGroup, new THREE.CylinderGeometry(0.26, 0.26, 8.4, 24), 'steel');
  rod.rotation.z = PI / 2;
  rod.position.set(9.8, 0, 0);

  const knob = group(stripGroup);
  knob.position.set(12.2, 0, 0);
  knob.rotation.z = -PI / 2;
  mesh(knob, new THREE.CylinderGeometry(0.9, 0.9, 1.4, 32), 'iron').position.y = 0.5;
  mesh(knob, new THREE.CylinderGeometry(0.96, 0.96, 0.32, 32), 'lip').position.y = 1.25;
  mesh(knob, new THREE.CylinderGeometry(0.66, 0.66, 1.1, 32), 'brass').position.y = 1.95;

  const bellowsGroup = group();
  bellowsGroup.position.set(7.65, yAp, 0);
  bellowsGroup.rotation.z = -PI / 2;
  const bPts: THREE.Vector2[] = [];
  const corrugations = 13;
  for (let i = 0; i <= corrugations * 2; i++) {
    bPts.push(new THREE.Vector2(i % 2 === 0 ? 0.72 : 1.18, i / (corrugations * 2)));
  }
  mesh(bellowsGroup, new THREE.LatheGeometry(bPts, 40), 'steel');

  const samplePlate = group();
  samplePlate.position.y = ySample;
  mesh(samplePlate, new THREE.CylinderGeometry(3.4, 3.4, 0.28, 48), 'iron');
  mesh(samplePlate, new THREE.CylinderGeometry(3.1, 3.1, 0.31, 48), 'edge');
  const dofMat = basic(0x05847a, 0.16);
  dofMat.side = THREE.DoubleSide;
  const dofBand = mesh(root, new THREE.CylinderGeometry(0.9, 0.9, 1, 32, 1, true), dofMat);
  line(root, [vec(0, 11.2, 0), vec(0, ySample + 0.18, 0)], 0x99a7ae, 0.65);

  const beamGroup = group();
  let particles: THREE.InstancedMesh | null = null;
  let rayTracks: { pts: THREE.Vector3[]; passed: boolean }[] = [];
  let lastKey = '';
  let cached: ApertureMetrics | null = null;

  function viewCoordinates(info: ApertureMetrics, state: ApertureStationState) {
    const scale = info.hole.r * 2 / info.hole.um;
    const xAtHole = info.residualUm * scale;
    const xUp = state.mode === 1 ? -23 * scale : 0;
    const tiltSlope = state.mode === 1 ? (state.tilt / 15) * 0.14 : 0;
    const xLow = xAtHole - tiltSlope * (yLow - yAp);
    const xObj = xAtHole + tiltSlope * (yAp - yObj);
    return { scale, xUp, xAtHole, xLow, xObj, tiltSlope };
  }

  function rebuild(s: ApertureStationState): ApertureMetrics {
    const key = [s.mode, s.holeIdx, s.shift.toFixed(1), s.tilt.toFixed(1)].join();
    if (key === lastKey && cached) return cached;
    lastKey = key;

    const info = computeApertureOptics({
      mode: s.mode,
      holeIdx: s.holeIdx,
      shift: s.shift,
      tilt: s.tilt,
    });
    const { hole, alpha_mrad, centerPassed } = info;
    const { scale, xUp, xAtHole, xLow, xObj, tiltSlope } = viewCoordinates(info, s);

    clear(beamGroup);
    const hits: THREE.Vector3[] = [];
    rayTracks = [];
    const rHole = hole.r;
    const radiiUm = s.mode === 1
      ? [1, 2.5, info.beamRadiusUm]
      : [hole.um * 0.2, hole.um * 0.47, (info.beamRadiusUm + hole.um / 2) / 2];

    for (const radiusUm of radiiUm) {
      const count = radiusUm === radiiUm[0] ? 6 : 10;
      for (let index = 0; index < count; index++) {
        const ang = (index * tau) / count;
        const dxUm = radiusUm * Math.cos(ang);
        const dzUm = radiusUm * Math.sin(ang);
        const passed = Math.hypot(info.residualUm + dxUm, dzUm) <= hole.um / 2;
        const viewScale = passed || s.mode === 1 ? scale : Math.min(scale, .87 / radiusUm);
        const rx = dxUm * viewScale;
        const rz = dzUm * viewScale;
        const hx = xAtHole + rx;
        const hz = rz;
        const pts = [
          vec(xUp + rx * 0.9, 11.0, rz * 0.9),
          vec(xUp + rx * 0.92, yUp, rz * 0.92),
          vec(xLow + rx * 0.96, yLow, rz * 0.96),
          vec(hx, yAp + 0.157, hz),
        ];
        if (passed) {
          pts.push(vec(xObj + rx * 0.75, yObj, hz * 0.75), vec(tiltSlope * 4.2, ySample + 0.16, 0));
        }
        if (!passed) hits.push(pts[3]);
        const col = passed ? (radiusUm > hole.um * 0.4 ? 0xe87b22 : 0x079086) : 0x9d5b34;
        line(beamGroup, pts, col, passed ? 0.82 : 0.22);
        rayTracks.push({ pts, passed });
      }
    }

    if (hits.length) {
      const marks = new THREE.InstancedMesh(new THREE.SphereGeometry(.04, 12, 8), basic(0xff6622), hits.length);
      hits.forEach((pt,i) => marks.setMatrixAt(i, new THREE.Matrix4().makeTranslation(pt)));
      beamGroup.add(marks);
    }
    const centerPts = [
      vec(xUp, 11.0, 0),
      vec(xUp, yUp, 0),
      vec(xLow, yLow, 0),
      vec(xAtHole, yAp + 0.157, 0),
    ];
    if (centerPassed) {
      centerPts.push(vec(xObj, yObj, 0), vec(tiltSlope * 4.2, ySample + 0.16, 0));
    }
    line(beamGroup, centerPts, centerPassed ? 0xd85512 : 0xc93524, 0.98);

    particles = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.047, 8, 6),
      basic(0xff993b),
      rayTracks.length * 2
    );
    particles.frustumCulled = false;
    beamGroup.add(particles);


    const dofH = Math.min(2.8, Math.max(0.35, 1.35 / alpha_mrad));
    dofBand.scale.set(rHole * 1.5 + 0.25, dofH, rHole * 1.5 + 0.25);
    dofBand.position.set(tiltSlope * 4.2, ySample + 0.16 + dofH / 2, 0);

    cached = info;
    return info;
  }

  function render(s: ApertureStationState, motion: ApertureCameraMotion): ApertureRenderOutput {
    const [w, h] = ensureSize();
    if (!renderer || !w || !h) return { labels: [], w: 0, h: 0, metrics: null, pixels: 1 };
    syncNight();

    const info = rebuild(s);
    const { pitch, yaw, spread, zoom, cy } = motion;
    const width = THREE.MathUtils.lerp(17.2, 29, THREE.MathUtils.smoothstep(motion.fov, 8.5, 29));
    const range = Math.max(motion.fov, width * h/w) / zoom;
    cam.top = range / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    cam.position.set(
      84 * Math.sin(yaw) * Math.cos(pitch),
      cy + 84 * Math.sin(pitch),
      84 * Math.cos(pitch) * Math.cos(yaw)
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

    const targetX = s.mode === 1 ? 0 : -info.hole.x;
    if (motion.stripX === undefined) motion.stripX = targetX;
    stripGroup.position.x = motion.stripX + spread * 4.5;
    activeHoleRing.position.x = info.hole.x;
    activeHoleRing.scale.setScalar(info.hole.r + 0.08);

    const knobBaseX = stripGroup.position.x + 11.9;
    bellowsGroup.scale.set(1, Math.max(.65, knobBaseX - 7.65), 1);

    coilsGroup.position.y = spread * 2.6;
    objGuide.position.y = yObj - spread * 2.4;
    samplePlate.position.y = ySample - spread * 3.0;

    const isStruct = s.mode === 2;
    const local = s.detail === 'strip';
    const moving = Math.abs(motion.stripX - targetX) > .001 || spread > .001;
    housing.visible = coilsGroup.visible = samplePlate.visible = objGuide.visible = !local;
    bellowsGroup.visible = !local;
    beamGroup.visible = !moving && !isStruct;

    dofBand.visible = !moving && !local && s.mode === 0;
    const { xLow, xUp, xAtHole } = viewCoordinates(info, s);

    const showAlignArrows = !local && !moving && s.mode === 1 && (Math.abs(xLow - xUp) > 0.04 || Math.abs(s.tilt) > 0.4);
    bArrows[0].group.visible = bArrows[1].group.visible = showAlignArrows;
    if (showAlignArrows) {
      const d1 = xLow - xUp;
      const d2 = xAtHole - xLow - d1;
      setArrow(bArrows[0], vec(xUp, yUp, 0), vec(0, 0, d1 >= 0 ? 1 : -1), Math.min(2.2, 0.6 + Math.abs(d1) * 1.4));
      setArrow(bArrows[1], vec(xLow, yLow, 0), vec(0, 0, d2 >= 0 ? 1 : -1), Math.min(2.2, 0.6 + Math.abs(d2) * 1.4));
    }

    const target = s.preview || s.part;
    for (const [k, m] of Object.entries(mats)) {
      let hi = 0;
      if (target === 'moly' && (k === 'moly' || k === 'molyFace')) hi = 1;
      if (target === 'bellows' && k === 'steel') hi = 1;
      if (target === 'coils' && (k === 'wire' || k === 'copper')) hi = 1;
      if (target === 'heater' && (k === 'ceramic' || k === 'gold')) hi = 1;
      m.uniforms.selectPart.value = hi;
    }

    if (!isStruct && particles) {
      particles.visible = !!s.play || !!s.particles;
      if (particles.visible) {
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < rayTracks.length; i++) {
          const { pts } = rayTracks[i];
          for (let k = 0; k < 2; k++) {
            const u = (s.t + i * 0.41 + k * 0.5) % 1;
            const segF = u * (pts.length - 1);
            const idx = Math.min(pts.length - 2, Math.floor(segF));
            const pos = pts[idx].clone().lerp(pts[idx + 1], segF - idx);
            particles.setMatrixAt(2 * i + k, m4.makeTranslation(pos.x, pos.y, pos.z));
          }
        }
        particles.instanceMatrix.needsUpdate = true;
      }
    }

    const rawLabels: [string, THREE.Vector3, -1 | 1, string][] = [];
    if (s.labels && local) {
      for (const [i,hole] of APERTURE_HOLES.entries()) {
        const x = stripGroup.position.x + hole.x;
        rawLabels.push([hole.um + ' μm', vec(x, yAp+.16, 0), x < -.01 ? -1 : 1, s.mode === 0 ? 'hole'+i : '']);
      }
    } else if (s.labels && s.cut) {
      if (isStruct) {
        rawLabels.push(
          ['上对中线圈', vec(-3.5, yUp + spread * 2.6, 0.1), -1, 'coils'],
          ['下对中线圈', vec(-3.5, yLow + spread * 2.6, 0.1), -1, 'coils'],
          ['钼微孔薄片', vec(stripGroup.position.x - 1.2, yAp, 0.1), -1, 'moly'],
          ['加热电极座', vec(stripGroup.position.x + 6.4, yAp + 0.4, 0.1), 1, 'heater'],
          ['真空波纹管', vec(9.6, yAp - 1.1, 0.1), 1, 'bellows']
        );
      } else if (s.mode === 1) {
        rawLabels.push(
          ['上对中线圈', vec(-3.4, yUp, 0.1), -1, 'coils'],
          ['下对中线圈', vec(-3.4, yLow, 0.1), -1, 'coils'],
          ['物镜光阑 (30 μm)', vec(3.2, yAp, 0.1), 1, 'moly'],
          ['物镜入口', vec(-3.6, yObj, 0.1), -1, '']
        );
      } else {
        rawLabels.push(
          ['双级对中线圈', vec(-3.5, yUp, 0.1), -1, 'coils'],
          [`钼微孔条 (${info.hole.um} μm)`, vec(stripGroup.position.x + 2.4, yAp + 0.2, 0.1), 1, 'moly'],
          ['波纹管推拉杆', vec(7.65+bellowsGroup.scale.y*.5, yAp - .96, 0.1), 1, 'bellows'],
          ['物镜入口', vec(-3.6, yObj, 0.1), -1, '']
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
      targetX,
    };
  }

  return { render };
}
