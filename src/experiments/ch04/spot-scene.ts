// 第四篇实验 01 三维场景：物镜下极靴、八极消像散器与焦区射线/焦面演化。
// 复用 StageSlot 单上下文与统一合金材质库；清晰区分纳米放大焦区与第三篇真实磁场 RK4 追迹验证。
import * as THREE from 'three';
import { createAlloyLibrary, type AlloyName } from '../../visualization/renderer/alloy-materials';
import { createStageSlot, type StageSlot } from '../../visualization/renderer/stage-slot';
import { type LensFieldDataset } from '../../physics/lens-field';
import { traceGeneralRay } from '../../physics/aberration/lens-trace';

export interface SpotSceneView {
  /** 'focal' 纳米像面焦区（放大示意包络） | 'rk4' 第三篇真实磁场 RK4 追迹（mm 尺度） */
  viewMode: 'focal' | 'rk4';
  /** 当前展示核心现象：影响三维射线配色与标注突出重点 */
  rk4Submode: 'spherical' | 'chromatic' | 'astig';
  /** 纳米焦区离焦量 (nm) */
  defocusNm: number;
  /** 球差总纵焦移 Cs·α² (nm) */
  sphericalShiftNm: number;
  /** 残余像散焦距差 Δf_a (nm) 与主轴角 (deg) */
  residualAstigNm: number;
  residualAstigDeg: number;
  /** 色差焦距展宽 Cc·ΔE/E0 (nm) */
  chromaticShiftNm: number;
  /** 八极消像散器通道电流比例 (-1..1) */
  stigXNorm: number;
  stigYNorm: number;
  /** 是否开启球差 / 像散 / 色差 */
  useSpherical: boolean;
  useAstig: boolean;
  useChromatic: boolean;
  /** RK4 验证模式参数 */
  rk4CurrentA: number;
  rk4VoltageKv: number;
  rk4QuadGx: number;
  yaw: number;
  pitch: number;
}

export function createSpotScene(host: HTMLElement, onFailure: () => void) {
  let slot: StageSlot;
  let lastView: SpotSceneView | undefined;
  let fieldDataset: LensFieldDataset | null = null;

  const scene = new THREE.Scene();
  const alloy = createAlloyLibrary();
  const camera = new THREE.OrthographicCamera(-10, 10, 8, -8, 0.1, 140);

  const staticGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  scene.add(staticGroup, dynamicGroup);

  const mats = {
    parax: new THREE.MeshBasicMaterial({ color: 0x047e74 }),
    outer: new THREE.MeshBasicMaterial({ color: 0xc45a20 }),
    fast: new THREE.MeshBasicMaterial({ color: 0x2a6fb3 }),
    slow: new THREE.MeshBasicMaterial({ color: 0xc94225 }),
    plane: new THREE.MeshBasicMaterial({
      color: 0x047e74,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    planeBorder: new THREE.LineBasicMaterial({ color: 0x047e74 }),
    focalLine: new THREE.MeshBasicMaterial({ color: 0xd06a26 }),
    axis: new THREE.LineBasicMaterial({ color: 0x7b8387, transparent: true, opacity: 0.55 }),
    poleN: new THREE.MeshBasicMaterial({ color: 0xb84624 }),
    poleS: new THREE.MeshBasicMaterial({ color: 0x1c7972 }),
    poleIdle: new THREE.MeshBasicMaterial({ color: 0x778088 }),
    forceIn: new THREE.MeshBasicMaterial({ color: 0x047e74 }),
    forceOut: new THREE.MeshBasicMaterial({ color: 0xb84624 }),
    spotGlow: new THREE.MeshBasicMaterial({
      color: 0xe68436,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  };

  function addStaticMesh(geo: THREE.BufferGeometry, mat: AlloyName | THREE.Material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? alloy[mat] : mat);
    m.position.set(x, y, z);
    staticGroup.add(m);
    return m;
  }

  // 构建半剖物镜下极靴（y ∈ [3.4, 7.2]），保留中央通孔与工程倒角
  const poleProfile = [
    [1.8, 3.4],
    [4.4, 3.4],
    [4.7, 3.7],
    [6.8, 5.8],
    [6.8, 7.4],
    [5.0, 7.4],
    [5.0, 6.0],
    [2.3, 4.35],
    [1.8, 4.3],
    [1.8, 3.4],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  addStaticMesh(new THREE.LatheGeometry(poleProfile, 84, Math.PI * 0.5, Math.PI), 'shoe');
  // 极靴下唇微倒角与铜绕组剖面环
  const lipRing = [
    [1.82, 3.28],
    [4.35, 3.28],
    [4.35, 3.41],
    [1.82, 3.41],
    [1.82, 3.28],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  addStaticMesh(new THREE.LatheGeometry(lipRing, 84, Math.PI * 0.5, Math.PI), 'edge');

  const coilProfile = [
    [5.1, 6.1],
    [6.5, 6.1],
    [6.5, 7.25],
    [5.1, 7.25],
    [5.1, 6.1],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  addStaticMesh(new THREE.LatheGeometry(coilProfile, 64, Math.PI * 0.5, Math.PI), 'wire');

  // 8 极消像散器结构：围绕通孔均布 8 个微型电磁铁芯与绕组（高度 y = 4.65）
  // 偶数下标 0,2,4,6 位于 ±45°, ±135°（Stig X，修正 0°/90°）；奇数 1,3,5,7 位于 0°,90°,180°,270°（Stig Y，修正 ±45°）
  const stigCaps: THREE.Mesh[] = [];
  const stigRingY = 4.55;
  for (let i = 0; i < 8; i++) {
    const phi = ((i * 45 + 45) * Math.PI) / 180; // i=0 -> 45°, i=1 -> 90°, i=2 -> 135°...
    const isStigX = i % 2 === 0;
    const grp = new THREE.Group();
    grp.position.set(Math.cos(phi) * 2.55, stigRingY, Math.sin(phi) * 2.55);
    grp.rotation.y = -phi;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.34), alloy[isStigX ? 'steel' : 'brass']);
    const coil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.48), alloy[isStigX ? 'water' : 'wire']);
    coil.position.x = 0.12;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.32), mats.poleIdle);
    tip.position.x = -0.52;
    stigCaps.push(tip);
    grp.add(core, coil, tip);
    staticGroup.add(grp);
  }

  // 光轴虚线参照
  const axisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 7.8, 0),
    new THREE.Vector3(0, -5.8, 0),
  ]);
  staticGroup.add(new THREE.Line(axisGeo, mats.axis));

  function clearDynamic() {
    dynamicGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
    });
    dynamicGroup.clear();
  }

  function addTube(points: THREE.Vector3[], radius: number, mat: THREE.Material) {
    if (points.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(points);
    const segs = Math.min(64, Math.max(8, points.length * 2));
    dynamicGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, 6, false), mat));
  }

  function addForceArrow(dirX: number, dirZ: number, inward: boolean, yPos: number) {
    const len = 0.65;
    const rStart = inward ? 1.55 : 0.72;
    const rEnd = inward ? rStart - len : rStart + len;
    const mat = inward ? mats.forceIn : mats.forceOut;
    const p0 = new THREE.Vector3(dirX * rStart, yPos, dirZ * rStart);
    const p1 = new THREE.Vector3(dirX * rEnd, yPos, dirZ * rEnd);
    addTube([p0, p1], 0.045, mat);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 12), mat);
    cone.position.copy(p1);
    const dir = new THREE.Vector3().subVectors(p1, p0).normalize();
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    dynamicGroup.add(cone);
  }

  function updateStigmatorPoles(stigXNorm: number, stigYNorm: number) {
    for (let i = 0; i < 8; i++) {
      const isStigX = i % 2 === 0;
      const val = isStigX ? stigXNorm : stigYNorm;
      const sign = Math.floor(i / 2) % 2 === 0 ? 1 : -1; // N-S-N-S 交替
      if (Math.abs(val) < 0.04) {
        stigCaps[i].material = mats.poleIdle;
      } else {
        stigCaps[i].material = val * sign > 0 ? mats.poleN : mats.poleS;
      }
    }
  }

  function buildFocalEnvelope(v: SpotSceneView) {
    // 纳米放大焦区坐标映射：高斯焦面在 yFocus = -1.6；yTop = 3.2（极靴出口）；yBot = -5.0
    // 为保证焦散、双焦线与穿焦清晰可辨，把物理 nm 尺度映射至场景单位（显式在界面说明为放大焦区）
    const yTop = 3.2;
    const yFocus = -1.5;
    const yBot = -4.9;
    const nmToY = 0.0028; // 1000 nm 纵焦移 -> 2.8 场景单位（钳制以防跑出视窗）
    const clampShift = (nm: number) => Math.max(-2.1, Math.min(2.1, nm * nmToY));

    const dfY = clampShift(v.defocusNm);
    const sphShiftY = v.useSpherical ? clampShift(v.sphericalShiftNm) : 0;
    const astigShiftY = v.useAstig ? clampShift(v.residualAstigNm) : 0;
    const chromShiftY = v.useChromatic ? clampShift(v.chromaticShiftNm) : 0;

    // 观察焦面位置（负离焦 = 欠焦 = 向上靠近物镜 => y 更大）
    const yObs = Math.max(yBot + 0.3, Math.min(yTop - 0.5, yFocus - dfY));

    const radA = (v.residualAstigDeg * Math.PI) / 180;
    const cosA = Math.cos(radA);
    const sinA = Math.sin(radA);

    // 像散两焦线高度：主轴 1 在 yFocus + 0.5*astigShiftY（欠焦先聚），垂直轴在 yFocus - 0.5*astigShiftY
    const yFx = yFocus + 0.5 * astigShiftY;
    const yFy = yFocus - 0.5 * astigShiftY;

    // 绘制多圈 3D 束锥射线（内圈近轴青绿、外圈球差赤橙）
    const rAperture = 1.45;
    const rings = [
      { rho: 0.45, nPhi: 8, mat: mats.parax, rad: 0.028 },
      { rho: 1.0, nPhi: 12, mat: mats.outer, rad: 0.032 },
    ];

    const slicePts: [number, number][] = [];

    for (const ring of rings) {
      const ySph = sphShiftY * ring.rho * ring.rho;
      for (let k = 0; k < ring.nPhi; k++) {
        const phi = (2 * Math.PI * k) / ring.nPhi;
        // 在像散主轴坐标 (u, w) 下各自线性聚焦至 yFx+ySph 和 yFy+ySph
        const u0 = ring.rho * rAperture * Math.cos(phi);
        const w0 = ring.rho * rAperture * Math.sin(phi);
        const fyU = yFx + ySph;
        const fyW = yFy + ySph;

        const atY = (y: number): [number, number] => {
          const u = u0 * ((y - fyU) / (yTop - fyU));
          const w = w0 * ((y - fyW) / (yTop - fyW));
          return [u * cosA - w * sinA, u * sinA + w * cosA];
        };

        const pts: THREE.Vector3[] = [];
        for (let s = 0; s <= 12; s++) {
          const y = yTop + ((yBot - yTop) * s) / 12;
          const [x, z] = atY(y);
          pts.push(new THREE.Vector3(x, y, z));
        }
        addTube(pts, ring.rad, ring.mat);

        const [ox, oz] = atY(yObs);
        slicePts.push([ox, oz]);
      }
    }

    // 色差快/慢参考射线（当色差开启且幅值明显时绘制蓝/红双外包络）
    if (v.useChromatic && Math.abs(chromShiftY) > 0.08) {
      const halfC = chromShiftY * 0.5;
      for (const [delta, mat] of [
        [halfC, mats.slow], // 慢电子提前聚焦（y 更高）
        [-halfC, mats.fast], // 快电子推迟聚焦（y 更低）
      ] as const) {
        const yF = yFocus + delta;
        for (const side of [-1, 1]) {
          const x0 = side * rAperture * 0.85;
          const xBot = x0 * ((yBot - yF) / (yTop - yF));
          addTube(
            [
              new THREE.Vector3(x0, yTop, 0),
              new THREE.Vector3(0, yF, 0),
              new THREE.Vector3(xBot, yBot, 0),
            ],
            0.036,
            mat,
          );
        }
      }
    }

    // 若存在明显像散，标出两条正交焦线（yFx 与 yFy 处）
    if (v.useAstig && Math.abs(astigShiftY) > 0.08) {
      const halfLen = Math.min(1.3, 0.25 + Math.abs(astigShiftY) * 0.45);
      // 欠焦处 u 已收拢，焦线沿垂直轴 (-sinA, cosA) 拉长
      addTube(
        [
          new THREE.Vector3(-sinA * halfLen, yFx, cosA * halfLen),
          new THREE.Vector3(sinA * halfLen, yFx, -cosA * halfLen),
        ],
        0.045,
        mats.focalLine,
      );
      // 过焦处 w 已收拢，焦线沿主轴 (cosA, sinA) 拉长（翻转 90°）
      addTube(
        [
          new THREE.Vector3(-cosA * halfLen, yFy, -sinA * halfLen),
          new THREE.Vector3(cosA * halfLen, yFy, sinA * halfLen),
        ],
        0.045,
        mats.focalLine,
      );
    }

    // 若八极消像散器通电，在通孔处画出实际洛伦兹力挤压/拉伸箭头（直观展示与磁极差 45°）
    const stigMag = Math.hypot(v.stigXNorm, v.stigYNorm);
    if (stigMag > 0.05) {
      const squeezeAngle = 0.5 * Math.atan2(v.stigYNorm, v.stigXNorm);
      const cx = Math.cos(squeezeAngle);
      const cz = Math.sin(squeezeAngle);
      addForceArrow(cx, cz, true, stigRingY);
      addForceArrow(-cx, -cz, true, stigRingY);
      addForceArrow(-cz, cx, false, stigRingY);
      addForceArrow(cz, -cx, false, stigRingY);
    }

    // 观察焦面切片板 + 当前切片落点环
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), mats.plane);
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = yObs;
    dynamicGroup.add(plate);

    const borderPts = [
      new THREE.Vector3(-2.4, yObs, -2.4),
      new THREE.Vector3(2.4, yObs, -2.4),
      new THREE.Vector3(2.4, yObs, 2.4),
      new THREE.Vector3(-2.4, yObs, 2.4),
      new THREE.Vector3(-2.4, yObs, -2.4),
    ];
    dynamicGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(borderPts), mats.planeBorder));

    // 在观察面上画出实际截面轮廓点集
    const outerHits = slicePts.slice(8);
    if (outerHits.length >= 3) {
      const ring3 = [...outerHits, outerHits[0]].map(([x, z]) => new THREE.Vector3(x, yObs + 0.02, z));
      addTube(ring3, 0.045, mats.spotGlow);
    }
  }

  function buildRK4Validation(v: SpotSceneView) {
    if (!fieldDataset) return;
    // 映射真实磁场坐标：z ∈ [-4, 14] mm 映射到 y ∈ [6.2, -5.2]，即 y = 3.8 - z * 0.62，r 放大 1.4× 以便穿孔观察
    const mapPt = (x: number, y: number, z: number) => new THREE.Vector3(x * 1.4, 3.8 - z * 0.62, y * 1.4);

    if (v.rk4Submode === 'spherical') {
      const configs: [number, THREE.Material][] = [
        [0.25, mats.parax],
        [0.55, mats.parax],
        [0.95, mats.outer],
        [1.35, mats.outer],
      ];
      for (const [r0, mat] of configs) {
        const tr = traceGeneralRay(fieldDataset, { x0: r0, y0: 0, zStart: -12, zEnd: 15 }, v.rk4CurrentA, v.rk4VoltageKv, {
          step: 0.08,
        });
        for (const sign of [1, -1]) {
          const pts = tr.points
            .filter((p) => p.z >= -4 && p.z <= 14.2)
            .map((p) => mapPt(p.x * sign, p.y * sign, p.z));
          addTube(pts, 0.036, mat);
        }
      }
    } else if (v.rk4Submode === 'chromatic') {
      const energies: [number, THREE.Material][] = [
        [v.rk4VoltageKv * 0.82, mats.slow],
        [v.rk4VoltageKv, mats.parax],
        [v.rk4VoltageKv * 1.18, mats.fast],
      ];
      for (const [kv, mat] of energies) {
        const tr = traceGeneralRay(fieldDataset, { x0: 0.72, y0: 0, zStart: -12, zEnd: 15 }, v.rk4CurrentA, kv, {
          step: 0.08,
        });
        for (const sign of [1, -1]) {
          const pts = tr.points
            .filter((p) => p.z >= -4 && p.z <= 14.2)
            .map((p) => mapPt(p.x * sign, p.y * sign, p.z));
          addTube(pts, 0.04, mat);
        }
      }
    } else {
      const quad = { gx: v.rk4QuadGx, gy: 0 };
      const axes: [[number, number], THREE.Material][] = [
        [[0.58, 0], mats.outer],
        [[-0.58, 0], mats.outer],
        [[0, 0.58], mats.parax],
        [[0, -0.58], mats.parax],
      ];
      for (const [[x0, y0], mat] of axes) {
        const tr = traceGeneralRay(fieldDataset, { x0, y0, zStart: -12, zEnd: 15 }, v.rk4CurrentA, v.rk4VoltageKv, {
          step: 0.08,
          quadrupole: quad,
        });
        const pts = tr.points.filter((p) => p.z >= -4 && p.z <= 14.2).map((p) => mapPt(p.x, p.y, p.z));
        addTube(pts, 0.04, mat);
      }
    }
  }

  let buildKey = '';
  function draw(v: SpotSceneView) {
    lastView = v;
    const night = slot.isNight() ? 1 : 0;
    for (const m of Object.values(alloy)) m.uniforms.night.value = night;

    const nextKey = [
      v.viewMode,
      v.rk4Submode,
      Math.round(v.defocusNm),
      Math.round(v.sphericalShiftNm),
      Math.round(v.residualAstigNm),
      Math.round(v.residualAstigDeg),
      Math.round(v.chromaticShiftNm),
      v.stigXNorm.toFixed(2),
      v.stigYNorm.toFixed(2),
      v.useSpherical,
      v.useAstig,
      v.useChromatic,
      v.rk4CurrentA.toFixed(2),
      v.rk4VoltageKv.toFixed(1),
      v.rk4QuadGx.toFixed(4),
      !!fieldDataset,
    ].join('|');

    if (nextKey !== buildKey) {
      buildKey = nextKey;
      clearDynamic();
      updateStigmatorPoles(v.stigXNorm, v.stigYNorm);
      if (v.viewMode === 'rk4' && fieldDataset) {
        buildRK4Validation(v);
      } else {
        buildFocalEnvelope(v);
      }
    }

    const cw = host.clientWidth || 640;
    const ch = host.clientHeight || 360;
    const aspect = cw / ch;
    const half = v.pitch > 65 ? 7.2 : 7.8;
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    const a = (v.yaw * Math.PI) / 180;
    const b = (v.pitch * Math.PI) / 180;
    const targetY = v.pitch > 65 ? 4.1 : 1.35;
    camera.position.set(
      36 * Math.sin(a) * Math.cos(b),
      targetY + 36 * Math.sin(b),
      36 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(0, targetY, 0);
    camera.updateProjectionMatrix();

    slot.render(scene, camera, 0xf2f1eb, 0x161a1d);
  }

  slot = createStageSlot(host, {
    ariaLabel: '极靴、八极消像散器与焦区三维视图，可拖动或用方向键旋转',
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
    setFieldDataset(ds: LensFieldDataset) {
      fieldDataset = ds;
      buildKey = '';
      if (lastView) draw(lastView);
    },
    draw,
    destroy() {
      resize.disconnect();
      clearDynamic();
      staticGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      });
      for (const m of Object.values(mats)) m.dispose();
      for (const m of Object.values(alloy)) m.dispose();
      slot.destroy();
    },
  };
}
