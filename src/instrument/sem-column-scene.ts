// 首页可交互 SEM 整机教学参考构型半剖三维场景（复用第三篇同源车削/拉丝 Shader 材质库）。
// 自上而下：高压电子枪 → C1/C2 双聚光镜 → 光阑/偏转扫描段 → 锥形极靴物镜 → 真空样品室（ET/BSE 探测器、五轴样品台、侧向抽气法兰）。
import { cartridge } from './gun-assembly';
import * as THREE from 'three';
import { type AlloyName, createAlloyLibrary } from '@/visualization/renderer/alloy-materials';
import { createGeometryHelpers } from '@/visualization/renderer/geometry-helpers';
import { buildOpticalInsert } from './column-optics';
import { type ColumnConfiguration, type ColumnRegionId, HOME_COLUMN_PINS, opticalPins } from './reference-column';

export interface HomePinProjection {
  id: string;
  label: string;
  region: ColumnRegionId;
  chapterNumber: number;
  targetAnchor?: string;
  side: -1 | 1;
  xy: [number, number];
}

export interface DeflectorLabel {
  text: string;
  xy: [number, number];
}

export interface SemColumnRenderState {
  detail: boolean;
  configuration: ColumnConfiguration;
  activeRegion: ColumnRegionId;
  yaw: number;
  pitch: number;
  cy: number;
  zoom: number;
  t: number;
}

export interface SemColumnController {
  render: (state: SemColumnRenderState) => { pins: HomePinProjection[]; stages: DeflectorLabel[]; w: number; h: number };
  dispose: () => void;
}

export function createSemColumnScene(canvas: HTMLCanvasElement): SemColumnController | null {
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    if (
      canvas.getContext('webgl2', {
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      })
    ) {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    }
  } catch {
    return null;
  }
  if (!renderer) return null;

  const PI = Math.PI;
  const tau = PI * 2;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-18, 18, 16, -16, 0.1, 240);
  const root = new THREE.Group();
  scene.add(root);

  // 为整机不同功能分区建立独立材质克隆，便于按 8 篇目录精准高亮对应结构
  const regionMats: Record<string, Record<AlloyName, THREE.ShaderMaterial>> = {
    gun: createAlloyLibrary(),
    condenser: createAlloyLibrary(),
    objective: createAlloyLibrary(),
    detectors: createAlloyLibrary(),
    stage: createAlloyLibrary(),
    vacuum: createAlloyLibrary(),
  };

  const shell: THREE.Object3D[] = [];
  const cut: THREE.Object3D[] = [];

  function makeRegionHelpers(regionKey: keyof typeof regionMats) {
    return createGeometryHelpers(root, regionMats[regionKey], shell, cut);
  }

  const hGun = makeRegionHelpers('gun');
  const hCond = makeRegionHelpers('condenser');
  const hObj = makeRegionHelpers('objective');
  const hDet = makeRegionHelpers('detectors');
  const hStage = makeRegionHelpers('stage');
  const hVac = makeRegionHelpers('vacuum');

  // -------------------------------------------------------------------------
  // 1. 电子枪总成（y = +7.8 .. +12.4）
  // -------------------------------------------------------------------------
  const gunGroup = hGun.group();
  // 顶部高压接口座与陶瓷绝缘体
  hGun.barrel(gunGroup, 0.55, 1.35, 11.4, 12.25, 'steel', 'section', 64);
  hGun.barrel(gunGroup, 1.05, 2.25, 10.65, 11.4, 'ceramic', 'ceramic', 64);
  // 枪室外壳与真空顶法兰
  hGun.barrel(gunGroup, 2.25, 2.85, 8.05, 10.95, 'iron', 'section', 72);
  hGun.barrel(gunGroup, 2.15, 3.25, 10.65, 11.02, 'lip', 'lip', 72);
  hGun.barrel(gunGroup, 2.2, 3.3, 7.85, 8.22, 'iron', 'section', 72);
  hGun.barrel(gunGroup, 2.2, 3.32, 8.22, 8.28, 'lip', 'lip', 72);
  const insert = hGun.group(gunGroup);
  insert.position.y = 9.53;
  insert.scale.set(.97, .73, .97);
  cartridge(insert, hGun, 'tungsten');
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * tau) / 8;
    const bolt = hGun.mesh(gunGroup, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), 'steel');
    bolt.position.set(2.95 * Math.cos(a), 8.32, 2.95 * Math.sin(a));
    if (bolt.position.z > 0) shell.push(bolt);
  }

  // -------------------------------------------------------------------------
  // 2. 双级聚光镜（C1 + C2）+ 光阑与扫描偏转段（y = +0.5 .. +7.85）
  // -------------------------------------------------------------------------
  const condGroup = hCond.group();
  gunGroup.position.y = condGroup.position.y = 3.6;
  // 中央不锈钢束流管
  hCond.barrel(condGroup, 0.58, 0.76, 4.86, 8.1, 'steel', 'steel', 64);
  // 外层磁屏蔽与法兰环
  hCond.barrel(condGroup, 3.32, 3.75, 1.95, 7.85, 'shield', 'section', 72);
  for (const fy of [7.6, 4.7, 1.95]) {
    hCond.barrel(condGroup, 3.28, 4.02, fy, fy + 0.3, 'iron', 'section', 72);
    hCond.barrel(condGroup, 3.28, 4.04, fy + 0.3, fy + 0.35, 'lip', 'lip', 72);
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * tau) / 8;
      const b = hCond.mesh(condGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), 'steel');
      b.position.set(3.75 * Math.cos(a), fy + 0.38, 3.75 * Math.sin(a));
      if (b.position.z > 0) shell.push(b);
    }
  }

  // 两级聚光镜电磁铁芯 + 铜绕组（经典暖铜剖面视觉锚点）
  function buildSmallLens(yCenter: number) {
    const lg = hCond.group(condGroup);
    lg.position.y = yCenter;
    for (const s of [1, -1]) {
      const yk = hCond.group(lg);
      yk.scale.y = s;
      hCond.barrel(yk, 1.45, 3.25, 0.76, 1.12, 'iron', 'section', 72);
      hCond.barrel(yk, 2.86, 3.25, 0.02, 0.76, 'iron', 'section', 72);
      hCond.part(
        yk,
        [
          [0.82, 0.22],
          [0.88, 0.18],
          [1.15, 0.18],
          [1.52, 0.56],
          [1.52, 1.12],
          [1.36, 1.12],
          [0.82, 0.62],
        ],
        'shoe',
        'shoe',
        72
      );
    }
    // 铜绕组与剖面铜丝 InstancedMesh
    hCond.barrel(lg, 1.55, 2.78, -0.7, 0.7, 'liner', 'liner', 64);
    for (const r of [1.58, 2.76]) {
      for (let j = 0; j < 6; j++) {
        const yy = (j - 2.5) * 0.22;
        const wBack = hCond.mesh(lg, new THREE.TorusGeometry(r, 0.1, 8, 56, PI), 'wire');
        wBack.rotation.x = -PI / 2;
        wBack.position.y = yy;
      }
    }
    const disk = new THREE.InstancedMesh(new THREE.CircleGeometry(0.092, 12), regionMats.condenser.copper, 72);
    let idx = 0;
    for (const s of [-1, 1]) {
      for (let a = 0; a < 6; a++) {
        for (let j = 0; j < 6; j++) {
          disk.setMatrixAt(
            idx++,
            new THREE.Matrix4().makeTranslation(s * (1.68 + a * 0.195), (j - 2.5) * 0.22, 0.02)
          );
        }
      }
    }
    lg.add(disk);
    cut.push(disk);
  }
  buildSmallLens(6.2);
  buildSmallLens(3.35);

  hCond.barrel(condGroup, 0.58, 0.76, 1.95, 4.64, 'steel', 'steel', 64);
  hCond.barrel(condGroup, 0.19, 0.92, 4.69, 4.81, 'moly', 'molyFace', 64);
  hCond.barrel(condGroup, 0.83, 3.32, 4.63, 4.87, 'steel', 'section', 64);
  const insertOptics = buildOpticalInsert(hCond, shell);

  // -------------------------------------------------------------------------
  // 3. 锥形极靴物镜（y = -3.9 .. +0.55）
  // -------------------------------------------------------------------------
  const objGroup = hObj.group();
  // 外磁轭壳体
  hObj.barrel(objGroup, 2.55, 3.62, -1.85, 0.55, 'iron', 'section', 72);
  hObj.barrel(objGroup, 1.5, 3.62, 0.15, 0.55, 'iron', 'section', 72);
  // 标志性斜锥形物镜下极靴（尖端直指样品台上方）
  hObj.part(
    objGroup,
    [
      [0.34, -3.72],
      [0.44, -3.82],
      [0.72, -3.82],
      [2.95, -1.65],
      [3.58, -1.65],
      [3.58, -1.95],
      [2.65, -1.95],
      [0.88, -3.35],
      [0.44, -1.85],
      [0.34, -1.85],
    ],
    'shoe',
    'shoe',
    84
  );
  // 内锥极靴嘴
  hObj.part(
    objGroup,
    [
      [0.36, -3.22],
      [0.62, -3.22],
      [1.48, -1.65],
      [1.48, 0.25],
      [1.12, 0.25],
      [0.42, -1.85],
      [0.36, -1.85],
    ],
    'lip',
    'shoe',
    84
  );
  // 物镜励磁铜线圈
  hObj.barrel(objGroup, 1.58, 2.48, -1.45, 0.05, 'wire', 'copper', 64);
  const objDisk = new THREE.InstancedMesh(new THREE.CircleGeometry(0.085, 10), regionMats.objective.copper, 48);
  let odi = 0;
  for (const s of [-1, 1]) {
    for (let a = 0; a < 4; a++) {
      for (let j = 0; j < 6; j++) {
        objDisk.setMatrixAt(odi++, new THREE.Matrix4().makeTranslation(s * (1.72 + a * 0.21), -1.28 + j * 0.22, 0.02));
      }
    }
  }
  objGroup.add(objDisk);
  cut.push(objDisk);

  // -------------------------------------------------------------------------
  // 4. 真空样品室与侧向抽气法兰（y = -11.4 .. -2.6）
  // -------------------------------------------------------------------------
  const vacGroup = hVac.group();
  // 主真空腔圆筒（半剖）
  hVac.barrel(vacGroup, 5.85, 6.55, -10.35, -3.25, 'iron', 'section', 96);
  // 样品室上盖板（连接物镜基座）
  hVac.barrel(vacGroup, 3.35, 6.95, -3.3, -2.8, 'iron', 'section', 96);
  hVac.barrel(vacGroup, 3.35, 6.98, -2.8, -2.72, 'lip', 'lip', 96);
  // 底部厚重机座底座
  hVac.barrel(vacGroup, 0.02, 7.25, -10.85, -10.25, 'iron', 'section', 96);
  const plinth = hVac.mesh(vacGroup, new THREE.BoxGeometry(15.2, 0.95, 11.4), 'shield');
  plinth.position.set(0, -11.35, -1.8);
  const plinthTop = hVac.mesh(vacGroup, new THREE.BoxGeometry(15.4, 0.14, 11.6), 'lip');
  plinthTop.position.set(0, -10.84, -1.8);

  // 腔顶螺钉圈
  for (let j = 0; j < 14; j++) {
    const a = ((j + 0.5) * tau) / 14;
    const b = hVac.mesh(vacGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.15, 12), 'steel');
    b.position.set(6.48 * Math.cos(a), -2.66, 6.48 * Math.sin(a));
    if (b.position.z > 0) shell.push(b);
  }

  // 左侧大口径前级/分子泵真空法兰口
  const leftPort = hVac.group(vacGroup);
  leftPort.position.set(-6.5, -6.9, 0.4);
  leftPort.rotation.z = PI / 2;
  hVac.mesh(leftPort, new THREE.CylinderGeometry(1.55, 1.55, 1.1, 36), 'steel').position.y = 0.55;
  hVac.mesh(leftPort, new THREE.CylinderGeometry(2.05, 2.05, 0.34, 36), 'iron').position.y = 1.22;
  hVac.mesh(leftPort, new THREE.CylinderGeometry(1.25, 1.25, 0.38, 32), 'shadow').position.y = 1.25;
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8;
    const b = hVac.mesh(leftPort, new THREE.CylinderGeometry(0.11, 0.11, 0.15, 10), 'lip');
    b.position.set(1.78 * Math.cos(a), 1.44, 1.78 * Math.sin(a));
  }

  // 右侧抽气/观察法兰口
  const rightPort = hVac.group(vacGroup);
  rightPort.position.set(6.5, -7.2, -0.3);
  rightPort.rotation.z = -PI / 2;
  hVac.mesh(rightPort, new THREE.CylinderGeometry(1.22, 1.22, 1.0, 32), 'steel').position.y = 0.5;
  hVac.mesh(rightPort, new THREE.CylinderGeometry(1.68, 1.68, 0.32, 32), 'iron').position.y = 1.1;

  // -------------------------------------------------------------------------
  // 5. 探测系统：左侧 ET 二次电子探测器 + 物镜下环形 BSE 探头（y = -6.5 .. -3.8）
  // -------------------------------------------------------------------------
  const detGroup = hDet.group();
  // 左侧斜伸入样品室的 ET 探测器（法拉第收集栅网 + 闪烁体 + 光导管）
  const etArm = hDet.group(detGroup);
  etArm.position.set(-4.3, -5.8, -0.4);
  etArm.rotation.z = -0.36;
  const etTube = hDet.mesh(etArm, new THREE.CylinderGeometry(0.48, 0.56, 2.8, 28), 'steel');
  etTube.rotation.z = PI / 2;
  etTube.position.x = -1.2;
  const etGrid = hDet.mesh(etArm, new THREE.CylinderGeometry(0.56, 0.56, 0.72, 24), 'gold');
  etGrid.rotation.z = PI / 2;
  etGrid.position.x = 0.45;
  const etFace = hDet.mesh(etArm, new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), 'water');
  etFace.rotation.z = PI / 2;
  etFace.position.x = 0.86;

  // 右上侧探头（EDS / 辅助探测器斜筒）
  const edsArm = hDet.group(detGroup);
  edsArm.position.set(4.1, -5.3, -0.8);
  edsArm.rotation.z = 0.42;
  const edsTube = hDet.mesh(edsArm, new THREE.CylinderGeometry(0.42, 0.48, 2.5, 24), 'steel');
  edsTube.rotation.z = PI / 2;
  edsTube.position.x = 1.05;
  const edsHead = hDet.mesh(edsArm, new THREE.BoxGeometry(0.68, 0.78, 0.78), 'moly');
  edsHead.position.x = -0.35;

  // 物镜极靴下方环形背散射（BSE）探头
  const bseRing = hDet.mesh(detGroup, new THREE.TorusGeometry(1.02, 0.12, 10, 48), 'gold');
  bseRing.rotation.x = PI / 2;
  bseRing.position.y = -4.08;

  // -------------------------------------------------------------------------
  // 6. 五轴精密样品台与样品托（y = -10.2 .. -5.9）
  // -------------------------------------------------------------------------
  const stageGroup = hStage.group();
  // 底部 X/Y 直线滑轨座
  hStage.mesh(stageGroup, new THREE.BoxGeometry(4.4, 0.58, 3.8), 'iron').position.set(0, -9.85, -0.35);
  hStage.mesh(stageGroup, new THREE.BoxGeometry(3.4, 0.52, 3.2), 'steel').position.set(0, -9.2, -0.3);
  // Z 升降柱与倾转摇篮
  hStage.mesh(stageGroup, new THREE.CylinderGeometry(1.15, 1.38, 1.25, 36), 'iron').position.set(0, -8.35, -0.2);
  hStage.mesh(stageGroup, new THREE.BoxGeometry(2.7, 0.42, 2.3), 'steel').position.set(0, -7.55, -0.1);
  // 旋转样品盘与铝样品托（Stub）
  hStage.mesh(stageGroup, new THREE.CylinderGeometry(1.62, 1.72, 0.36, 48), 'lip').position.set(0, -7.12, 0);
  hStage.mesh(stageGroup, new THREE.CylinderGeometry(1.12, 1.12, 0.42, 40), 'steel').position.set(0, -6.72, 0);
  // 硅片/微区样品表面
  hStage.mesh(stageGroup, new THREE.CylinderGeometry(0.92, 0.92, 0.08, 40), 'water').position.set(0, -6.47, 0);

  // -------------------------------------------------------------------------
  // 7. 电子束路、焦区会聚锥、二次电子收集弧线与流动粒子
  // -------------------------------------------------------------------------
  const beamOverlay = hCond.group();
  const beamCore = hCond.line(
    beamOverlay,
    [hCond.vec(0, 13.1, 0), hCond.vec(0, 5.55, 0)],
    0xe06118,
    0.92,
    true
  );

  hCond.line(beamOverlay, [hCond.vec(0, 0.2, 0), hCond.vec(0, -6.43, 0)], 0xe06118, 0.92, true);

  // 左右包络束线（体现 C1/C2 束腰与物镜最后一次聚焦）
  const envelopeZ: [number, number][] = [
    [13.1, 0.04],
    [9.8, 0.32],
    [9.2, 0],
    [8.35, -0.13],
    [6.95, -0.32],
    [6.35, 0],
    [5.55, 0.06],
  ];
  for (const sgn of [-1, 1]) {
    hCond.line(beamOverlay, [hCond.vec(0, 0.2, 0), hCond.vec(sgn * 0.2, -1.4, 0),
      hCond.vec(sgn * 0.15, -3.8, 0), hCond.vec(0, -6.43, 0)], 0xf08c32, 0.55, true);
    hCond.line(
      beamOverlay,
      envelopeZ.map(([yy, rr]) => hCond.vec(sgn * rr, yy, 0.06)),
      0xf08c32,
      0.55,
      true
    );
  }

  // 样品受激到 ET 探测器的二次电子收集曲线（第一篇、第五篇高亮显现）
  const seCurve = new THREE.QuadraticBezierCurve3(
    hCond.vec(0, -6.4, 0),
    hCond.vec(-1.7, -5.0, 0.1),
    hCond.vec(-3.45, -5.5, -0.3)
  );
  const seArc = hCond.line(beamOverlay, seCurve.getPoints(32), 0x05847a, 0.85, true);

  // 物镜下方焦区/扫描微区高亮环（第四篇、第六篇、第八篇显现）
  const focusHalo = hCond.mesh(
    beamOverlay,
    new THREE.TorusGeometry(0.98, 0.045, 8, 48),
    hCond.basic(0x05847a, 0.85)
  );
  focusHalo.rotation.x = PI / 2;
  focusHalo.position.set(0, -6.38, 0);

  // 束流流动电子粒子
  const particleCount = 14;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.095, 10, 8),
    hCond.basic(0xff8e2b, 0.96),
    particleCount
  );
  particles.frustumCulled = false;
  beamOverlay.add(particles);

  // 半剖默认仅显露后半壳 + 剖面截面
  shell.forEach((m) => (m.visible = false));
  cut.forEach((m) => (m.visible = true));

  const detailPins = new Map((['mechanical', 3, 4] as const).map(config => [config, opticalPins(config)]));
  let curW = 0;
  let curH = 0;

  function ensureSize(): [number, number] {
    if (!renderer) return [0, 0];
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return [curW, curH];
    if (cw !== curW || ch !== curH) {
      curW = cw;
      curH = ch;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(curW, curH, false);
    }
    return [curW, curH];
  }

  function applyRegionHighlight(region: ColumnRegionId) {
    const isNight = document.body.classList.contains('night') ? 1 : 0;
    const activeKeys = new Set<string>();
    if (region === 'gun') activeKeys.add('gun');
    if (region === 'condenser-column') activeKeys.add('condenser');
    if (region === 'objective' || region === 'objective-math') activeKeys.add('objective');
    if (region === 'detectors') activeKeys.add('detectors');
    if (region === 'stage') activeKeys.add('stage');
    if (region === 'vacuum') activeKeys.add('vacuum');
    if (region === 'beam-chain') {
      activeKeys.add('gun');
      activeKeys.add('detectors');
    }

    for (const [key, lib] of Object.entries(regionMats)) {
      const hi = activeKeys.has(key) ? 0.58 : 0;
      for (const mat of Object.values(lib)) {
        mat.uniforms.night.value = isNight;
        mat.uniforms.selectPart.value = hi;
      }
    }

    (beamCore.material as THREE.LineBasicMaterial).opacity =
      region === 'beam-chain' || region === 'condenser-column' || region === 'objective-math' ? 1 : 0.72;
    seArc.visible = region === 'beam-chain' || region === 'detectors';
    focusHalo.visible = region === 'objective' || region === 'stage' || region === 'objective-math';
  }

  function render(state: SemColumnRenderState) {
    const [w, h] = ensureSize();
    if (!renderer || !w || !h) return { pins: [], stages: [], w: 0, h: 0 };

    applyRegionHighlight(state.activeRegion);

    insertOptics.configure(state.configuration, state.detail);
    gunGroup.visible = vacGroup.visible = detGroup.visible = stageGroup.visible = !state.detail;
    const focusY = state.cy + 1.8;
    const range = Math.max(32.8, (state.detail ? 29 : 25.8) * h / w) / state.zoom;
    cam.top = range / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();

    cam.position.set(
      92 * Math.sin(state.yaw) * Math.cos(state.pitch),
      focusY + 92 * Math.sin(state.pitch),
      92 * Math.cos(state.pitch) * Math.cos(state.yaw)
    );
    cam.lookAt(0, focusY, 0);
    cam.updateMatrixWorld();

    const m4 = new THREE.Matrix4();
    for (let k = 0; k < particleCount; k++) {
      const u = (state.t + k / particleCount) % 1;
      const yy = 13.05 - u * 19.45;
      particles.setMatrixAt(k, m4.makeTranslation(insertOptics.beamRadius(yy, state.configuration), yy, 0));
    }
    particles.instanceMatrix.needsUpdate = true;

    renderer.render(scene, cam);

    const project = (pt: [number, number, number]): [number, number] => {
      const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(cam);
      return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
    };

    const pinSet = state.detail ? detailPins.get(state.configuration)! : HOME_COLUMN_PINS;
    const pins: HomePinProjection[] = pinSet.map((pin) => ({
      ...pin,
      xy: project(pin.anchor3d),
    }));

    const stages = state.detail && Math.abs(state.yaw) < 0.6 && Math.abs(state.pitch) < 0.38
      ? insertOptics.labels(state.configuration).map(label => ({
          text: label.text, xy: project([3.1, label.height, 0]),
        }))
      : [];
    return { pins, stages, w, h };
  }

  function dispose() {
    for (const lib of Object.values(regionMats)) {
      for (const mat of Object.values(lib)) mat.dispose();
    }
    root.traverse(object => {
      if (object instanceof THREE.InstancedMesh) object.dispose();
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        object.geometry.dispose();
        if (!(object.material instanceof THREE.ShaderMaterial)) object.material.dispose();
      }
    });
    renderer?.dispose();
  }

  return { render, dispose };
}
