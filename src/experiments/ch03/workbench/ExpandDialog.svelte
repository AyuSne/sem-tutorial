<script lang="ts">
  import { onMount } from 'svelte';
  import {
    LENS_TOURS,
    type RegisteredStation,
    chapterBridge,
  } from '@/stores/chapter-bridge';

  let dialogEl = $state<HTMLDialogElement | null>(null);
  let activeStation = $state<RegisteredStation | null>(null);
  let activeTourMode = $state<number | null>(null);
  let activeTourStep = $state<number>(-1);
  let tourNote = $state('');

  let returnTarget: Element | null = null;
  let restoreSnapshot: Record<string, unknown> | null = null;
  let movedBench: HTMLElement | null = null;
  let originSlot: HTMLElement | null = null;

  const FREE_HINTS = [
    '拖动模型查看通孔、绕组与极靴的装配关系。',
    '移动探针，对照轴上场曲线与极靴窄缝的位置。',
    '拖动时间轴或暂停播放，比较磁力、速度与拉莫尔转角。',
    '正反向的轨迹同时留在俯视图中，可切束斑截面观察球差。',
  ];

  function applyTourStep(station: RegisteredStation, mode: number, idx: number) {
    const steps = LENS_TOURS[mode];
    if (!steps || !steps[idx]) return;
    activeTourMode = mode;
    activeTourStep = idx;
    const step = steps[idx];
    station.chooseMode(mode, true);
    if (mode === 0) {
      if (step.action === 'wire') {
        station.runCommand('bare');
        station.runCommand('cut');
      } else if (typeof step.action === 'string') {
        station.runCommand(step.action);
      }
    } else if (mode === 1 && typeof step.action === 'number') {
      station.patchState({ probe: step.action });
    } else if (mode === 2) {
      if (step.action === 'pair') {
        station.patchState({ pair: true });
        station.runCommand('middle');
      } else if (typeof step.action === 'string') {
        station.runCommand(step.action);
      }
    } else if (mode === 3) {
      if (step.action === 'backward') station.runCommand('flip');
      if (step.action === 'larmor') station.patchState({ I: 2.2 });
    }
    tourNote = step.note;
  }

  function openModal(req: {
    station: RegisteredStation;
    preserveOnClose: boolean;
    tourMode?: number;
    tourStep?: number;
  }) {
    if (!dialogEl || dialogEl.open) return;
    const bench = req.station.getBenchElement();
    const slot = req.station.getSlot();
    if (!bench || !slot) return;

    returnTarget = document.activeElement;
    restoreSnapshot = req.preserveOnClose ? req.station.getStateSnapshot() : null;
    activeStation = req.station;
    movedBench = bench;
    originSlot = slot;

    slot.style.height = `${slot.offsetHeight}px`;
    dialogEl.append(bench);
    chapterBridge.setExpandedStation(req.station);
    document.dispatchEvent(new CustomEvent('atlas-expand-change'));

    if (req.tourMode !== undefined && req.tourStep !== undefined) {
      applyTourStep(req.station, req.tourMode, req.tourStep);
    } else {
      activeTourMode = null;
      activeTourStep = -1;
      tourNote = '';
    }

    dialogEl.showModal();
    req.station.markDirty();
    chapterBridge.requestTick();
    // 下一帧布局稳定后再重绘一次，确保全屏画幅与 SVG 引线端点严格同步
    requestAnimationFrame(() => {
      req.station.markDirty();
      chapterBridge.requestTick();
    });
  }

  function handleDialogClose() {
    const st = activeStation;
    const snap = restoreSnapshot;
    const bench = movedBench;
    const slot = originSlot;

    activeStation = null;
    activeTourMode = null;
    activeTourStep = -1;
    tourNote = '';
    restoreSnapshot = null;
    movedBench = null;
    originSlot = null;

    chapterBridge.setExpandedStation(null);
    if (st && snap) {
      st.restoreStateSnapshot(snap);
    }
    if (slot && bench) {
      slot.prepend(bench);
      slot.style.height = '';
    }
    document.dispatchEvent(new CustomEvent('atlas-expand-change'));
    if (returnTarget instanceof HTMLElement && returnTarget.isConnected) {
      returnTarget.focus({ preventScroll: true });
    }
    returnTarget = null;

    if (st) {
      st.markDirty();
      if (!st.isVisible() && (st.kind === 'lens' || st.kind === 'scan')) st.stopPlayback();
      requestAnimationFrame(() => {
        st.markDirty();
        chapterBridge.requestTick();
      });
    }
    chapterBridge.requestTick();
  }

  onMount(() => {
    chapterBridge.setModalHandler(openModal);

    const onCloseReq = () => {
      if (dialogEl?.open) dialogEl.close();
    };
    const onClearStep = () => {
      if (activeTourMode === null || activeTourStep < 0) return;
      activeTourStep = -1;
      tourNote = FREE_HINTS[activeTourMode] || '';
    };
    const onRemoveContext = () => {
      activeTourMode = null;
      activeTourStep = -1;
      tourNote = '';
    };

    document.addEventListener('atlas-close-expand', onCloseReq);
    document.addEventListener('atlas-clear-tour-step', onClearStep);
    document.addEventListener('atlas-remove-tour-context', onRemoveContext);

    return () => {
      chapterBridge.setModalHandler(null);
      document.removeEventListener('atlas-close-expand', onCloseReq);
      document.removeEventListener('atlas-clear-tour-step', onClearStep);
      document.removeEventListener('atlas-remove-tour-context', onRemoveContext);
    };
  });
</script>

<dialog id="big" aria-label="三维交互实验" bind:this={dialogEl} onclose={handleDialogClose}>
  {#if activeTourMode !== null && activeStation}
    <div class="context" style="min-height:72px">
      <div>
        {#each LENS_TOURS[activeTourMode] as step, i}
          <button
            type="button"
            aria-pressed={activeTourStep === i}
            onclick={() => activeStation && applyTourStep(activeStation, activeTourMode!, i)}
          >
            {step.title}
          </button>
        {/each}
      </div>
      <p>{tourNote}</p>
    </div>
  {/if}
</dialog>
