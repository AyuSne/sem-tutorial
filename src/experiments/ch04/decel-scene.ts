// 第四篇实验 04 三维场景：物镜极靴、减速间隙、负偏压样品台、能量过滤栅网与电子轨迹。
// 复用 StageSlot 单上下文与统一合金材质库，视觉语言与第五篇 chamber-scene.ts 保持一致。
import { mount } from '../../physics/chamber';
import * as THREE from 'three';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { createStageSlot, type StageSlot } from '../../visualization/renderer/stage-slot';
import { type DecelerationResult } from '../../physics/aberration/deceleration';

export interface DecelSceneView {
  wdMm: number;
  biasKv: number;
  tiltDeg: number;
  decel: DecelerationResult;
  yaw: number;
  pitch: number;
}

export function createDecelScene(host: HTMLElement, onFailure: () => void) {
  let slot: StageSlot;
  let lastView: DecelSceneView | undefined;

  const scene = new THREE.Scene();
  const alloy = createAlloyLibrary();
  const camera = new THREE.OrthographicCamera(-12, 12, 8, -8, 0.1, 140);
  const group = new THREE.Group();
  scene.add(group);

  const mats = {
    beamHigh: new THREE.MeshBasicMaterial({ color: 0xc45a20 }),
    beamLow: new THREE.MeshBasicMaterial({ color: 0x047e74 }),
    beamMirror: new THREE.MeshBasicMaterial({ color: 0xc93b2b }),
    seRet: new THREE.MeshBasicMaterial({ color: 0x008b7d }),
    bseRet: new THREE.MeshBasicMaterial({ color: 0xd06d24 }),
    equipot: new THREE.LineBasicMaterial({ color: 0x047e74, transparent: true, opacity: 0.5 }),
    axis: new THREE.LineBasicMaterial({ color: 0x7b8387, transparent: true, opacity: 0.45 }),
  };

  function clear() {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    });
    group.clear();
  }

  function addMesh(geo: THREE.BufferGeometry, mat: AlloyName | THREE.Material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? alloy[mat] : mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  function addRing(r: number, R: number, y: number, h: number, mat: AlloyName, start = 0, len = Math.PI * 2) {
    const pts = [
      [r, y],
      [R - 0.05, y],
      [R, y + 0.05],
      [R, y + h],
      [r, y + h],
      [r, y],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    return addMesh(new THREE.LatheGeometry(pts, 72, start, len), mat);
  }

  function addTube(pts: THREE.Vector3[], r: number, mat: THREE.Material) {
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, pts.length * 2), r, 6, false), mat));
  }

  function build(v: DecelSceneView) {
    clear();
    // 场景 y 轴以样品中心为 0，极靴底面位于 y = wdVis（把 2..10 mm 映射至 2.2..7.8 保持结构比例与读数直观）
    const wdVis = 1.6 + v.wdMm * 0.62;
    const cut = Math.PI * 0.5;

    // 1. 接地物镜下极靴（半剖）
    const poleProfile = [
      [mount.poleBore, 0],
      [4.5, 0],
      [4.8, 0.3],
      [6.9, 3.5],
      [6.9, 5.8],
      [5.1, 5.8],
      [5.1, 3.6],
      [1.95, 1.85],
      [mount.poleBore, 1.75],
      [mount.poleBore, 0],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    addMesh(new THREE.LatheGeometry(poleProfile, 84, cut, Math.PI), 'shoe', 0, wdVis);
    addRing(mount.poleBore + 0.02, 4.42, wdVis - 0.18, 0.18, 'edge', cut, Math.PI);

    // 2. 镜筒内 In-lens 收集环 + 负偏压能量过滤栅网（位于极靴孔上方）
    const filterY = wdVis + 2.3;
    const detY = wdVis + 3.85;
    addRing(0.32, 2.35, filterY, 0.24, 'gold', cut, Math.PI);
    // 能量过滤细网格
    for (let i = -3; i <= 3; i++) {
      const off = i * 0.32;
      const outer = Math.sqrt(1.25 ** 2 - off ** 2);
      const inner = Math.sqrt(Math.max(0, 0.32 ** 2 - Math.max(0, Math.abs(off) - 0.02) ** 2));
      for (const sign of [-1, 1]) {
        addMesh(new THREE.BoxGeometry(outer - inner, 0.04, 0.04), 'gold',
          sign * (outer + inner) / 2, filterY + 0.12, off);
      }
    }
    addRing(0.28, 3.1, detY, 0.38, 'water', cut, Math.PI);
    addRing(3.15, 4.7, detY - 0.08, 0.54, 'shield', cut, Math.PI);

    // 3. 负偏压样品台 + 高压绝缘陶瓷基座（可按 tiltDeg 倾转）
    const stageGrp = new THREE.Group();
    const tiltRad = (v.tiltDeg * Math.PI) / 180;
    stageGrp.rotation.z = -tiltRad;
    const tiltScale = Math.min(1, (wdVis - 0.4) / (4.4 * Math.sin(tiltRad) || 1));
    stageGrp.scale.setScalar(tiltScale);
    const topDisk = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.3, 0.45, 72), alloy.steel);
    topDisk.position.y = -0.345;
    const wafer = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 64), alloy.copper);
    wafer.position.y = -0.06;
    // 高压绝缘陶瓷底座（明确表达“样品台与地隔离”）
    const insulator = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.6, 1.1, 64), alloy.ceramic);
    insulator.position.y = -1.02;
    const baseGnd = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.5, 0.4, 64), alloy.iron);
    baseGnd.position.y = -1.78;
    stageGrp.add(topDisk, wafer, insulator, baseGnd);
    group.add(stageGrp);

    // 光轴参照
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, wdVis + 5.6, 0),
          new THREE.Vector3(0, -0.1, 0),
        ]),
        mats.axis,
      ),
    );

    // 4. 极靴孔口弯曲等势面（仅在有负偏压时绘出；界面明确标注为场形示意）
    if (v.decel.effectiveSurfaceBiasKv > 0.05) {
      for (const frac of [0.22, 0.46, 0.72, 0.9]) {
        const pts: THREE.Vector3[] = [];
        const yBase = wdVis * frac;
        // 越接近极靴孔口（frac -> 1），等势面在中心 r=0 处向孔内凸起越明显（静电浸没透镜弯月面）
        const bulge = 0.58 * Math.pow(frac, 2.4);
        for (let i = -24; i <= 24; i++) {
          const x = (i / 24) * 4.2 * Math.cos(tiltRad) * tiltScale;
          const dip = bulge * Math.exp(-((x / 1.35) ** 2));
          const tiltY = -x * Math.tan(tiltRad) * (1 - frac);
          pts.push(new THREE.Vector3(x, yBase + dip + tiltY, 0));
        }
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mats.equipot));
      }
    }

    // 5. 入射电子轨迹：镜筒高速直线 + 减速间隙精确运动学抛物线（含反射镜弹回）
    const scaleY = wdVis / v.wdMm;
    const rays = v.decel.gapTrajectories.rays;
    const offset = Math.abs(rays[2].at(-1)!.rMm);
    const lateralScale = Math.min(1, 2 * tiltScale * Math.cos(tiltRad) / (offset || 1));
    for (let idx = 0; idx < rays.length; idx++) {
      const ray = rays[idx];
      if (!ray.length) continue;
      // 上游镜筒内段（z < 0 -> y > wdVis）
      const r0 = ray[0].rMm;
      const r1 = ray[1]?.rMm ?? r0;
      const z1 = ray[1]?.zMm ?? 0.1;
      const drdz = z1 > 0 ? (r1 - r0) / z1 : 0;
      const topPts = [
        new THREE.Vector3(r0 - drdz * 4.5, wdVis + 4.8, 0),
        new THREE.Vector3(r0, wdVis, 0),
      ];
      addTube(topPts, idx === 2 ? 0.036 : 0.028, mats.beamHigh);

      // 减速间隙内精确抛物线段
      const gapPts = ray.map((point) => {
        const x = point.rMm * lateralScale;
        const y = wdVis - point.zMm * scaleY - x * Math.tan(tiltRad) * point.zMm / v.wdMm;
        return new THREE.Vector3(x, y, 0);
      });
      const gapMat = v.decel.mirrorMode
        ? mats.beamMirror
        : v.decel.effectiveSurfaceBiasKv > 0.2
          ? mats.beamLow
          : mats.beamHigh;
      addTube(gapPts, idx === 2 ? 0.042 : 0.032, gapMat);
    }

    // 6. 倒飞信号电子（仅在非反射镜模式且到达样品时绘出）：SE 与 BSE 穿过极靴孔向过滤栅网和 In-lens 飞去
    if (v.decel.signalReady) {
      const sr = v.decel.signalReturn;
      const hasPull = v.decel.effectiveSurfaceBiasKv > 0.2;
      // 两条 SE 路径（青绿）：被负偏压强烈拉直吸入极靴孔；若过滤阈值高于 SE 能量，则在栅网处被弹回
      for (const side of [-1, 1]) {
        const pts: THREE.Vector3[] = [];
        const seBlocked = sr.sePassedFraction < 0.5;
        const maxY = seBlocked ? filterY - 0.08 : detY;
        for (let k = 0; k <= 24; k++) {
          const t = k / 24;
          const y = t * maxY;
          const spread = hasPull ? 0.42 * Math.sin(t * Math.PI * 0.72) : 1.15 * t;
          const x = side * (0.36 * t + spread * (1 - 0.5 * t));
          const z = hasPull ? 0.22 * Math.sin(t * Math.PI * 2.2) * side : 0;
          pts.push(new THREE.Vector3(x, y, z));
        }
        if (seBlocked) {
          pts.push(new THREE.Vector3(side * 0.9, filterY - 0.55, 0.2 * side));
        }
        addTube(pts, 0.032, mats.seRet);
      }

      // 两条 BSE 路径（赤橙）：初动能更高、穿过极靴孔后冲过过滤栅网直达 In-lens 收集环
      for (const side of [-1, 1]) {
        const bseBlocked = sr.bsePassedFraction < 0.5;
        const maxY = bseBlocked ? filterY - 0.08 : detY + 0.1;
        const pts = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(side * 0.55, wdVis * 0.5, -0.25 * side),
          new THREE.Vector3(side * 0.72, wdVis + 1.0, -0.18 * side),
          new THREE.Vector3(side * (bseBlocked ? 0.85 : 1.15), maxY, -0.1 * side),
        ];
        addTube(pts, 0.03, mats.bseRet);
      }
    }
  }

  let key = '';
  function draw(v: DecelSceneView) {
    lastView = v;
    const night = slot.isNight() ? 1 : 0;
    for (const m of Object.values(alloy)) m.uniforms.night.value = night;

    const next = [
      v.wdMm, v.tiltDeg, v.decel.vColKv, v.decel.effectiveSurfaceBiasKv,
      v.decel.alphaColMrad, v.decel.signalReady,
      v.decel.signalReturn.sePassedFraction, v.decel.signalReturn.bsePassedFraction,
    ].join('|');
    if (next !== key) {
      key = next;
      build(v);
    }

    const cw = host.clientWidth || 640;
    const ch = host.clientHeight || 360;
    const aspect = cw / ch;
    const wdVis = 1.6 + v.wdMm * 0.62;
    const half = Math.max(5.6, wdVis * 0.55 + 4.3);
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    const a = (v.yaw * Math.PI) / 180;
    const b = (v.pitch * Math.PI) / 180;
    const cy = wdVis * 0.5 + 1.6;
    camera.position.set(
      36 * Math.sin(a) * Math.cos(b),
      cy + 36 * Math.sin(b),
      36 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(0, cy, 0);
    camera.updateProjectionMatrix();

    slot.render(scene, camera, 0xf2f1eb, 0x161a1d);
  }

  slot = createStageSlot(host, {
    ariaLabel: '束减速极靴间隙、样品偏压与过滤栅网三维剖面，可拖动或用方向键旋转',
    onFailure,
    onThemeChange: () => {
      if (lastView) draw(lastView);
    },
  });

  const resize = new ResizeObserver(() => {
    if (lastView) draw(lastView);
  });
  resize.observe(host);

  return {
    canvas: slot.canvas,
    draw,
    destroy() {
      resize.disconnect();
      clear();
      for (const m of Object.values(mats)) m.dispose();
      for (const m of Object.values(alloy)) m.dispose();
      slot.destroy();
    },
  };
}
