import {socketRing} from './machining';
// 首页可交互 SEM 整机教学参考构型半剖三维场景（复用第三篇同源车削/拉丝 Shader 材质库）。
// 自上而下：高压电子枪 → C1/C2 双聚光镜 → 光阑/偏转扫描段 → 锥形极靴物镜 → 真空样品室（ET/BSE 探测器、五轴样品台、侧向抽气法兰）。
import { chamberWall } from "./housing";
import { ease, approach, chamberScale, type ChamberTarget } from './chamber-transition';
import { traceET, atTime } from '../physics/collection';
import { accessories, sampleStage } from './chamber-assembly';
import { defaultWD } from '../physics/chamber';
import type { GunId } from '../physics/aberration/optical-model';
import { cartridge, gunHousing } from './gun-assembly';
import * as THREE from 'three';
import { instrumentAlloys, contactPass } from '../visualization/renderer/instrument-studio';
import { type AlloyName } from '@/visualization/renderer/alloy-materials';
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
  gun?: GunId;
  exterior?: boolean;
  inspect?: {name:string; y:number; chapter:number; anchor:string};
  passage?: { target: ChamberTarget; progress: number };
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
  const studio = contactPass();
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-18, 18, 16, -16, 0.1, 240);
  const root = new THREE.Group();
  scene.add(root);

  // 为整机不同功能分区建立独立材质克隆，便于按 8 篇目录精准高亮对应结构
  const regionMats: Record<string, Record<AlloyName, THREE.ShaderMaterial>> = {
    gun: instrumentAlloys(),
    condenser: instrumentAlloys(),
    objective: instrumentAlloys(),
    detectors: instrumentAlloys(),
    stage: instrumentAlloys(),
    vacuum: instrumentAlloys(),
  };

  const shell: THREE.Object3D[] = [];
  const cut: THREE.Object3D[] = [];

  function makeRegionHelpers(regionKey: keyof typeof regionMats) {
    return createGeometryHelpers(root, regionMats[regionKey], shell, cut, true);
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
  const insert = hGun.group(gunGroup);
  insert.position.y = 9.53;
  const gunScale = new THREE.Vector3(1.075,.84,1.075), localScale = new THREE.Vector3(1,1,1);
  gunHousing(insert,hGun,shell);
  hGun.barrel(gunGroup,.74,1.06,12.21,12.49,'steel','section');
  hGun.barrel(gunGroup,2.2,3.3,7.85,8.02,'edge','edge');
  const cartridges = new Map<GunId, THREE.Group>();
  function selectGun(id: GunId) {
    if (!cartridges.has(id)) {
      const holder=hGun.group(insert);
      const start = shell.length;
      cartridge(holder,hGun,id);
      for (let k=start;k<shell.length;k++) shell[k].visible=false;
      cartridges.set(id,holder);
    }
    for (const [key,model] of cartridges) model.visible = key===id;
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

  // 上下级外套的车削肩与压环
  for (const low of [2.3,5.05]) {
    hCond.part(condGroup,[[3.74,low],[3.96,low],[3.96,low+.16],[3.82,low+.34],
      [3.82,low+2.13],[3.96,low+2.3],[3.74,low+2.3]],'iron','section');
    hCond.barrel(condGroup,3.75,3.97,low+2.30,low+2.39,'edge','edge');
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
  // 环形承座连接外磁轭与腔顶，不封住最内侧物镜通孔。
  hObj.part(objGroup,[[3.5,-1.98],[3.72,-1.98],[4.13,-2.46],[4.44,-2.46],
    [4.44,-2.73],[3.37,-2.73],[3.06,-2.1]],'steel','section');
  hObj.barrel(objGroup,3.25,3.78,-2.02,-1.83,'edge','edge');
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
  hObj.barrel(objGroup, 1.58, 2.48, -1.45, 0.05, 'wire', 'liner', 64);
  for(let index=0;index<6;index++){
    const lap=hObj.mesh(objGroup,new THREE.TorusGeometry(1.61,.09,8,56,PI),'wire');
    lap.rotation.x=-PI/2;
    lap.position.y=-1.28+index*.22;
  }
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
  chamberWall(hVac, vacGroup, shell, cut);
  // 样品室上盖板（连接物镜基座）
  hVac.barrel(vacGroup, 3.35, 6.95, -3.3, -2.8, 'iron', 'section', 96);
  hVac.barrel(vacGroup, 3.35, 6.98, -2.8, -2.72, 'lip', 'lip', 96);
  socketRing(hVac,vacGroup,-2.72,6.36,16,.183,shell);
  hVac.barrel(vacGroup,4.46,5.19,-2.735,-2.54,'steel','section');
  hVac.barrel(vacGroup,5.18,5.37,-2.735,-2.66,'edge','edge');
  hVac.barrel(vacGroup,6.47,6.81,-3.86,-3.59,'steel','section');
  hVac.barrel(vacGroup,6.49,6.68,-3.97,-3.85,'edge','edge');
  // Auxiliary port is explicitly capped. It does not imply a working pump line.
  const rightPort = hVac.group(vacGroup);
  rightPort.position.set(6.33,-7.2,-.32);
  rightPort.rotation.z=-PI/2;
  for(const [back,front,r,finish] of [
    [0,.42,1.51,'edge'],[.37,1.21,1.24,'steel'],[1.12,1.46,1.77,'iron'],
    [1.46,1.53,1.69,'edge'],[1.53,1.76,1.77,'steel'],[1.76,1.82,1.19,'shield'],
    [1.82,1.87,1.06,'iron']
  ] as const) hVac.mesh(rightPort,new THREE.CylinderGeometry(r,r,front-back,64),finish).position.y=(front+back)/2;
  socketRing(hVac,rightPort,1.76,1.45,8,.14);
  // Vertical stiffeners land on both flanges; keep the section unobstructed.
  for(const sign of [-1,1]){
    const rib=hVac.group(vacGroup);
    rib.rotation.y=sign*1.11;
    for(const [r,w,d,finish] of [[6.54,.58,.34,'shield'],[6.73,.27,.08,'lip']] as const)
      hVac.mesh(rib,new THREE.BoxGeometry(w,5.98,d),finish).position.set(0,-6.94,-r);
  }

  // -------------------------------------------------------------------------
  // Front stiffeners complete the same pitch when the half section closes.
  for (const side of [-1,1]) {
    const rib=hVac.group(vacGroup);
    shell.push(rib);
    rib.rotation.y=side*.79;
    hVac.mesh(rib,new THREE.BoxGeometry(.58,5.98,.34),'shield').position.set(0,-6.94,6.54);
    hVac.mesh(rib,new THREE.BoxGeometry(.27,5.98,.08),'lip').position.set(0,-6.94,6.73);
  }
  // 5. 探测系统：左侧 ET 二次电子探测器 + 物镜下环形 BSE 探头（y = -6.5 .. -3.8）
  // -------------------------------------------------------------------------
  const detGroup = hDet.group();
  const instruments = accessories(regionMats.detectors, defaultWD, true, 0, false, true);
  instruments.scale.setScalar(chamberScale);
  instruments.position.y = -6.43;
  detGroup.add(instruments);

  // -------------------------------------------------------------------------
  // 6. 五轴精密样品台与样品托（y = -10.2 .. -5.9）
  // -------------------------------------------------------------------------
  const stageGroup = hStage.group();
  hStage.mesh(stageGroup,new THREE.CylinderGeometry(2.48,2.7,.25,64),'edge').position.y=-10.215;
  for(const x of [-1.3,1.3])
    hStage.mesh(stageGroup,new THREE.BoxGeometry(.26,.18,3.4),'lip').position.set(x,-9.55,-.35);
  // 底部 X/Y 直线滑轨座
  hStage.mesh(stageGroup, new THREE.BoxGeometry(4.4, 0.58, 3.8), 'iron').position.set(0, -9.85, -0.35);
  hStage.mesh(stageGroup, new THREE.BoxGeometry(3.4, 0.52, 3.2), 'steel').position.set(0, -9.2, -0.3);
  hStage.mesh(stageGroup, new THREE.CylinderGeometry(1, 1.28, 0.7, 40), 'iron').position.set(0, -8.59, 0);
  const table = sampleStage(regionMats.stage, 0, 0);
  table.scale.setScalar(chamberScale);
  table.position.y = -6.43;
  stageGroup.add(table);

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
  const flight = traceET(250, 1, defaultWD);
  const toScene = ([x,y,z]: number[]) => hCond.vec(x * chamberScale, -6.43 + y * chamberScale, z * chamberScale);
  const seArc = hCond.line(beamOverlay, flight.path.map(toScene), 0x05847a, 0.85, true);
  const signal = hCond.mesh(beamOverlay, new THREE.SphereGeometry(0.096, 14, 10), hCond.basic(0x008576, 1));

  // 物镜下方焦区/扫描微区高亮环（第四篇、第六篇、第八篇显现）
  const focusHalo = hCond.mesh(
    beamOverlay,
    new THREE.TorusGeometry(0.98, 0.045, 8, 48),
    hCond.basic(0x05847a, 0.85)
  );
  focusHalo.rotation.x = PI / 2;
  focusHalo.position.set(0, -6.38, 0);

  // 导览标记属于屏幕定位，不代表电子束的实际直径。
  const locator = hCond.mesh(beamOverlay, new THREE.RingGeometry(.32,.38,48),hCond.basic(0xa84212));
  // 仅在朝向剖面时可见。
  (locator.material as THREE.MeshBasicMaterial).depthTest = false;
  locator.renderOrder = 6;
  // 束流流动电子粒子
  const particleCount = 14;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.095, 10, 8),
    hCond.basic(0xff8e2b, 0.96),
    particleCount
  );
  particles.frustumCulled = false;
  beamOverlay.add(particles);

  // Basic materials normally receive the canvas sRGB transform. Our depth
  // pass composites into a display-referred target instead.
  const adjusted = new Set<THREE.Material>();
  root.traverse(o=>{
    if (!(o instanceof THREE.Line || o instanceof THREE.Mesh)) return;
    const m=o.material;
    if ((m instanceof THREE.LineBasicMaterial || m instanceof THREE.MeshBasicMaterial) && !adjusted.has(m)){
      m.color.convertLinearToSRGB();
      adjusted.add(m);
    }
  });

  const ground = new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{strength:{value:0}},
    vertexShader:`varying vec2 q;
      void main(){q=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform float strength;
      void main(){
        vec2 p=abs(q);
        float base=1.-smoothstep(.42,.96,length(p));
        float foot=exp(-60.*dot(p-vec2(.52,.57),p-vec2(.52,.57)));
        gl_FragColor=vec4(.042,.047,.055,strength*(.18*base+.52*foot));
      }`,
  });
  const shadow=hVac.mesh(vacGroup,new THREE.PlaneGeometry(22.3,19.3),ground);
  shadow.rotation.x=-PI/2;
  shadow.position.y=-12.29;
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
      const hi = activeKeys.has(key) ? 0.18 : 0;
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

    selectGun(state.gun ?? 'tungsten');
    applyRegionHighlight(state.activeRegion);
    const enteringGun = state.passage?.target.gun ? state.passage.progress : 0;
    insert.scale.lerpVectors(gunScale,localScale,ease((enteringGun-.42)/.42));
    insert.position.y = 9.53 - .11*ease((enteringGun-.42)/.42);

    insertOptics.configure(state.configuration, state.detail);
    gunGroup.visible = vacGroup.visible = detGroup.visible = stageGroup.visible = !state.detail;
    let baseRange = Math.max(32.8, (state.detail ? 29 : 25.8) * h / w) / state.zoom;
    if(!state.detail && !state.inspect && state.zoom<1.15){
      // At oblique views the front corners of the square base project below
      // the round chamber. Keep them inside the aperture of the view.
      const reach=7.83*Math.abs(Math.sin(state.yaw))+7.45*Math.abs(Math.cos(state.yaw));
      const axis=Math.cos(state.pitch),rise=Math.abs(Math.sin(state.pitch));
      const bottom=(11.92+state.cy+1.8)*axis+reach*rise;
      const top=(16.09-state.cy-1.8)*axis+1.42*rise;
      baseRange=Math.max(baseRange,2.09*Math.max(bottom,top));
    }
    const { center, focus, range, yaw, pitch, offset } = state.passage
      ? approach(state, baseRange, h, state.passage.target, state.passage.progress)
      : { center: 0, focus: state.cy + 1.8, range: baseRange, yaw: state.yaw, pitch: state.pitch, offset: 0 };
    // 剖面只在前方可读。背面与大俯仰角不显示透视射线或内部引线。
    const closed=!!state.exterior;
    for(const m of shell)m.visible=closed;
    for(const m of cut)m.visible=!closed;
    ground.uniforms.strength.value=THREE.MathUtils.smoothstep(pitch,.01,.14);
    const facing = !closed && Math.cos(yaw) > .68 && Math.abs(pitch) < .57;
    beamOverlay.visible = facing && enteringGun < .67;
    insertOptics.setBeamVisible(facing);
    cam.top = range * (.5 + offset);
    cam.bottom = cam.top - range;
    cam.right = range * .5 * w / h;
    cam.left = -cam.right;
    if (state.passage?.target.gun) {
      const shift = (state.passage.target.horizontal ?? 0) * (cam.right - cam.left) * ease(state.passage.progress/.84);
      cam.left -= shift;
      cam.right -= shift;
    }
    cam.updateProjectionMatrix();

    cam.position.set(
      center + 92 * Math.sin(yaw) * Math.cos(pitch),
      focus + 92 * Math.sin(pitch),
      92 * Math.cos(yaw) * Math.cos(pitch)
    );
    cam.lookAt(center, focus, 0);
    cam.updateMatrixWorld();

    locator.visible = !!state.inspect;
    if (state.inspect?.y !== undefined) {
      locator.position.set(insertOptics.beamRadius(state.inspect.y,state.configuration),state.inspect.y,0);
      locator.quaternion.copy(cam.quaternion);
      locator.scale.setScalar(range/h*29);
    }
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < particleCount; k++) {
      const u = (state.t + k / particleCount) % 1;
      const yy = 13.05 - u * 19.45;
      particles.setMatrixAt(k, m4.makeTranslation(insertOptics.beamRadius(yy, state.configuration), yy, 0));
    }
    particles.instanceMatrix.needsUpdate = true;

    signal.visible = seArc.visible;
    signal.position.copy(toScene(atTime(flight, (state.t * 4) % 1)));
    studio.render(renderer,scene,cam);

    const project = (pt: [number, number, number]): [number, number] => {
      const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(cam);
      return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
    };

    const pinSet = state.detail ? detailPins.get(state.configuration)! : HOME_COLUMN_PINS;
    const pins: HomePinProjection[] = !facing ? [] : state.inspect ? [{
      id:'trace', label:state.inspect.name, chapterNumber:state.inspect.chapter,
      targetAnchor:state.inspect.anchor==='sap' && state.configuration==='mechanical' ? 'aperture3d' : state.inspect.anchor,
      region:state.activeRegion, side:-1, xy:project([locator.position.x,locator.position.y,0])
    }] : pinSet.map((pin) => ({
      ...pin,
      xy: project(pin.anchor3d),
    }));

    const stages = state.detail && Math.cos(yaw) > Math.cos(.6) && Math.abs(state.pitch) < 0.38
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
    studio.dispose();
    ground.dispose();
    renderer?.dispose();
  }

  return { render, dispose };
}
