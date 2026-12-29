// 跨 Astro Island 的第三篇协调总线：
// 管理 8 个三维站唯一画布调度、全屏展开与短语导览快照保护、42 处原文短语动作与 URL ?deflect 同步。

export type StationKind = 'lens' | 'condense' | 'aperture' | 'selector' | 'scan';

export interface TourStep {
  title: string;
  note: string;
  action: string | number;
}

export const LENS_TOURS: readonly (readonly TourStep[])[] = [
  [
    { title: '仅看线圈', note: '一圈圈导线围绕中央通孔。旋转模型，可以看到绕组的内外侧。', action: 'wire' },
    { title: '磁轭', note: '磁轭包住线圈的外侧与上下两面，提供低磁阻磁通回路。', action: 'iron' },
    { title: '极靴', note: '看向光轴，找到上、下两个铁嘴之间 2.4 mm 的窄缝。', action: 'shoe' },
  ],
  [
    { title: '入口', note: '探针在间隙上方。沿轴向下，轴上磁场迅速增强。', action: -2 },
    { title: '中心', note: '磁场在中面附近最强。青绿带标出极靴窄缝范围。', action: 0 },
    { title: '出口', note: '对照入口处的读数，观察对称距离上的场强。', action: 2 },
  ],
  [
    { title: '进门先转圈', note: '离轴电子进入边缘场，Br 产生切向力 Fθ，电子开始旋转（vθ 增大）。', action: 'entrance' },
    { title: '向内收拢', note: '在中面附近 vθ 达到峰值，与最强 Bz 叉乘产生向内拉力 Fr。', action: 'middle' },
    { title: '双电子对照', note: '内圈 0.54 mm 与外圈 1.08 mm 电子同步飞行，离轴越远受力越大。', action: 'pair' },
    { title: '出门刹停', note: '下半段 Br 反向产生制动切向力；离场后 vθ 归零，但留下约 45° 拉莫尔转角。', action: 'far' },
  ],
  [
    { title: '正向励磁', note: '留意俯视图中的实线转角和最近轴位置。', action: 'forward' },
    { title: '反向励磁', note: '对比虚线，旋向相反但焦点位置保持一致。', action: 'backward' },
    { title: '拉莫尔旋转', note: '拖动励磁电流滑块，观察俯视旋转角度随电流增强而明显增大。', action: 'larmor' },
  ],
] as const;

export interface RegisteredStation {
  id: string;
  kind: StationKind;
  seed: number;
  getSlot: () => HTMLElement | null;
  isVisible: () => boolean;
  isDirty: () => boolean;
  clearDirty: () => void;
  markDirty: () => void;
  isPlaying: () => boolean;
  isUserPinned: () => boolean;
  setUserPinned: (v: boolean) => void;
  stepTick: (dt: number) => boolean;
  renderNow: () => void;
  freezeCanvas: () => void;
  stopPlayback: () => void;
  chooseMode: (mode: number, reset?: boolean) => void;
  runCommand: (cmd: string) => void;
  getStateSnapshot: () => Record<string, unknown>;
  restoreStateSnapshot: (snap: Record<string, unknown>) => void;
  patchState: (partial: Record<string, unknown>) => void;
  openExpanded: (preserveOnClose?: boolean, tourMode?: number, tourStep?: number) => void;
  getBenchElement: () => HTMLElement | null;
  getCurrentMode: () => number;
}

type ModalRequestHandler = (req: {
  station: RegisteredStation;
  preserveOnClose: boolean;
  tourMode?: number;
  tourStep?: number;
}) => void;

type DistancePresetHandler = (wdMm: number) => void;

class ChapterBridge {
  private stations = new Map<string, RegisteredStation>();
  private pendingOnRegister = new Map<string, (() => void)[]>();
  private liveStation: RegisteredStation | null = null;
  private expandedStation: RegisteredStation | null = null;
  private activePriority: RegisteredStation | null = null;
  private rafId = 0;
  private lastFrameTime = 0;
  private modalHandler: ModalRequestHandler | null = null;
  private distanceHandler: DistancePresetHandler | null = null;
  private isAnyDialogOpen = () => false;
  private initialized = false;

  initGlobalListeners(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    document.addEventListener('visibilitychange', () => this.requestTick());
    document.addEventListener('atlas-themechange', () => {
      for (const st of this.stations.values()) {
        if (st.isVisible()) st.markDirty();
      }
      this.requestTick();
    });
    document.addEventListener('atlas-dialog-close', () => this.requestTick());
  }

  registerStation(st: RegisteredStation): () => void {
    this.initGlobalListeners();
    this.stations.set(st.id, st);
    const queued = this.pendingOnRegister.get(st.id);
    if (queued?.length) {
      this.pendingOnRegister.delete(st.id);
      requestAnimationFrame(() => queued.forEach((fn) => fn()));
    }
    this.requestTick();
    return () => {
      if (this.liveStation === st) {
        st.freezeCanvas();
        this.liveStation = null;
      }
      if (this.activePriority === st) this.activePriority = null;
      if (this.expandedStation === st) this.expandedStation = null;
      this.stations.delete(st.id);
    };
  }

  getStation(id: string): RegisteredStation | undefined {
    return this.stations.get(id);
  }

  getAllStations(): RegisteredStation[] {
    return [...this.stations.values()];
  }

  getLiveStation(): RegisteredStation | null {
    return this.liveStation;
  }

  setLiveStation(st: RegisteredStation | null): void {
    this.liveStation = st;
  }

  getExpandedStation(): RegisteredStation | null {
    return this.expandedStation;
  }

  setExpandedStation(st: RegisteredStation | null): void {
    this.expandedStation = st;
    if (st) this.activePriority = st;
    this.requestTick();
  }

  prioritize(st: RegisteredStation): void {
    this.activePriority = st;
    st.markDirty();
    this.requestTick();
  }

  setModalHandler(handler: ModalRequestHandler | null): void {
    this.modalHandler = handler;
  }

  setDistanceHandler(handler: DistancePresetHandler | null): void {
    this.distanceHandler = handler;
  }

  setDialogOpenProbe(fn: () => boolean): void {
    this.isAnyDialogOpen = fn;
  }

  openStationModal(
    station: RegisteredStation,
    preserveOnClose = false,
    tourMode?: number,
    tourStep?: number
  ): void {
    this.modalHandler?.({ station, preserveOnClose, tourMode, tourStep });
  }

  openFirstVisibleLab(): void {
    const visible = [...this.stations.values()].find((s) => s.isVisible());
    const target = visible || this.stations.get('lens0') || [...this.stations.values()][0];
    if (target) {
      this.openStationModal(target, false);
    } else {
      document.getElementById('lens0')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  syncDeflectUrl(stages: number): void {
    if (typeof window === 'undefined') return;
    if (stages === 2 || stages === 3 || stages === 4) {
      const params = new URLSearchParams(window.location.search);
      params.set('deflect', String(stages));
      try {
        window.history.replaceState(window.history.state, '', `?${params.toString()}${window.location.hash}`);
      } catch {
        // 忽略受限环境 history 异常
      }
    }
    this.syncInlineDeflectButtons(stages);
  }

  syncInlineDeflectButtons(stages: number): void {
    if (typeof document === 'undefined') return;
    document.querySelectorAll<HTMLButtonElement>('button[data-deflect-stage]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.deflectStage) === stages));
    });
  }

  getInitialDeflectStages(): 2 | 3 | 4 {
    if (typeof window === 'undefined') return 3;
    const params = new URLSearchParams(window.location.search);
    const stages = Number(params.get('deflect'));
    return stages === 2 || stages === 4 ? stages : 3;
  }

  private withStation(id: string, fn: (st: RegisteredStation) => void): void {
    const existing = this.stations.get(id);
    if (existing) {
      fn(existing);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'center' });
    const list = this.pendingOnRegister.get(id) || [];
    list.push(() => {
      const target = this.stations.get(id);
      if (target) fn(target);
    });
    this.pendingOnRegister.set(id, list);
  }

  handlePhraseAction(action: string, arg: string): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollToEl = (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < 60 || rect.bottom > window.innerHeight - 30) {
        el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
      }
    };

    if (action === 'tour') {
      const [modeStr, stepStr] = arg.split(':');
      const mode = Number(modeStr);
      const step = Number(stepStr);
      this.withStation(`lens${mode}`, (st) => {
        this.openStationModal(st, true, mode, step);
      });
      return;
    }

    if (action === 'spherical-slice') {
      this.withStation('lens3', (st) => {
        this.openStationModal(st, true);
        st.chooseMode(3, true);
        st.runCommand('slice');
      });
      return;
    }

    if (action === 'narrative-step') {
      const idx = Number(arg);
      const lg = window.matchMedia('(min-width:961px) and (min-height:666px)').matches;
      this.withStation('lens2', (st) => {
        if (lg) {
          if (st.getCurrentMode() !== 2) st.chooseMode(2);
          st.setUserPinned(false);
          this.applySingleElectronStep(st, idx);
          document.querySelectorAll('[data-narrative="single-electron"] ol > li').forEach((li, j) => {
            li.classList.toggle('inview', j === idx);
          });
        } else {
          this.openStationModal(st, true, 2, idx);
        }
      });
      return;
    }

    if (action === 'magnification') {
      this.withStation('pivot', (st) => {
        this.openStationModal(st, true);
        st.chooseMode(3, true);
        st.patchState({drive: arg === 'empty' ? 1 : arg === 'ten' ? 10 : 100, t: 197});
        if (!this.expandedStation) scrollToEl('pivot');
      });
      return;
    }

    if (action === 'scan-preset') {
      this.withStation('pivot', (st) => {
        this.openStationModal(st, true);
        st.chooseMode(arg === 'raster' ? 2 : arg === 'X' || arg === 'Y' ? 0 : 1, true);
        if (arg === 'X' || arg === 'Y') st.runCommand(arg);
        if (arg === 'single') st.runCommand('single');
        if (arg === 'raster') st.patchState({ t: 19, play: !reduced });
        if (!this.expandedStation) scrollToEl('pivot');
      });
      return;
    }

    if (action === 'condense-preset') {
      this.withStation('condense', (st) => {
        this.openStationModal(st, true);
        if (arg === 'hiRes') {
          st.chooseMode(0);
          st.runCommand('presetHiRes');
        } else if (arg === 'eds') {
          st.chooseMode(0);
          st.runCommand('presetEDS');
        } else if (arg === 'zoomLock') {
          st.chooseMode(1);
          st.patchState({ zoomLock: true });
          st.runCommand('detail:d3');
        } else if (arg === 'spray' || arg === 'd2' || arg === 'd3') {
          st.chooseMode(0);
          st.runCommand('detail:' + arg);
        }
        if (!this.expandedStation) scrollToEl('condense');
      });
      return;
    }

    if (action === 'aperture-preset') {
      this.withStation('aperture3d', (st) => {
        this.openStationModal(st, true);
        if (arg === 'strip') {
          st.chooseMode(0);
          st.runCommand('detail:strip');
        } else if (arg === 'small') {
          st.chooseMode(0);
          st.runCommand('hole0');
        } else if (arg === 'large') {
          st.chooseMode(0);
          st.runCommand('hole4');
        } else if (arg === 'shift') {
          st.chooseMode(1);
          st.patchState({ shift: 23, tilt: 0 });
        } else if (arg === 'tilt') {
          st.chooseMode(1);
          st.patchState({ shift: 23, tilt: 9 });
        } else if (arg === 'heater') {
          st.chooseMode(2);
          st.runCommand('heater');
        }
        if (!this.expandedStation) scrollToEl('aperture3d');
      });
      return;
    }

    if (action === 'selector-stage') {
      this.withStation('sap', (st) => {
        this.openStationModal(st, true);
        st.chooseMode(0);
        st.patchState({ diskHole: 1, thick: 45 });
        st.runCommand(`st${arg}`);
        if (!this.expandedStation) scrollToEl('sap');
      });
      return;
    }

    if (action === 'selector-preset') {
      this.withStation('sap', (st) => {
        this.openStationModal(st, true);
        if (arg === 'ringDisk') {
          st.chooseMode(1);
          st.runCommand('dhole0');
        } else if (arg === 'thickSlope') {
          st.chooseMode(0);
          st.patchState({ stages: 3, diskHole: 1, thick: 80 });
          st.runCommand('detail:bore');
        } else if (arg === 'eccentricity') {
          st.chooseMode(2);
          st.patchState({ stages: 4, diskHole: 1, misalign: 0 });
        }
        if (!this.expandedStation) scrollToEl('sap');
      });
      return;
    }

    if (action === 'distance-preset') {
      const wd = Number(arg);
      this.distanceHandler?.(wd);
      scrollToEl('distance');
      return;
    }

    if (action === 'jump-figure') {
      scrollToEl(arg);
    }
  }

  applySingleElectronStep(st: RegisteredStation, idx: number): void {
    if (idx === 0) {
      st.patchState({ pair: false });
      st.runCommand('entrance');
    } else if (idx === 1) {
      st.patchState({ pair: false });
      st.runCommand('middle');
    } else if (idx === 2) {
      st.patchState({ pair: true });
      st.runCommand('middle');
    } else {
      st.patchState({ pair: false });
      st.runCommand('exit');
    }
  }

  requestTick(): void {
    if (typeof window === 'undefined' || this.rafId) return;
    this.rafId = window.requestAnimationFrame((t) => this.tick(t));
  }

  private choosePrimary(): RegisteredStation | null {
    if (this.expandedStation) return this.expandedStation;
    const vis = [...this.stations.values()].filter((s) => s.isVisible());
    if (!vis.length) return null;
    if (this.activePriority && this.activePriority.isVisible()) return this.activePriority;
    const mid = window.innerHeight * 0.5;
    return vis.reduce((best, cur) => {
      const bEl = best.getSlot();
      const cEl = cur.getSlot();
      if (!bEl || !cEl) return best;
      const db = Math.abs(bEl.getBoundingClientRect().top + bEl.offsetHeight * 0.5 - mid);
      const dc = Math.abs(cEl.getBoundingClientRect().top + cEl.offsetHeight * 0.5 - mid);
      return dc < db ? cur : best;
    });
  }

  private tick(time: number): void {
    this.rafId = 0;
    const dt = Math.min(60, Math.max(0, time - this.lastFrameTime));
    this.lastFrameTime = time;
    if (document.hidden || this.isAnyDialogOpen()) return;

    const primary = this.choosePrimary();
    if (!primary) return;

    // 除主活跃站外，其余可见脏站完成一次性重绘后立即冻结为 2D 快照，避免同帧抢画布
    for (const item of this.stations.values()) {
      if (item === primary || !item.isVisible() || this.expandedStation) continue;
      if (item.isDirty()) {
        item.clearDirty();
        item.renderNow();
        if (this.liveStation === item) item.freezeCanvas();
      }
    }

    const needsMore = primary.stepTick(dt);
    if (needsMore) {
      primary.markDirty();
      this.requestTick();
    }
    if (primary.isDirty()) {
      primary.clearDirty();
      primary.renderNow();
    }
  }
}

export const chapterBridge = new ChapterBridge();
