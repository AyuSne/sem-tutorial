<script lang="ts">
  import {chapter,take,transfer} from '@/stores/experiment-transfer'
  import {sources,available,probe} from '@/physics/source'
  import type {GunId} from '@/physics/aberration/optical-model'
  import {onDestroy} from 'svelte'
  import { onMount } from 'svelte';
  import { getChapterPath } from '@/data/catalog';
  import { APERTURE_HOLES, type ApertureMetrics } from '@/physics/aperture-optics';
  import type { CondenserOpticsResult } from '@/physics/condenser-optics';
  import { SELECTOR_DISK_HOLES, type SelectorOpticsResult } from '@/physics/deflector-selector';
  import type { LensFieldDataset } from '@/physics/lens-field';
  import type { RaySample } from '@/physics/lens-ray';
  import {
    type RegisteredStation,
    type StationKind,
    chapterBridge,
  } from '@/stores/chapter-bridge';
  import { getStageHub } from '@/visualization/renderer/stage-hub';
  import type {
    ApertureCameraMotion,
    ApertureSceneController,
    ApertureStationState,
  } from '../scenes/aperture-scene';
  import type { CondenserSceneController, CondenserStationState } from '../scenes/condenser-scene';
  import type {
    LensCalcOutput,
    LensCameraMotion,
    LensSceneController,
    LensStationState,
    SceneLabel,
    SliceHit,
    VectorTag,
  } from '../scenes/lens-scene';
  import {
    ensureFieldDataset,
    getApertureScene,
    getCondenserScene,
    getLensScene,
    getSelectorScene,
  } from '../scenes/scene-registry';
  import type { SelectorSceneController, SelectorStationState } from '../scenes/selector-scene';
  import ApertureInspector from './ApertureInspector.svelte';
  import CondenserInspector from './CondenserInspector.svelte';
  import LensInspector from './LensInspector.svelte';
  import { lastTick, type ScanState } from '@/physics/scan-optics';
  import { createScanScene } from '../scenes/scan-scene';
  import Magnification from './Magnification.svelte';
  import MagnificationControls from './MagnificationControls.svelte';
  import ScanControls from './ScanControls.svelte';
  import DualDeflectionFigure from '../figures/DualDeflectionFigure.svelte';
  import SelectorInspector from './SelectorInspector.svelte';

  interface Props {
    id: string;
    kind: StationKind;
    seed: number;
    still: string;
    label: string;
  }

  let { id, kind, seed, still, label }: Props = $props();

  const baseUrl = (import.meta.env.BASE_URL || '/').endsWith('/')
    ? import.meta.env.BASE_URL || '/'
    : `${import.meta.env.BASE_URL}/`;
  const stillUrl = $derived(`${baseUrl}${still.replace(/^\/+/, '')}`);
  const ch08SphericalHref = $derived(`${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-spherical-derivation`);
  const ch08ProofHref = $derived(`${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-proof-oblique-incidence`);

  const INFO_TEXT: Record<StationKind, string> = {
    lens: '<b>轴对称教学物镜</b>　外径 28 mm，厚 14 mm，孔径 4 mm，极靴间隙 2.4 mm，线圈 288 匝。结构尺寸为教学设定。剖切与拆解只改变观察方式。<br>磁场按完整装配、恒定相对磁导率 1200 求解，网格 0.05 mm，外边界 36 mm。截面线取等磁通曲线，间距不表示场强。<br>电子从 z = −17 mm 平行入射，沿束流方向为正。用带相对论动量的洛伦兹方程积分。近轴焦点取入射半径 0.12 mm 的最近轴位置，超出计算域不外推。外圈射线半径 1.40 mm，单电子半径 1.08 mm（对比内电子 0.54 mm）。径向向外为正，沿束向俯视顺时针为正切向。忽略磁滞、饱和、空间电荷和能散。',
    condense:
      '<b>两级聚光镜（C1 + C2）教学装配</b>　默认交叉点直径 d₁ = 20 μm，物距 u₁ = 100 mm，C1 与 C2 间距 110 mm，喷射光阑位于两级之间，物镜光阑位于 C2 下方 52 mm。轴向等比，横向分段放大。<br>薄透镜缩倍给出有限物径的几何像径。截流取轴上物点，入射方向在半角 1.5 mrad 的近轴圆锥内按立体角均匀分布。两孔直径分别为 100 和 30 μm。按两孔共同接受的角域算通过率，不计有限源宽、空间电荷和高阶像差。',
    aperture:
      '<b>物镜光阑与双级直流对中</b>　呈现钼（Mo）五孔推拉薄片（10 / 20 / 30 / 60 / 120 μm）、加热自清洁电极、可伸缩金属波纹管与上方两级直流对中线圈（Shift / Tilt）。<br>会聚半角按光阑至样品等效距离 L = 10 mm 估算（α ≈ d / 2L），相对束流按孔面积比（以 30 μm 为 1.0×），球差与衍射趋势分别按 α³ 与 1/α 相对标度示意。对中模式模拟上游偏心入射，展示如何用上下线圈解耦平移与倾角。',
    scan: '<b>扫描线圈与支点</b>　用近轴主射线和两次等效偏转解释支点，不求解实际线圈场和物镜聚焦。上、下级到孔面的距离比为 145 : 72。双偏转时下级反向偏转，幅度为上级的 145/72 倍。青色磁场、蓝色横向受力按电子负电荷定向。横向放大，零件为教学装配。<br>下游等效限束孔只用于说明支点，首页选孔板位于扫描线圈上游。24 × 16 合成样品的灰度沿用前图。回扫消隐、时长放大，扫描驱动用相对量表示。<br><b>放大倍率</b>　XY 两级同比调整，设偏转与扫描电流成正比，物镜焦距固定。10 cm 为算例画幅。改用方形标样，保留逐行扫描的相对位置，以 16 行演示束路，右图预览 256 × 256 点的完整采样。两亮点中心距 36 nm，各自半高全宽 24 nm。琥珀色标尺表示束斑半高全宽，跨格数等于束斑宽度除以采样间距。用圆高斯束斑卷积、等间隔点采样，灰度范围固定。未计噪声、像差和样品相互作用。',
    selector:
      '<b>三级与四级偏转选孔</b>　多孔钼盘采用“中心主力孔（30 μm）+ 外围等半径环形 5 孔（7.5 / 10 / 20 / 60 / 120 μm）”排布。三级对称间距 b = c 下偏转比严格为 +1 : −2 : +1；四级上下双偏转比为 +1 : −1 : −1 : +1。<br>上述比例对应无回正误差的外围孔。参考孔偏置 500 μm，D1 至孔板 5 mm，物镜入口距 D1 为 13 mm。两、三级偏转面间隔 6 mm，四级偏转面位于 0、3、9、12 mm。近轴角以斜率表示。孔片厚度与孔径在三维图中为示意，剖面按平行束在两孔口的重叠计算，不计壁面散射。',
  };

  const TABS: Record<StationKind, readonly string[]> = {
    lens: ['结构', '磁场', '单电子', '聚焦'],
    condense: ['总览', '变焦锁焦', '结构'],
    aperture: ['选孔光圈', '电子对中', '结构'],
    scan: ['XY 线圈', '扫描支点', '逐行扫描', '放大倍率'],
    selector: ['偏转选孔', '多孔盘', '归轴与偏心'],
  };

  const PART_NOTES: Record<string, string> = {
    iron: '磁轭为磁通提供低磁阻的闭合回路。',
    shoe: '上下极靴相隔 2.4 mm，磁场高度集中在窄缝附近。',
    copper: '线圈的 12 层漆包铜线，每层 24 匝。',
    shield: '外层高磁导率磁屏蔽筒，隔绝实验室杂散交流磁场。',
    water: '环绕聚光镜的循环水冷套，防止线圈发热导致焦距热漂移。',
    lens: '上下两级串联聚光镜，用乘法接力实现高倍率缩小。',
    tube: '中央不锈钢真空束流管，电子束沿管心高真空通道飞行。',
    ap: '钼片微孔光阑，直接拦截外围高像差电子。',
    moly: '耐高温钼（Mo）薄片，并排钻有 10–120 μm 五档精密微孔。',
    bellows: '可伸缩金属波纹管，保证高真空密封下外部推拉换孔。',
    coils: '上下两级直流对中线圈，以纯平移和纯倾角把电子束送入磁轴。',
    heater: '陶瓷绝缘加热电极，持续加温防止碳氢化合物烤焦堵孔。',
  };

  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(n, min));

  type AnyStationState =
    | LensStationState
    | CondenserStationState
    | ApertureStationState
    | ScanState
    | SelectorStationState;

  function makeDefaultState(k: StationKind, sSeed: number): AnyStationState {
    if (k === 'lens') {
      return {
        kind: 'lens',
        mode: sSeed,
        I: 1.8,
        V: 15,
        sign: 1,
        probe: -1.2,
        t: 0.435,
        vector: -1,
        spread: 0,
        labels: true,
        cut: true,
        bare: false,
        flux: sSeed === 2,
        pair: false,
        part: '',
        preview: '',
        play: false,
        particles: false,
        slice: false,
        sliceLock: false,
        z: 8.6,
      };
    }
    if (k === 'scan') {
      return { kind:'scan', mode:1, drive:100, spotNm:50, axis:'X', dual:true, direction:1, offset:73, fan:true, t:0,
        play:false, particles:false, cut:true, labels:true, spread:0, part:'', preview:'', detail:'' };
    }
    if (k === 'condense') {
      return {
        kind: 'condense',
        detail: '',
        mode: 0,
        v1: 10,
        v2: 10,
        zoomLock: true,
        cut: true,
        labels: true,
        spread: 0,
        part: '',
        preview: '',
        play: true,
        particles: true,
        t: 0,
      };
    }
    if (k === 'aperture') {
      return {
        kind: 'aperture',
        detail: '',
        mode: 0,
        holeIdx: 2,
        shift: 0,
        tilt: 0,
        cut: true,
        labels: true,
        spread: 0,
        part: '',
        preview: '',
        play: true,
        particles: true,
        t: 0,
      };
    }
    return {
      kind: 'selector',
      detail: '',
      mode: 0,
      stages: chapterBridge.getInitialDeflectStages(),
      diskHole: 1,
      thick: 45,
      misalign: 0,
      cut: true,
      labels: true,
      spread: 0,
      part: '',
      preview: '',
      play: true,
      particles: true,
      t: 0,
    };
  }

  function makeDefaultCamera(st: AnyStationState, view: '3d' | 'front' | 'top' = '3d'): ApertureCameraMotion {
    if (st.kind === 'lens') {
      return {
        cy: 0,
        fov: [25, 32, 12, 37][st.mode] ?? 25,
        pitch: view === 'top' ? 1.569 : view === 'front' ? 0 : [0.34, 0.05, 0.09, 0.13][st.mode] ?? 0.34,
        yaw: view === '3d' ? [-0.22, 0, 0.63, -0.08][st.mode] ?? -0.22 : 0,
        zoom: 1,
        spread: st.spread,
      };
    }
    if (st.kind === 'scan') {
      const coil = st.mode===0;
      return {
        cy: coil ? 8 : st.detail ? -12.08 : -2.25,
        fov: coil ? 19 : st.detail ? 12.3 : 29,
        yaw: view==='3d' ? coil ? -.48 : -.2 : 0,
        pitch: view==='top' ? 1.569 : view==='front' ? 0 : coil ? .96 : st.mode>=2 ? .44 : .28,
        zoom:1, spread:0
      };
    }
    if (st.kind === 'condense') {
      return {
        cy: st.detail === 'spray' ? -2 : st.detail === 'd2' ? 1 : st.detail === 'd3' ? -10 : -.4,
        fov: st.detail === 'spray' ? 6 : st.detail ? 10 : 33,
        pitch: view === 'top' ? 1.56 : view === 'front' ? 0 : [0.18, 0.14, 0.26][st.mode] ?? 0.18,
        yaw: st.detail ? 0 : view === '3d' ? [-0.28, -0.18, -0.36][st.mode] ?? -0.28 : 0,
        zoom: 1,
        spread: st.spread,
      };
    }
    if (st.kind === 'aperture') {
      return {
        cy: st.detail ? -1.6 : 0.2,
        fov: st.detail ? 8.5 : 29,
        pitch: view === 'top' ? 1.56 : view === 'front' ? 0 : st.detail ? .79 : [0.28, 0.16, 0.3][st.mode] ?? 0.28,
        yaw: st.detail ? 0 : view === '3d' ? [-0.32, -0.14, -0.4][st.mode] ?? -0.32 : 0,
        zoom: 1,
        spread: st.spread,
        stripX: st.mode === 1 ? 0 : -APERTURE_HOLES[st.holeIdx].x,
      };
    }
    return {
      cy: st.detail ? 0 : st.mode === 1 ? 1.2 : -.2,
      fov: st.detail ? 13 : st.mode === 1 ? 12 : 28,
      pitch: view === 'top' ? 1.56 : view === 'front' ? 0 : [0.22, 1.08, 0.2][st.mode] ?? 0.22,
      yaw: view === '3d' ? (st.detail ? -.12 : [-0.18, 0, -0.24][st.mode] ?? -0.32) : 0,
      zoom: 1,
      spread: st.spread,
    };
  }

  // 响应式状态
  let s = $state<AnyStationState>(makeDefaultState(kind, seed));
  let hydrated = $state(false);
  let webglAvailable = $state(true);
  let ready = $state(false);
  let showInfo = $state(false);
  let activeView = $state<'3d' | 'front' | 'top' | ''>(kind === 'lens' && seed === 1 ? 'front' : '3d');
  let isExpanded = $state(false);

  // 渲染回传给 UI 的轻量数据
  let fieldData = $state<LensFieldDataset | null>(null);
  let lensCalc = $state<LensCalcOutput | null>(null);
  let lensNow = $state<RaySample | null>(null);
  let lensPairNow = $state<RaySample | null>(null);
  let sliceHits = $state<SliceHit[]>([]);
  let condenseMetrics = $state<CondenserOpticsResult | null>(null);
  let apertureMetrics = $state<ApertureMetrics | null>(null);
  let selectorMetrics = $state<SelectorOpticsResult | null>(null);

  interface PlacedLabel extends SceneLabel {
    k: number;
    u: number;
    ex: number;
    right: boolean;
  }

  let placedLabels = $state<PlacedLabel[]>([]);
  let vecTags = $state<VectorTag[]>([]);
  let rulerWidth = $state(0);
  let rulerText = $state('');
  let rulerVisible = $state(false);

  let partNote = $derived.by(() => {
    const p = s.preview || s.part;
    return p && s.labels ? PART_NOTES[p] || '' : '';
  });

  // Tab 下划线滑块位置
  let tabsEl = $state<HTMLDivElement | null>(null);
  let tabIndicatorStyle = $state('');

  function updateTabIndicator() {
    if (!tabsEl) return;
    const btns = tabsEl.querySelectorAll<HTMLButtonElement>('button[data-mode]');
    const activeBtn = btns[s.mode];
    if (!activeBtn) return;
    const w = activeBtn.offsetWidth;
    const left = activeBtn.offsetLeft;
    if (w > 0) {
      tabIndicatorStyle = `width:${w}px;transform:translateX(${left}px)`;
    }
  }

  $effect(() => {
    void s.mode;
    requestAnimationFrame(updateTabIndicator);
  });

  // 响应式绑定 ResizeObserver，确保 hydrated 切出 stageEl 后及弹窗展开/缩放时实时重算三维画幅与 SVG 引线坐标
  $effect(() => {
    if (!stageEl || !hydrated || !webglAvailable) return;
    const ro = new ResizeObserver(() => {
      updateTabIndicator();
      ask();
    });
    ro.observe(stageEl);
    return () => ro.disconnect();
  });

  // DOM 引用
  let slotEl = $state<HTMLElement | null>(null);
  let benchEl = $state<HTMLDivElement | null>(null);
  let stageEl = $state<HTMLDivElement | null>(null);
  let snapshotEl = $state<HTMLCanvasElement | null>(null);

  // 非响应式高频渲染内部态
  let m: ApertureCameraMotion = makeDefaultCamera(s, kind === 'lens' && seed === 1 ? 'front' : '3d');
  let to: ApertureCameraMotion = { ...m };
  let visible = false;
  let dirty = true;
  let userPinned = false;
  let borrowed = false;
  let sweepElapsed = 0;
  let amplitudeMove: {from:number; to:number; elapsed:number} | null = null;
  let trackedLensKey = '';

  let lensCtrl: LensSceneController | null = null;
  let condenseCtrl: CondenserSceneController | null = null;
  let apertureCtrl: ApertureSceneController | null = null;
  let scanCtrl: ReturnType<typeof createScanScene> | null = null;
  let selectorCtrl: SelectorSceneController | null = null;

  let stationRecord: RegisteredStation;

  function ask(prioritize = false) {
    dirty = true;
    if (prioritize && stationRecord) chapterBridge.prioritize(stationRecord);
    else chapterBridge.requestTick();
  }

  function mountCanvas() {
    const hub = getStageHub();
    if (!hub.hasWebGL || !snapshotEl) return;
    const live = chapterBridge.getLiveStation();
    if (live === stationRecord) return;
    if (live) live.freezeCanvas();
    snapshotEl.replaceWith(hub.canvas);
    chapterBridge.setLiveStation(stationRecord);
  }

  function freezeCanvas() {
    const hub = getStageHub();
    if (chapterBridge.getLiveStation() !== stationRecord || !snapshotEl) return;
    if (hub.canvas.width && hub.canvas.height) {
      snapshotEl.width = hub.canvas.width;
      snapshotEl.height = hub.canvas.height;
      snapshotEl.getContext('2d')?.drawImage(hub.canvas, 0, 0);
    }
    hub.canvas.replaceWith(snapshotEl);
    chapterBridge.setLiveStation(null);
  }

  function recalcLens() {
    if (s.kind !== 'lens' || !lensCtrl) return;
    mountCanvas();
    lensCalc = lensCtrl.calc(s);
    trackedLensKey = `${s.sign},${s.I},${s.V}`;
  }

  function jumpLensZ(zMm: number) {
    if (s.kind !== 'lens') return;
    if (
      chapterBridge.getLiveStation() !== stationRecord ||
      !lensCalc ||
      trackedLensKey !== `${s.sign},${s.I},${s.V}`
    ) {
      recalcLens();
    }
    if (!lensCalc) return;
    const a = lensCalc.dataset.out;
    const idx = clamp(Math.round((zMm + 17) / 0.04), 0, a.length - 1);
    s.t = a[idx].t / a[a.length - 1].t;
    s.play = false;
    to.cy = m.cy = -zMm;
  }

  function setDirection(val: '3d' | 'front' | 'top') {
    Object.assign(to, makeDefaultCamera(s, val));
    if (s.kind === 'lens' && s.mode === 2 && lensNow) to.cy = -lensNow.z;
    if (s.kind === 'lens' && s.mode === 0) to.fov = (val === 'top' ? 34 : 26) + s.spread * 12;
    activeView = val;
  }

  function chooseMode(mode: number, reset = false) {
    if (reset) {
      Object.assign(s, makeDefaultState(kind, mode));
    }
    s.mode = mode;
    if (s.kind !== 'lens') {
      s.detail = '';
      if (borrowed) s.labels = true;
    }

    if (s.kind === 'lens') {
      s.slice = false;
      s.play = false;
      s.particles = false;
      s.preview = '';
      s.vector = -1;
      s.part = '';
      s.bare = false;
      s.spread = 0;
      s.cut = true;
      if (mode === 2) s.flux = true;
      if (mode !== 2) s.pair = false;
      setDirection(mode === 1 ? 'front' : '3d');
      if (mode === 2 && lensCtrl) jumpLensZ(-1.8);
    } else if (s.kind === 'scan') {
      amplitudeMove = null;
      s.play = false;
      s.cut = true;
      setDirection('3d');
    } else if (s.kind === 'condense') {
      s.part = '';
      s.preview = '';
      s.spread = 0;
      s.cut = true;
      s.play = mode !== 2;
      s.particles = mode !== 2;
      setDirection('3d');
    } else if (s.kind === 'aperture') {
      s.part = '';
      s.preview = '';
      s.spread = 0;
      s.cut = true;
      s.play = mode !== 2;
      s.particles = mode !== 2;
      if (mode === 1) {
        s.holeIdx = 2;
        if (reset) {
          s.shift = 0;
          s.tilt = 0;
        }
      }
      setDirection(mode === 1 ? 'front' : '3d');
    } else {
      s.part = '';
      s.preview = '';
      s.spread = 0;
      s.cut = true;
      s.play = true;
      s.particles = true;
      if (mode !== 2) s.misalign = 0;
      if (s.stages === 2) s.misalign = 0;
      setDirection('3d');
    }
    if (s.kind !== 'lens' && matchMedia('(prefers-reduced-motion: reduce)').matches) s.play = false;
    ask(true);
  }

  function runCommand(cmd: string) {
    if (cmd.startsWith('detail:') && s.kind !== 'lens') {
      const value = cmd.slice(7);
      if (s.kind === 'condense') s.detail = value === 'd2' || value === 'd3' || value === 'spray' ? value : '';
      if (s.kind === 'aperture') s.detail = value === 'strip' ? value : '';
      if (s.kind === 'selector') s.detail = value === 'bore' ? value : '';
      s.cut = true;
      s.part = s.preview = '';
      setDirection('3d');
      ask(true);
      return;
    }
    if (cmd === 'reset') {
      chooseMode(s.mode, true);
      return;
    }
    if (cmd === 'expand') {
      if (chapterBridge.getExpandedStation() === stationRecord) {
        document.dispatchEvent(new CustomEvent('atlas-close-expand'));
      } else {
        chapterBridge.openStationModal(stationRecord, false);
      }
      return;
    }
    if (cmd === 'info') {
      showInfo = !showInfo;
      return;
    }
    if (cmd === 'plus' || cmd === 'minus') {
      to.zoom = clamp(to.zoom * (cmd === 'plus' ? 1.22 : 1 / 1.22), 0.6, 3.5);
      ask(true);
      return;
    }
    if (s.kind === 'scan') {
      if (cmd.startsWith('width:')) {
        const drive = Number(cmd.slice(6));
        amplitudeMove = {from:s.drive, to:drive, elapsed:0};
      }
      if (cmd === 'X' || cmd === 'Y') s.axis = cmd;
      if (cmd === 'reverse') s.offset *= -1;
      if (cmd === 'single' || cmd === 'dual') s.dual = cmd === 'dual';
      if (cmd === 'fan') s.fan = !s.fan;
      if (cmd === 'sample') {
        s.detail = s.detail ? '' : 'sample';
        setDirection(s.detail ? 'top' : '3d');
      }
      if (cmd === 'play' && s.mode >= 2 && s.t >= lastTick) s.t = 0;
      if (cmd === 'play') sweepElapsed = 0;
    }
    if (cmd === 'play') {
      if (s.kind === 'lens' && s.mode === 2 && s.t >= 0.999) s.t = 0;
      s.play = !s.play;
      s.particles = true;
      ask(true);
      return;
    }
    if (cmd === 'cut') {
      s.cut = !s.cut;
      s.part = '';
      s.preview = '';
    }
    if (cmd === 'labels') {
      s.labels = !s.labels;
      s.part = '';
      s.preview = '';
    }

    if (s.kind === 'lens') {
      if (cmd === 'flip') s.sign = s.sign === 1 ? -1 : 1;
      if (cmd === 'bare') {
        s.part = '';
        s.preview = '';
        s.bare = !s.bare;
        s.spread = to.spread = 0;
        to.fov = 26;
      }
      if (cmd === 'flux') s.flux = !s.flux;
      if (cmd === 'pair') s.pair = !s.pair;
      if (cmd === 'slice') {
        s.slice = !s.slice;
        setDirection('3d');
        if (s.slice) {
          to.pitch = 0.3;
          to.fov = 43;
          to.cy = -1.5;
        }
      }
      if (cmd === 'sliceLock') s.sliceLock = !s.sliceLock;
      if (cmd === 'edge' || cmd === 'axis') {
        const target = cmd === 'edge' ? lensCalc?.outer : lensCalc?.focus;
        if (target !== null && target !== undefined) s.z = +target.toFixed(2);
      }
      if (cmd === 'entrance' || cmd === 'middle' || cmd === 'exit' || cmd === 'far') {
        userPinned = false;
        const map = { entrance: -1.8, middle: 0, exit: 1.8, far: 6.0 };
        jumpLensZ(map[cmd]);
      }
      if (cmd.startsWith('vec')) {
        const idx = Number(cmd.slice(3));
        s.vector = s.vector === idx ? -1 : idx;
      }
      if (cmd === 'iron' || cmd === 'shoe' || cmd === 'copper') {
        s.part = s.part === cmd ? '' : cmd;
      }
    } else if (s.kind === 'condense') {
      if (cmd === 'zoomLock') s.zoomLock = !s.zoomLock;
      if (cmd === 'presetHiRes') {
        s.mode = 0;
        s.v1 = 8;
        s.v2 = 10;
      }
      if (cmd === 'presetEDS') {
        s.mode = 0;
        s.v1 = 46;
        s.v2 = 32;
      }
      if (cmd === 'shield' || cmd === 'water' || cmd === 'lens' || cmd === 'tube' || cmd === 'ap') {
        s.part = s.part === cmd ? '' : cmd;
      }
    } else if (s.kind === 'aperture') {
      if (cmd.startsWith('hole')) {
        s.holeIdx = Number(cmd.slice(4));
        to.stripX = -APERTURE_HOLES[s.holeIdx].x;
      }
      if (cmd === 'alignZero') {
        s.shift = 23;
        s.tilt = 0;
      }
      if (cmd === 'alignMiss') {
        s.shift = -12;
        s.tilt = 9.5;
      }
      if (cmd === 'moly' || cmd === 'bellows' || cmd === 'coils' || cmd === 'heater') {
        s.part = s.part === cmd ? '' : cmd;
      }
    } else if (s.kind === 'selector') {
      if (cmd === 'st2' || cmd === 'st3' || cmd === 'st4') {
        s.stages = Number(cmd.slice(2)) as 2 | 3 | 4;
        if (s.stages === 2) s.misalign = 0;
        if (borrowed) chapterBridge.syncInlineDeflectButtons(s.stages);
        else chapterBridge.syncDeflectUrl(s.stages);
      }
      if (cmd.startsWith('dhole')) {
        s.diskHole = Number(cmd.slice(5));
      }
      if (cmd === 'misZero') s.misalign = 0;
      if (cmd === 'misBad') s.misalign = -0.75;
    }

    if (chapterBridge.getExpandedStation() === stationRecord && cmd !== 'expand' && cmd !== 'info') {
      document.dispatchEvent(new CustomEvent('atlas-clear-tour-step'));
    }
    ask(true);
  }

  function layoutLabels(raw: SceneLabel[], w: number, h: number): PlacedLabel[] {
    if (Math.abs(m.yaw) >= 1.4 || Math.abs(m.pitch) >= 1.15) return [];
    if (s.kind === 'aperture' && s.detail) {
      if (Math.abs(m.yaw) > .6 || m.zoom < .9) return [];
      return raw.filter(({xy:[x]}) => x > 22 && x < w-22).map((item) => {
        const [x,y] = item.xy;
        const right = x >= w/2;
        const odd = raw.indexOf(item) % 2;
        return { ...item, u:x, ex:x, k:clamp(y + (odd ? 1 : -1)*h*.21, 28, h-65), right };
      });
    }
    const placeSide = (items: SceneLabel[]) => {
      const minGap = 26;
      const topLim = 34;
      const botLim = h - 52;
      const arr = items
        .map((it) => ({
          ...it,
          k: clamp(it.xy[1] + (it.xy[1] < h * 0.49 ? -1 : 1) * Math.min(36, h * 0.09), topLim, botLim),
        }))
        .sort((a, b) => a.k - b.k);
      for (let i = 1; i < arr.length; i++) {
        if (arr[i].k < arr[i - 1].k + minGap) arr[i].k = arr[i - 1].k + minGap;
      }
      if (arr.length && arr[arr.length - 1].k > botLim) {
        arr[arr.length - 1].k = botLim;
        for (let i = arr.length - 2; i >= 0; i--) {
          if (arr[i].k > arr[i + 1].k - minGap) arr[i].k = Math.max(topLim, arr[i + 1].k - minGap);
        }
      }
      return arr;
    };

    const valid = raw.filter(({ xy: [x, y] }) => x >= 3 && x <= w - 3 && y >= 5 && y <= h - 5);
    const merged = placeSide(valid.filter((l) => l.side <= 0)).concat(
      placeSide(valid.filter((l) => l.side > 0))
    );
    return merged.map((item) => {
      const u = item.side > 0 ? w - 16 : 16;
      const ex = u - item.side * (w < 440 ? 46 : 66);
      return { ...item, u, ex, right: item.side === 1 };
    });
  }

  function renderNow() {
    if (!ready) return;
    if (s.kind === 'lens') {
      if (!lensCtrl) return;
      if (chapterBridge.getLiveStation() !== stationRecord || trackedLensKey !== `${s.sign},${s.I},${s.V}`) {
        recalcLens();
      }
      if (s.mode === 2 && lensCalc) {
        const a = lensCalc.dataset.out;
        const tTarget = s.t * a[a.length - 1].t;
        let lo = 0;
        let hi = a.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid].t < tTarget) lo = mid + 1;
          else hi = mid;
        }
        to.cy = m.cy = -a[lo].z;
      }
      const out = lensCtrl.render(s, m);
      sliceHits = out.hits;
      lensNow = out.now;
      lensPairNow = out.pairNow;
      vecTags = out.vecTags;
      placedLabels = layoutLabels(out.labels, out.w, out.h);

      const len = [10, 5, 2, 1, 0.5, 0.2].find((v) => out.pixels * v < Math.min(92, out.w * 0.19)) || 0.1;
      rulerWidth = len * out.pixels;
      rulerText = `${len} mm`;
      rulerVisible = s.mode === 0 && s.labels && s.spread === 0 && m.zoom <= 1.18;
      return;
    }

    mountCanvas();
    rulerVisible = false;
    vecTags = [];

    if (s.kind === 'scan' && scanCtrl) {
      const out = scanCtrl.render(s, m);
      placedLabels = layoutLabels(out.labels, out.w, out.h);
    } else if (s.kind === 'condense' && condenseCtrl) {
      const out = condenseCtrl.render(s, m);
      condenseMetrics = out.metrics;
      placedLabels = layoutLabels(out.labels, out.w, out.h);
    } else if (s.kind === 'aperture' && apertureCtrl) {
      const out = apertureCtrl.render(s, m);
      apertureMetrics = out.metrics;
      if (out.targetX !== undefined) to.stripX = out.targetX;
      placedLabels = layoutLabels(out.labels, out.w, out.h);
    } else if (s.kind === 'selector' && selectorCtrl) {
      const out = selectorCtrl.render(s, m);
      selectorMetrics = out.metrics;
      placedLabels = layoutLabels(out.labels, out.w, out.h);
    }
  }

  function stepTick(dt: number): boolean {
    let keep = false;
    if (s.play) {
      if (s.kind === 'lens') {
        if (s.mode === 2) {
          s.t += dt / 14500;
          if (s.t >= 1) {
            s.t = 1;
            s.play = false;
          } else {
            keep = true;
          }
        } else if (s.mode === 3) {
          s.t = (s.t + dt / 4200) % 1;
          keep = true;
        }
      } else {
        if (s.kind === 'scan') {
          if (s.mode === 1) {
            sweepElapsed += dt;
            const distance = Math.floor(sweepElapsed / 16);
            sweepElapsed %= 16;
            s.offset = clamp(s.offset + s.direction * distance, -100, 100);
            if (Math.abs(s.offset) === 100) s.direction = -Math.sign(s.offset);
          } else {
            s.t = Math.min(lastTick, s.t + dt / 78);
            if (s.t === lastTick) s.play = false;
          }
        } else s.t = (s.t + dt / 3600) % 1;
        keep = true;
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (s.kind==='scan' && amplitudeMove) {
      const move = amplitudeMove;
      move.elapsed += dt;
      const u = reduced ? 1 : Math.min(1,move.elapsed/510);
      const ease = u*u*(3-2*u);
      s.drive = u===1 ? move.to : +(move.from*(move.to/move.from)**ease).toPrecision(3);
      if (u===1) amplitudeMove = null;
      keep = true;
    }
    const keys = Object.keys(to) as (keyof ApertureCameraMotion)[];
    for (const k of keys) {
      const targetVal = to[k];
      const curVal = m[k];
      if (targetVal === undefined || curVal === undefined) continue;
      const diff = targetVal - curVal;
      if (Math.abs(diff) < 0.0005 || reduced) {
        m[k] = targetVal;
      } else {
        m[k] = curVal + diff * (1 - Math.exp(-Math.max(9, dt) / 82));
        keep = true;
      }
    }
    return keep;
  }

  function orbit(dx: number, dy: number) {
    // Start a manual orbit at the visible pose even during a camera transition.
    m.yaw = to.yaw = m.yaw + dx;
    m.pitch = to.pitch = clamp(m.pitch + dy, -1.52, 1.56);
    activeView = '';
    ask(true);
  }

  function handleStagePointerDown(e: PointerEvent) {
    const target = e.target as HTMLElement;
    if (!target.matches('canvas') || !ready) return;
    const expanded = chapterBridge.getExpandedStation() === stationRecord;
    if (!expanded && e.pointerType === 'touch' && !e.isPrimary) return;
    chapterBridge.prioritize(stationRecord);
    mountCanvas();
    const el = stageEl!;
    el.setPointerCapture(e.pointerId);
    let x = e.clientX;
    let y = e.clientY;
    const onMove = (ev: PointerEvent) => {
      orbit((x - ev.clientX) * 0.008, (ev.clientY - y) * 0.008);
      x = ev.clientX;
      y = ev.clientY;
    };
    const onEnd = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('lostpointercapture', onEnd);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('lostpointercapture', onEnd);
  }

  function handleStageKeyDown(e: KeyboardEvent) {
    if (!(e.target as HTMLElement).matches('canvas')) return;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      orbit(
        (e.key === 'ArrowRight' ? 1 : 0) * 0.12 - (e.key === 'ArrowLeft' ? 1 : 0) * 0.12,
        (e.key === 'ArrowUp' ? 1 : 0) * 0.12 - (e.key === 'ArrowDown' ? 1 : 0) * 0.12
      );
    }
    if ('+-='.includes(e.key)) {
      runCommand(e.key === '-' ? 'minus' : 'plus');
    }
  }

  function handleStageWheel(e: WheelEvent) {
    const expanded = chapterBridge.getExpandedStation() === stationRecord;
    if (!expanded && !e.ctrlKey) return;
    e.preventDefault();
    to.zoom = clamp(to.zoom * Math.exp(-e.deltaY * 0.002), 0.6, 3.5);
    ask(true);
  }

  function onSliderInput(key: string, value: number) {
    if (chapterBridge.getExpandedStation() === stationRecord) {
      document.dispatchEvent(new CustomEvent('atlas-clear-tour-step'));
    }
    if (s.kind === 'scan') {
      if (key==='drive') amplitudeMove = null;
      if (key!=='drive' && key!=='spotNm') s.play = false;
    }
    (s as unknown as Record<string, unknown>)[key] = value;
    if (key === 'spread') {
      to.spread = m.spread = value;
      if (s.kind === 'lens') to.fov = m.fov = 25 + value * 12;
    }
    if (key === 't' && s.kind === 'lens' && lensCalc) {
      userPinned = true;
      s.play = false;
      const a = lensCalc.dataset.out;
      const tTarget = value * a[a.length - 1].t;
      let lo = 0;
      let hi = a.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid].t < tTarget) lo = mid + 1;
        else hi = mid;
      }
      to.cy = m.cy = -a[lo].z;
    }
    ask(true);
  }

  onDestroy(()=>{if(typeof window!=='undefined')window.removeEventListener('atlasbeam',receiveSource)})
  function receiveSource(event:Event){
    if(s.kind==='aperture')incoming=(event as CustomEvent<Beam>).detail
  }
  let fixedScale=$state(false)
  type Beam = {gun:GunId;voltageKv:number;currentPa:number;sourceImageNm?:number}
  let incoming=$state<Beam|null>(null)
  onMount(() => {
    hydrated = true;
    if(s.kind==='aperture')window.addEventListener('atlasbeam',receiveSource)
    if(s.kind==='condense'||s.kind==='aperture'){
      const carry=take<Beam>(id)
      if(carry?.gun && sources[carry.gun]){
        incoming={gun:carry.gun,voltageKv:carry.voltageKv??10,currentPa:carry.currentPa??50,sourceImageNm:carry.sourceImageNm}
        if(s.kind==='condense')s.sourceUm=sources[carry.gun].diameter/1000
      }
    }
    const hub = getStageHub();
    if (!hub.hasWebGL) {
      webglAvailable = false;
      return;
    }

    stationRecord = {
      id,
      kind,
      seed,
      getSlot: () => slotEl,
      isVisible: () => visible,
      isDirty: () => dirty,
      clearDirty: () => {
        dirty = false;
      },
      markDirty: () => {
        dirty = true;
      },
      isPlaying: () => s.play,
      isUserPinned: () => userPinned,
      setUserPinned: (v) => {
        userPinned = v;
      },
      stepTick,
      renderNow,
      freezeCanvas,
      stopPlayback: () => {
        s.play = false;
      },
      chooseMode,
      runCommand,
      getStateSnapshot: () => {
        borrowed = true;
        return { ...s, camera: { ...to }, view: activeView };
      },
      restoreStateSnapshot: (snap) => {
        borrowed = false;
        amplitudeMove = null;
        const {camera, view, ...state} = snap;
        Object.assign(s, state);
        Object.assign(to, camera);
        Object.assign(m, camera);
        activeView = view as typeof activeView;
        if (s.kind === 'selector') chapterBridge.syncInlineDeflectButtons(s.stages);
        if (s.kind === 'aperture') {
          to.stripX = s.mode === 1 ? 0 : -APERTURE_HOLES[s.holeIdx].x;
        }
        ask(true);
      },
      patchState: (partial) => {
        Object.assign(s, partial);
        if (s.kind === 'selector' && typeof partial.stages === 'number') {
          if (!borrowed) chapterBridge.syncDeflectUrl(partial.stages);
        }
        ask(true);
      },
      openExpanded: (preserveOnClose = false, tourMode?: number, tourStep?: number) => {
        chapterBridge.openStationModal(stationRecord, preserveOnClose, tourMode, tourStep);
      },
      getBenchElement: () => benchEl,
      getCurrentMode: () => s.mode,
    };

    const unregister = chapterBridge.registerStation(stationRecord);

    const onExpandSync = () => {
      isExpanded = chapterBridge.getExpandedStation() === stationRecord;
      requestAnimationFrame(updateTabIndicator);
    };
    document.addEventListener('atlas-expand-change', onExpandSync);

    let disposed = false;
    (async () => {
      if (kind === 'lens') {
        fieldData = await ensureFieldDataset();
        lensCtrl = await getLensScene();
      } else if (kind === 'scan') {
        scanCtrl = createScanScene();
      } else if (kind === 'condense') {
        condenseCtrl = getCondenserScene();
      } else if (kind === 'aperture') {
        apertureCtrl = getApertureScene();
      } else {
        selectorCtrl = getSelectorScene();
      }
      if (disposed) return;
      ready = true;
      if (s.kind !== 'lens' && matchMedia('(prefers-reduced-motion: reduce)').matches) s.play = false;
      if (s.kind === 'lens' && s.mode === 2) {
        recalcLens();
        jumpLensZ(-1.8);
      }
      if (s.kind === 'selector') {
        chapterBridge.syncInlineDeflectButtons(s.stages);
      }
      requestAnimationFrame(updateTabIndicator);
      ask();
    })();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible && chapterBridge.getExpandedStation() !== stationRecord) {
          if (kind === 'lens' || kind === 'scan') s.play = false;
          if (chapterBridge.getLiveStation() === stationRecord) freezeCanvas();
        } else {
          ask();
        }
      },
      { rootMargin: '80px 0px' }
    );
    if (slotEl) io.observe(slotEl);

    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener('atlas-expand-change', onExpandSync);
      unregister();
    };
  });
</script>


<section
  class="station"
  {id}
  data-kind={kind}
  data-seed={seed}
  data-atlas-added="station"
  data-pagefind-ignore="all"
  aria-label={label}
  bind:this={slotEl}
>
  {#if !hydrated || !webglAvailable}
    <img class="station-still" alt={`${label}静态视图`} src={stillUrl} loading="lazy" />
    {#if hydrated && !webglAvailable}
      <small>当前环境未开启 WebGL 2，展示对应实验的静态视图。</small>
    {/if}
  {:else}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="bench"
      data-kind={kind}
      data-closeup={s.kind === 'lens' ? '' : s.detail}
      data-mode={s.mode}
      bind:this={benchEl}
      onclick={(e) => {
        const target = e.target as HTMLElement;
        if (!target.closest('.explain') && !target.closest('[data-ui="info"]')) {
          showInfo = false;
        }
      }}
    >
      <div class="toolbar">
        <div class="tabs" bind:this={tabsEl}>
          {#each TABS[kind] as tabLabel, i}
            <button
              type="button"
              data-mode={i}
              aria-pressed={s.mode === i}
              onclick={() => {
                if (isExpanded) {
                  document.dispatchEvent(new CustomEvent('atlas-remove-tour-context'));
                }
                chooseMode(i);
              }}
            >
              {tabLabel}
            </button>
          {/each}
          <i style={tabIndicatorStyle}></i>
        </div>
        <div class="utils">
          <button
            type="button"
            data-ui="info"
            aria-label="模型说明"
            title="模型说明"
            aria-pressed={showInfo}
            onclick={() => runCommand('info')}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.4" />
            </svg>
          </button>
          <button
            type="button"
            data-ui="reset"
            aria-label="恢复原例"
            title="恢复原例"
            onclick={() => runCommand('reset')}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 11a8 8 0 1 1 2 7 M4 4v7h7" />
            </svg>
          </button>
          <button
            type="button"
            data-ui="expand"
            aria-label={isExpanded ? '返回正文' : '展开实验'}
            title={isExpanded ? '返回正文' : '展开实验'}
            onclick={() => runCommand('expand')}
          >
            {#if isExpanded}
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 5l14 14M5 19 19 5" />
              </svg>
            {:else}
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5" />
              </svg>
            {/if}
          </button>
        </div>
      </div>

      {#if s.kind === 'scan'}
        <div class="scan-key">
          {#if s.mode===0}
            <span>亮铜为通电绕组 · 虚线为零电流束路</span><span>青绿为磁场，蓝色为受力</span>
          {:else if s.mode===1}
            <span>橙线为当前束路，蓝箭头为偏转方向</span><span>下游等效孔 · 横向放大</span>
          {:else if s.mode===3}
            <span>物镜焦距固定 · 青框为扫描范围</span><span>方形标样 · 16 行演示 · 256² 采样预览</span>
          {:else}
            <span>双偏转 · 逐点写入</span><span>{s.detail ? '橙圈为落点，青圈为消隐时的指令位置' : '橙线标出本行已扫范围'}</span>
          {/if}
        </div>
      {:else if s.kind !== 'lens' && (s.kind === 'selector' ? s.mode === 0 : s.mode !== 2)}
        <div class="optics-views" role="group" aria-label="观察位置">
          <button type="button" data-detail="" aria-pressed={!s.detail} onclick={() => runCommand('detail:')}>全景</button>
          {#each (s.kind === 'condense'
            ? [['d2','第一束腰 d₂'], ['spray','喷射光阑'], ['d3','第二束腰 d₃']]
            : s.kind === 'aperture' ? [['strip','放大五孔条']] : [['bore','剖开孔道']]) as [key, title]}
            <button type="button" data-detail={key} aria-pressed={s.detail === key}
              onclick={() => runCommand('detail:' + key)}>{title}</button>
          {/each}
          <small>
            {#if s.kind === 'condense'}
              {s.detail === 'spray' ? '橙点标出被挡住的电子' : s.detail ? '青绿环标出像面 · 横向放大' : '沿光轴向下看两次成像'}
            {:else if s.kind === 'aperture'}
              {s.detail ? (s.mode === 0 ? '点孔径换孔 · 孔径分档放大' : '固定 30 μm 孔 · 橙点为截停位置') : '青绿环标出所选微孔'}
            {:else}
              {s.detail ? (s.cut ? '橙红点为撞壁位置 · 横纵异尺' : '孔道外观 · 横纵异尺') : '蓝箭头为偏转方向 · 括号内为相对偏转量'}
            {/if}
          </small>
        </div>
      {/if}
      <div class="workspace">
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="stage"
          bind:this={stageEl}
          onpointerdown={handleStagePointerDown}
          onkeydown={handleStageKeyDown}
          ondblclick={(e) => {
            if ((e.target as HTMLElement).matches('canvas')) {
              setDirection('3d');
              ask(true);
            }
          }}
          onwheel={handleStageWheel}
        >
          <canvas
            class="lens"
            tabindex="0"
            aria-label="拖动旋转，方向键调整视角，加减键缩放，双击恢复"
            bind:this={snapshotEl}
          ></canvas>

          <svg class="lines">
            {#each placedLabels as item}
              <path
                d={`M${item.xy[0].toFixed(1)},${item.xy[1].toFixed(1)} L${item.ex.toFixed(1)},${item.k.toFixed(1)}H${item.u}`}
                fill="none"
                stroke="currentColor"
                opacity=".62"
              />
              <circle
                cx={item.xy[0].toFixed(1)}
                cy={item.xy[1].toFixed(1)}
                r="3.2"
                fill="var(--accent)"
                stroke="var(--bg)"
              />
            {/each}
          </svg>

          <div class="tags">
            {#each placedLabels as item}
              {#if item.id.startsWith('hole') || item.id.startsWith('dhole')}
                <button type="button" class="hole-label" aria-label={'选孔 ' + item.text}
                  aria-pressed={s.kind === 'aperture' ? item.id === 'hole' + s.holeIdx : s.kind === 'selector' && item.id === 'dhole' + s.diskHole}
                  style={s.kind === 'aperture'
                    ? `top:${item.k - (item.k > item.xy[1] ? 0 : 24)}px;left:${item.ex}px;transform:translateX(-50%)`
                    : `top:${item.k - 24}px;${item.right ? 'right' : 'left'}:16px`}
                  onclick={() => runCommand(item.id)}>{item.text}</button>
              {:else}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <span
                data-part={item.id}
                style={s.kind === 'aperture' && s.detail
                  ? `top:${item.k - (item.k > item.xy[1] ? 0 : 20)}px;left:${item.ex}px;transform:translateX(-50%)`
                  : `top:${(item.k - 20).toFixed(1)}px;${item.right ? 'right' : 'left'}:16px`}
                onpointerenter={(e) => {
                  if (item.id && e.pointerType === 'mouse') {
                    s.preview = item.id;
                    ask(true);
                  }
                }}
                onpointerleave={() => {
                  if (s.preview) {
                    s.preview = '';
                    ask();
                  }
                }}
                onclick={() => {
                  if (item.id) runCommand(item.id);
                }}
              >
                {item.text}
              </span>
              {/if}
            {/each}
            {#each vecTags as vt}
              <i
                class={`vtag ${vt.cls}`}
                style={`left:${vt.xy[0].toFixed(1)}px;top:${vt.xy[1].toFixed(1)}px`}
              >
                {vt.text}
              </i>
            {/each}
          </div>

          <div class="angles">
            {#each [['3d', '立体'], ['front', '正视'], ['top', '俯视']] as const as [viewKey, viewLabel]}
              <button
                type="button"
                data-view={viewKey}
                aria-pressed={activeView === viewKey}
                onclick={() => {
                  setDirection(viewKey);
                  ask(true);
                }}
              >
                {viewLabel}
              </button>
            {/each}
          </div>

          <div class="scale">
            <button type="button" data-ui="minus" aria-label="缩小" title="缩小" onclick={() => runCommand('minus')}>−</button>
            <button type="button" data-ui="plus" aria-label="放大" title="放大" onclick={() => runCommand('plus')}>+</button>
          </div>

          {#if rulerVisible}
            <div class="ruler" style={`width:${rulerWidth.toFixed(1)}px`}>{rulerText}</div>
          {/if}
          {#if partNote}
            <div class="partnote">{partNote}</div>
          {/if}
        </div>

        {#if s.kind === 'scan' && s.mode===3}
          <Magnification state={s}/>
        {:else if !(s.kind === 'lens' && s.mode === 0)}
          <div class="inspection">
            {#if s.kind === 'lens'}
              <LensInspector
                state={s}
                {fieldData}
                calcOut={lensCalc}
                now={lensNow}
                pairNow={lensPairNow}
                hits={sliceHits}
                onProbeChange={(mm) => onSliderInput('probe', mm)}
                onVectorToggle={(idx) => runCommand(`vec${idx}`)}
              />
            {:else if s.kind === 'condense'}
              <CondenserInspector state={s} metrics={condenseMetrics} />
            {:else if s.kind === 'aperture'}
              <ApertureInspector state={s} metrics={apertureMetrics} />
            {:else if s.kind === 'scan'}
              <DualDeflectionFigure state={s} />
            {:else if s.kind === 'selector'}
              <SelectorInspector {seed} state={s} metrics={selectorMetrics} />
            {/if}
          </div>
        {/if}
      </div>

      <div class="controls">
        {#if s.kind === 'scan' && s.mode===3}
          <MagnificationControls state={s} run={runCommand} input={onSliderInput} />
        {:else if s.kind === 'scan'}
          <ScanControls state={s} run={runCommand} input={onSliderInput} />
        {:else if s.kind === 'lens'}
          {#if s.mode === 0}
            <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
            <button type="button" data-ui="bare" aria-pressed={s.bare} onclick={() => runCommand('bare')}>仅线圈</button>
            <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
            <label>
              拆解
              <input
                type="range"
                aria-label="拆解"
                data-key="spread"
                min="0"
                max="1"
                step="0.005"
                value={s.spread}
                disabled={s.bare}
                oninput={(e) => onSliderInput('spread', +e.currentTarget.value)}
              />
              <output class="val-spread">{Math.round(100 * s.spread)}%</output>
            </label>
          {:else if s.mode === 1}
            <label>
              励磁电流
              <input
                type="range"
                aria-label="励磁电流"
                data-key="I"
                min="0"
                max="2.6"
                step="0.05"
                value={s.I}
                oninput={(e) => onSliderInput('I', +e.currentTarget.value)}
              />
              <output class="val-I">{(s.I * s.sign).toFixed(2)}</output>A
            </label>
            <button type="button" data-ui="flip" onclick={() => runCommand('flip')}>反转电流</button>
            <label>
              探针位置
              <input
                type="range"
                aria-label="探针位置"
                data-key="probe"
                min="-10"
                max="10"
                step="0.05"
                value={s.probe}
                oninput={(e) => onSliderInput('probe', +e.currentTarget.value)}
              />
              <output class="val-probe">{s.probe.toFixed(2)}</output>mm
            </label>
          {:else if s.mode === 2}
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>
                {s.play ? '暂停' : '播放'}
              </button>
              <label>
                飞行时间
                <input
                  type="range"
                  aria-label="飞行时间"
                  data-key="t"
                  min="0"
                  max="1"
                  step="0.0005"
                  value={s.t}
                  oninput={(e) => onSliderInput('t', +e.currentTarget.value)}
                />
                <output class="val-t">{lensNow ? lensNow.t.toFixed(1) : '0.0'}</output>ps
              </label>
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="entrance" onclick={() => runCommand('entrance')}>入口</button>
              <button type="button" data-ui="middle" onclick={() => runCommand('middle')}>中心</button>
              <button type="button" data-ui="exit" onclick={() => runCommand('exit')}>出口</button>
              <button type="button" data-ui="far" onclick={() => runCommand('far')}>离场</button>
              <button type="button" data-ui="flux" aria-pressed={s.flux} onclick={() => runCommand('flux')}>磁感线</button>
              <button type="button" data-ui="pair" aria-pressed={s.pair} onclick={() => runCommand('pair')}>双电子</button>
              <button type="button" data-ui="flip" onclick={() => runCommand('flip')}>反转</button>
            </div>
          {:else}
            <button type="button" data-ui="play" onclick={() => runCommand('play')}>
              {s.play ? '暂停' : '播放'}
            </button>
            <label>
              励磁电流
              <input
                type="range"
                aria-label="励磁电流"
                data-key="I"
                min="0"
                max="2.6"
                step="0.05"
                value={s.I}
                oninput={(e) => onSliderInput('I', +e.currentTarget.value)}
              />
              <output class="val-I">{(s.I * s.sign).toFixed(2)}</output>A
            </label>
            <label>
              加速电压
              <input
                type="range"
                aria-label="加速电压"
                data-key="V"
                min="8"
                max="30"
                step="1"
                value={s.V}
                oninput={(e) => onSliderInput('V', +e.currentTarget.value)}
              />
              <output class="val-V">{s.V}</output>kV
            </label>
            <button type="button" data-ui="flip" onclick={() => runCommand('flip')}>反转电流</button>
            <button type="button" data-ui="flux" aria-pressed={s.flux} onclick={() => runCommand('flux')}>磁感线</button>
            <button type="button" data-ui="slice" aria-pressed={s.slice} onclick={() => runCommand('slice')}>束斑截面</button>
            {#if s.slice}
              <div class="sliceDial">
                <label>
                  观察面
                  <input
                    type="range"
                    aria-label="观察面"
                    data-key="z"
                    min="2"
                    max="19"
                    step="0.01"
                    value={s.z}
                    oninput={(e) => onSliderInput('z', +e.currentTarget.value)}
                  />
                  <output class="val-z">{s.z.toFixed(2)}</output>mm
                </label>
                <button
                  type="button"
                  data-ui="edge"
                  disabled={!lensCalc?.outer || lensCalc.outer < 2 || lensCalc.outer > 19}
                  onclick={() => runCommand('edge')}
                >
                  外圈焦点
                </button>
                <button
                  type="button"
                  data-ui="axis"
                  disabled={!lensCalc?.focus || lensCalc.focus < 2 || lensCalc.focus > 19}
                  onclick={() => runCommand('axis')}
                >
                  近轴焦点
                </button>
                <button
                  type="button"
                  data-ui="sliceLock"
                  aria-pressed={s.sliceLock}
                  onclick={() => runCommand('sliceLock')}
                >
                  {s.sliceLock ? '固定 ±1.7 mm' : '自动放大'}
                </button>
              </div>
            {/if}
          {/if}
        {:else if s.kind === 'condense'}
          {#if s.mode === 0}
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>
                {s.play ? '暂停' : '播放'}
              </button>
              <label>
                C1 像距 v₁
                <input
                  type="range"
                  aria-label="C1 像距 v₁"
                  data-key="v1"
                  min="8"
                  max="56"
                  step="1"
                  value={s.v1}
                  oninput={(e) => onSliderInput('v1', +e.currentTarget.value)}
                />
                <output class="val-v1">{s.v1}</output>mm
              </label>
              <label>
                C2 像距 v₂
                <input
                  type="range"
                  aria-label="C2 像距 v₂"
                  data-key="v2"
                  min="8"
                  max="38"
                  step="1"
                  value={s.v2}
                  oninput={(e) => onSliderInput('v2', +e.currentTarget.value)}
                />
                <output class="val-v2">{s.v2}</output>mm
              </label>
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
              <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
              <button type="button" data-ui="presetHiRes" onclick={() => runCommand('presetHiRes')}>高分辨(强激励)</button>
              <button type="button" data-ui="presetEDS" onclick={() => runCommand('presetEDS')}>大束流 EDS(弱激励)</button>
            </div>
          {:else if s.mode === 1}
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>
                {s.play ? '暂停' : '播放'}
              </button>
              <label>
                C1 像距（调束流）
                <input
                  type="range"
                  aria-label="C1 像距（调束流）"
                  data-key="v1"
                  min="8"
                  max="56"
                  step="1"
                  value={s.v1}
                  oninput={(e) => onSliderInput('v1', +e.currentTarget.value)}
                />
                <output class="val-v1">{s.v1}</output>mm
              </label>
              <button type="button" data-ui="zoomLock" aria-pressed={s.zoomLock} onclick={() => runCommand('zoomLock')}>
                联动锁住 d₃
              </button>
              <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
            </div>
          {:else}
            <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
            <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
            <label>
              拆解
              <input
                type="range"
                aria-label="拆解"
                data-key="spread"
                min="0"
                max="1"
                step="0.005"
                value={s.spread}
                oninput={(e) => onSliderInput('spread', +e.currentTarget.value)}
              />
              <output class="val-spread">{Math.round(100 * s.spread)}%</output>
            </label>
          {/if}
        {:else if s.kind === 'aperture'}
          {#if s.mode === 0}
            <div class="ctrl-row">
              {#each APERTURE_HOLES as h, i}
                <button
                  type="button"
                  data-ui={`hole${i}`}
                  aria-pressed={s.holeIdx === i}
                  onclick={() => runCommand(`hole${i}`)}
                >
                  {h.um} μm
                </button>
              {/each}
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>
                {s.play ? '暂停' : '播放'}
              </button>
              {#if !s.detail}
                <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
              {/if}
              <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
            </div>
          {:else if s.mode === 1}
            <div class="ctrl-row">
              <label>
                纯平移 Shift
                <input
                  type="range"
                  aria-label="纯平移 Shift"
                  data-key="shift"
                  min="-35"
                  max="35"
                  step="1"
                  value={s.shift}
                  oninput={(e) => onSliderInput('shift', +e.currentTarget.value)}
                />
                <output class="val-shift">{s.shift > 0 ? '+' : ''}{s.shift}</output>μm
              </label>
              <label>
                纯倾角 Tilt
                <input
                  type="range"
                  aria-label="纯倾角 Tilt"
                  data-key="tilt"
                  min="-15"
                  max="15"
                  step="0.5"
                  value={s.tilt}
                  oninput={(e) => onSliderInput('tilt', +e.currentTarget.value)}
                />
                <output class="val-tilt">{s.tilt > 0 ? '+' : ''}{s.tilt.toFixed(1)}</output>mrad
              </label>
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>{s.play ? '暂停' : '播放'}</button>
              <button type="button" data-ui="alignZero" onclick={() => runCommand('alignZero')}>一键对中</button>
              <button type="button" data-ui="alignMiss" onclick={() => runCommand('alignMiss')}>模拟偏心</button>
              {#if !s.detail}
                <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
              {/if}
            </div>
          {:else}
            <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
            <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
            <label>
              拆解
              <input
                type="range"
                aria-label="拆解"
                data-key="spread"
                min="0"
                max="1"
                step="0.005"
                value={s.spread}
                oninput={(e) => onSliderInput('spread', +e.currentTarget.value)}
              />
              <output class="val-spread">{Math.round(100 * s.spread)}%</output>
            </label>
          {/if}
        {:else if s.kind === 'selector'}
          {#if s.mode === 0}
            <div class="ctrl-row">
              <button type="button" data-ui="st2" aria-pressed={s.stages === 2} onclick={() => runCommand('st2')}>
                两级（对比）
              </button>
              <button type="button" data-ui="st3" aria-pressed={s.stages === 3} onclick={() => runCommand('st3')}>
                三级偏转
              </button>
              <button type="button" data-ui="st4" aria-pressed={s.stages === 4} onclick={() => runCommand('st4')}>
                四级偏转
              </button>
            </div>
            <div class="ctrl-row">
              <label>
                钼片厚度 t
                <input
                  type="range"
                  aria-label="钼片厚度 t"
                  data-key="thick"
                  min="10"
                  max="120"
                  step="1"
                  value={s.thick}
                  oninput={(e) => onSliderInput('thick', +e.currentTarget.value)}
                />
                <output class="val-thick">{s.thick}</output>μm
              </label>
              <button type="button" data-ui="cut" aria-pressed={s.cut} onclick={() => runCommand('cut')}>剖切</button>
              <button type="button" data-ui="labels" aria-pressed={s.labels} onclick={() => runCommand('labels')}>标注</button>
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>
                {s.play ? '暂停' : '播放'}
              </button>
            </div>
          {:else if s.mode === 1}
            <div class="ctrl-row">
              {#each SELECTOR_DISK_HOLES as h}
                <button
                  type="button"
                  data-ui={`dhole${h.id}`}
                  aria-pressed={s.diskHole === h.id}
                  onclick={() => runCommand(`dhole${h.id}`)}
                >
                  {h.ring ? `${h.um} μm` : `中心 ${h.um} μm`}
                </button>
              {/each}
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>{s.play ? '暂停' : '播放'}</button>
              <button type="button" data-ui="st2" aria-pressed={s.stages === 2} onclick={() => runCommand('st2')}>两级</button>
              <button type="button" data-ui="st3" aria-pressed={s.stages === 3} onclick={() => runCommand('st3')}>三级</button>
              <button type="button" data-ui="st4" aria-pressed={s.stages === 4} onclick={() => runCommand('st4')}>四级</button>
              <label>
                厚度 t
                <input
                  type="range"
                  aria-label="厚度 t"
                  data-key="thick"
                  min="10"
                  max="120"
                  step="1"
                  value={s.thick}
                  oninput={(e) => onSliderInput('thick', +e.currentTarget.value)}
                />
                <output class="val-thick">{s.thick}</output>μm
              </label>
            </div>
          {:else}
            <div class="ctrl-row">
              {#if selectorMetrics?.blocked}
                <span>无出射束。切换四级或减薄孔板后再检查归轴。</span>
              {:else if s.stages === 2}
                <span>两级选外围孔后仍有倾角。切换三级观察。</span>
              {:else}
              <label>
                下游归轴误差
                <input
                  type="range"
                  aria-label="下游归轴误差"
                  data-key="misalign"
                  min="-1"
                  max="1"
                  step="0.05"
                  value={s.misalign}
                  oninput={(e) => onSliderInput('misalign', +e.currentTarget.value)}
                />
                <output class="val-misalign">
                  {s.misalign > 0 ? '+' : ''}{Math.round(s.misalign * 40)} μm
                </output>
              </label>
              <button type="button" data-ui="misZero" onclick={() => runCommand('misZero')}>精准归轴</button>
              <button type="button" data-ui="misBad" onclick={() => runCommand('misBad')}>模拟回正误差</button>
              {/if}
            </div>
            <div class="ctrl-row">
              <button type="button" data-ui="play" onclick={() => runCommand('play')}>{s.play ? '暂停' : '播放'}</button>
              <button type="button" data-ui="st2" aria-pressed={s.stages === 2} onclick={() => runCommand('st2')}>
                两级（留倾角）
              </button>
              <button type="button" data-ui="st3" aria-pressed={s.stages === 3} onclick={() => runCommand('st3')}>三级</button>
              <button type="button" data-ui="st4" aria-pressed={s.stages === 4} onclick={() => runCommand('st4')}>四级</button>
            </div>
          {/if}
        {/if}
      </div>

      <div class="explain" hidden={!showInfo}>{@html INFO_TEXT[kind]}</div>
    </div>
    {#if s.kind === 'scan' && s.mode===3}
      <small>电流滑块按对数刻度调节。屏幕宽度取原文算例。束斑以半高全宽（FWHM）表示，灰度标尺固定。</small>
    {:else if id === 'pivot'}
      <small>支点用下游等效限束孔示意。首页的选孔板在线圈上游。这里省略物镜聚焦，截停后的虚线仅为几何延长。</small>
    {/if}
    {#if id === 'lens3'}
      <small>
        聚焦与束斑截面观察：外圈电子比近轴更早交汇。
        <a
          class="derivation-link"
          href={ch08SphericalHref}
          data-cross-chapter-link
          data-origin-anchor="lens3"
          data-origin-snippet="聚焦与球差"
        >
          第八篇 3.3 球差与四倍缩斑精算 →
        </a>
        <a
          class="derivation-link"
          href={ch08ProofHref}
          data-cross-chapter-link
          data-origin-anchor="lens3"
          data-origin-snippet="斜入射与柱坐标严格证明"
        >
          2.1 折叠严格证明 →
        </a>
      </small>
    {/if}
  {/if}
  {#if incoming && s.kind==='condense' && condenseMetrics}
    <small>第二篇 · {sources[incoming.gun].name}　物径 {sources[incoming.gun].diameter} nm　缩倍 {+condenseMetrics.mTotal.toPrecision(4)} 倍　中间像 {+(condenseMetrics.d3*1000).toPrecision(4)} nm
      <a class="derivation-link" data-cross-chapter-link data-origin-anchor="condense" href={chapter(3,'aperture3d')} onclick={()=>{window.dispatchEvent(new CustomEvent('atlasbeam',{detail:{...incoming,sourceImageNm:(condenseMetrics?.d3??0)*1000}}))}}>沿用中间像选孔 ↗</a>
    </small>
  {:else if incoming && s.kind==='aperture' && apertureMetrics}
    {@const angle=apertureMetrics.alpha_mrad}
    {@const intermediate=incoming.sourceImageNm??sources[incoming.gun].diameter}
    {@const diameter=fixedScale?intermediate/40:probe(incoming.gun,incoming.voltageKv,angle,incoming.currentPa).dgNm}
    {@const limit=available(incoming.gun,incoming.voltageKv,angle,diameter)}
    <small><label><input type="checkbox" bind:checked={fixedScale}/> 固定末级缩倍 40 倍</label>　{sources[incoming.gun].name} · {fixedScale?'固定末级':'按目标 '+(+incoming.currentPa.toPrecision(4))+' pA 反算'}，末级物像径比 {+(intermediate/diameter).toPrecision(4)}，几何像 {+diameter.toPrecision(3)} nm。按本图 10 mm 等效距离、均匀亮度估算，理论通过上限 {+limit.toPrecision(3)} pA。未计上游截获。
    {#if apertureMetrics.aligned && apertureMetrics.centerPassed}
    <a class="derivation-link" data-cross-chapter-link data-origin-anchor="aperture3d" href={chapter(4,'tradeoff')} onclick={()=>transfer('tradeoff',{gun:incoming?.gun,voltageKv:incoming?.voltageKv,currentPa:fixedScale?limit:incoming?.currentPa,alphaMrad:angle,wdMm:10})}>带当前半角与亮度上限进入第四篇 ↗</a>
    {:else}对中后可传递。{/if}</small>
  {/if}
</section>
