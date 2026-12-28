<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { ease, type ChamberTarget } from '../instrument/chamber-transition';
  import Chamber from '../experiments/ch05/Chamber.svelte';
  import '../experiments/ch05/labs.css';
  import { CHAPTER_CATALOG, getChapterPath } from '@/data/catalog';
  import {
    COLUMN_REGION_CAMERA,
    type ColumnConfiguration,
    type ColumnRegionId,
    HOME_COLUMN_PINS,
  } from '@/instrument/reference-column';
  import {
    type DeflectorLabel,
    type HomePinProjection,
    type SemColumnController,
    createSemColumnScene,
  } from '@/instrument/sem-column-scene';

  interface Props {
    baseUrl: string;
  }

  let { baseUrl }: Props = $props();

  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  const stillSrc = $derived(`${normBase}images/home/sem-column-still.png`);

  // 默认高亮第三篇（保留 A 版视觉焦点，全部 8 篇目录与 5 组引线均直达真实路由）
  let highlightedChapter = $state<number>(3);
  let settledChapter = $state<number>(3);
  let inChamber = $state(false);
  let openButton: HTMLButtonElement;
  let returnButton: HTMLButtonElement;
  let changing = $state(false);
  let travel = $state(0);
  let instrument: HTMLDivElement;
  let local: HTMLDivElement;
  let experiment: ReturnType<typeof Chamber>;
  let target = $state<ChamberTarget | undefined>();
  let columnHeight = $state(0);
  let localHeight = $state(0);
  let motionFrame = 0;
  let revision = 0;
  const blend = $derived(ease((travel - .68) / .28));
  const labels = $derived(1 - ease(travel / .26));
  const opening = $derived(ease((travel - .45) / .43));
  const controls = $derived(ease((travel - .84) / .16));
  const cut = $derived(target
    ? 'inset(' + target.top * opening + 'px 0 ' +
      Math.max(0, columnHeight - target.top - target.height) * opening + 'px)'
    : 'none');
  async function showChamber(show: boolean) {
    if (show === inChamber) return;
    const token = ++revision;
    cancelAnimationFrame(motionFrame);
    if (!changing) {
      travel = show ? 0 : 1;
      if (show) columnHeight = instrument.offsetHeight;
      else localHeight = local.offsetHeight;
    }
    changing = true;
    if (dwellTimer) clearTimeout(dwellTimer);
    inChamber = show;
    const url = new URL(location.href);
    if (show) url.searchParams.set('chamber', '1');
    else url.searchParams.delete('chamber');
    history.replaceState(history.state, '', url);
    await tick();
    if (token !== revision) return;
    const finish = async () => {
      travel = show ? 1 : 0;
      changing = false;
      target = undefined;
      await tick();
      if (token !== revision) return;
      (show ? returnButton : openButton)?.focus({ preventScroll: true });
      if (!show) requestRender();
    };
    target = experiment?.framing(local);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!target || motion.matches || !ctrl) return finish();
    columnHeight = instrument.offsetHeight;
    localHeight = local.offsetHeight;
    let previous = performance.now();
    const move = (now: number) => {
      if (token !== revision) return;
      const delta = Math.max(0, Math.min(55, now - previous));
      previous = now;
      travel = Math.min(1, Math.max(0, travel + delta / (show ? 920 : -790)));
      if (motion.matches || document.hidden || travel === (show ? 1 : 0)) {
        void finish();
        return;
      }
      renderColumn();
      motionFrame = requestAnimationFrame(move);
    };
    renderColumn();
    motionFrame = requestAnimationFrame(move);
  }
  let detail = $state(false);
  let configuration = $state<ColumnConfiguration>('mechanical');
  const options = [
    { id: 'mechanical', title: '机械选孔' },
    { id: 3, title: '三级偏转' },
    { id: 4, title: '四级偏转' },
  ] as const;
  const detailCamera = { yaw: -0.15, pitch: 0.12, cy: 2.12, zoom: 1.89 };
  function setView(show: boolean, choice = configuration) {
    detail = show;
    configuration = choice;
    if (dwellTimer) clearTimeout(dwellTimer);
    userDragged = false;
    highlightedChapter = settledChapter = 3;
    Object.assign(camTarget, show ? detailCamera : COLUMN_REGION_CAMERA['condenser-column']);
    const parameters = new URLSearchParams(location.search);
    if (show) parameters.set('column', String(choice));
    else parameters.delete('column');
    const query = parameters.toString();
    history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
    requestRender();
  }
  let hydrated = $state(false);
  let webglReady = $state(false);

  let stageEl = $state<HTMLDivElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let pins = $state<HomePinProjection[]>([]);
  let stages = $state<DeflectorLabel[]>([]);
  let stageW = $state(0);
  let stageH = $state(0);

  let activeMeta = $derived(
    CHAPTER_CATALOG.find((c) => c.number === highlightedChapter) || CHAPTER_CATALOG[2]
  );
  let activeHref = $derived(getChapterPath(activeMeta.slug, normBase));

  // 防抖：经过目录先轻量高亮，停留 180ms 后再缓动驱动三维视角，连续掠过取消旧目标
  let dwellTimer: ReturnType<typeof setTimeout> | null = null;
  let userDragged = false;

  const camCur = { yaw: -0.24, pitch: 0.14, cy: 0.4, zoom: 1.04 };
  const camTarget = { yaw: -0.24, pitch: 0.14, cy: 0.4, zoom: 1.04 };

  function previewChapter(num: number, immediate = false) {
    highlightedChapter = num;
    if (dwellTimer) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    const apply = () => {
      settledChapter = num;
      const meta = CHAPTER_CATALOG.find((c) => c.number === num);
      if (meta && !userDragged && !detail && !inChamber) {
        const target = COLUMN_REGION_CAMERA[meta.columnRegionId as ColumnRegionId];
        Object.assign(camTarget, target);
      }
      requestRender();
    };
    if (immediate) apply();
    else dwellTimer = setTimeout(apply, 180);
  }

  function resolvePinHref(pin: { chapterNumber: number; targetAnchor?: string }): string {
    const ch = CHAPTER_CATALOG.find((c) => c.number === pin.chapterNumber);
    if (!ch) return normBase;
    const baseHref = getChapterPath(ch.slug, normBase);
    if (pin.targetAnchor === 'ch04-spot-lab') return baseHref + '?view=octupole#ch04-spot-lab';
    if (pin.targetAnchor === 'sap' && configuration !== 'mechanical') return baseHref + '?deflect=' + configuration + '#sap';
    return pin.targetAnchor ? `${baseHref}#${pin.targetAnchor}` : baseHref;
  }

  let ctrl: SemColumnController | null = null;
  let rafId = 0;
  let animT = 0;
  let lastFrame = 0;
  let visible = true;

  function requestRender() {
    if (typeof window === 'undefined' || rafId || !ctrl) return;
    rafId = requestAnimationFrame(loop);
  }

  function loop(now: number) {
    rafId = 0;
    if (!ctrl || changing || inChamber || document.hidden || !visible) return;
    const dt = Math.min(60, Math.max(0, now - lastFrame));
    lastFrame = now;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      animT = (animT + dt / 4800) % 1;
    }

    let moving = false;
    for (const k of ['yaw', 'pitch', 'cy', 'zoom'] as const) {
      const diff = camTarget[k] - camCur[k];
      if (Math.abs(diff) < 0.0005 || reduced) {
        camCur[k] = camTarget[k];
      } else {
        camCur[k] += diff * (1 - Math.exp(-Math.max(10, dt) / 115));
        moving = true;
      }
    }

    renderColumn();
    if (!reduced || moving) requestRender();
  }

  function renderColumn() {
    if (!ctrl) return;
    const settledMeta = CHAPTER_CATALOG.find((c) => c.number === settledChapter) || CHAPTER_CATALOG[2];
    const out = ctrl.render({
      detail, configuration,
      passage: changing && target ? { target, progress: travel } : undefined,
      activeRegion: detail ? 'condenser-column' : settledMeta.columnRegionId as ColumnRegionId,
      yaw: camCur.yaw,
      pitch: camCur.pitch,
      cy: camCur.cy,
      zoom: camCur.zoom,
      t: animT,
    });
    pins = out.pins;
    stages = out.stages;
    stageW = out.w;
    stageH = out.h;

  }

  function handlePointerDown(e: PointerEvent) {
    if (!ctrl || !stageEl) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    userDragged = true;
    stageEl.setPointerCapture(e.pointerId);
    let lx = e.clientX;
    let ly = e.clientY;
    const onMove = (ev: PointerEvent) => {
      camTarget.yaw += (lx - ev.clientX) * 0.007;
      camTarget.pitch = Math.min(1.1, Math.max(-0.55, camTarget.pitch + (ev.clientY - ly) * 0.006));
      camCur.yaw = camTarget.yaw;
      camCur.pitch = camTarget.pitch;
      lx = ev.clientX;
      ly = ev.clientY;
      requestRender();
    };
    const onEnd = () => {
      stageEl?.removeEventListener('pointermove', onMove);
      stageEl?.removeEventListener('lostpointercapture', onEnd);
    };
    stageEl.addEventListener('pointermove', onMove);
    stageEl.addEventListener('lostpointercapture', onEnd);
  }

  function resetCamera() {
    userDragged = false;
    const meta = CHAPTER_CATALOG.find((c) => c.number === settledChapter) || CHAPTER_CATALOG[2];
    Object.assign(camTarget, detail ? detailCamera : COLUMN_REGION_CAMERA[meta.columnRegionId as ColumnRegionId]);
    requestRender();
  }

  onMount(() => {
    hydrated = true;

    const nightBtn = document.getElementById('night');
    const onNight = () => {
      const isNight = document.body.classList.toggle('night');
      try {
        localStorage.setItem('sem-atlas-theme', isNight ? 'night' : 'light');
      } catch {
        // 忽略受限存储
      }
      requestRender();
    };
    nightBtn?.addEventListener('click', onNight);

    if (canvasEl) {
      ctrl = createSemColumnScene(canvasEl);
      if (ctrl) {
        webglReady = true;
        const initial = new URLSearchParams(location.search).get('column');
        const option = options.find(item => String(item.id) === initial);
        if (option) setView(true, option.id);
        else if (new URLSearchParams(location.search).get('chamber') === '1') {
          inChamber = true;
          travel = 1;
        }
        lastFrame = performance.now();
        requestRender();
      }
    }

    const ro = new ResizeObserver(() => {
      if (changing && experiment && local) {
        target = experiment.framing(local);
        localHeight = local.offsetHeight;
        columnHeight = instrument.offsetHeight;
      }
      requestRender();
    });
    if (stageEl) ro.observe(stageEl);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestRender();
    });
    if (stageEl) io.observe(stageEl);

    const onVis = () => {
      if (!document.hidden) requestRender();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      if (dwellTimer) clearTimeout(dwellTimer);
      revision++;
      cancelAnimationFrame(motionFrame);
      if (rafId) cancelAnimationFrame(rafId);
      nightBtn?.removeEventListener('click', onNight);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      io.disconnect();
      ctrl?.dispose();
      ctrl = null;
    };
  });
</script>

<svelte:window onkeydown={event => { if (event.key === 'Escape' && inChamber) showChamber(false); }} />
<main class="folio">
  <section class="folio-toc" aria-label="全书目录">
    <h1>扫描电子显微镜</h1>

    <nav class="chapter-list" aria-label="章节顺序">
      {#each CHAPTER_CATALOG as chapter}
        <a
          href={getChapterPath(chapter.slug, normBase)}
          class="chapter-row"
          class:chosen={highlightedChapter === chapter.number}
          class:appendix={chapter.group === 'appendix'}
          onpointerenter={(e) => e.pointerType === 'mouse' && previewChapter(chapter.number)}
          onfocus={() => previewChapter(chapter.number)}
        >
          <i>{chapter.zhNum}</i>
          <span>{chapter.shortTitle}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </a>
      {/each}
    </nav>
  </section>

  <section class="column-panel" class:changing
    style:height={changing && columnHeight ? columnHeight + (localHeight - columnHeight) * ease(travel) + 'px' : undefined}
    style:--labels={String(labels)} style:--controls={String(controls)} aria-label="扫描电子显微镜整机结构参照">
    <div class="instrument" bind:this={instrument} hidden={inChamber && !changing}
      inert={inChamber || changing} style:clip-path={cut} style:opacity={1 - ease((travel - .90) / .08)}>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="column-stage"
      bind:this={stageEl}
      onpointerdown={handlePointerDown}
      ondblclick={resetCamera}
    >
      {#if !hydrated || !webglReady}
        <img
          class="column-still"
          src={stillSrc}
          alt="扫描电子显微镜教学参考构型半剖示意"
          width="960"
          height="1120"
        />
      {/if}

      <canvas
        class="column-canvas"
        hidden={hydrated && !webglReady}
        tabindex="0"
        aria-label="扫描电子显微镜整机三维半剖参照，可拖动旋转，双击恢复默认视角"
        bind:this={canvasEl}
        onkeydown={(e) => {
          if (e.key === 'Escape' && detail) {
            setView(false);
          } else if (e.key === 'ArrowLeft') {
            userDragged = true;
            camTarget.yaw -= 0.14;
            requestRender();
          } else if (e.key === 'ArrowRight') {
            userDragged = true;
            camTarget.yaw += 0.14;
            requestRender();
          } else if (e.key === 'Escape' || e.key === '0') {
            resetCamera();
          }
        }}
      ></canvas>

      {#if webglReady && pins.length && stageW > 0}
        <svg class="column-lines" viewBox={`0 0 ${stageW} ${stageH}`} aria-hidden="true">
          {#each stages as stage}
            <text x={stage.xy[0]} y={stage.xy[1]} fill="var(--ink)" font-size={stageW < 450 ? 10 : 12}
              dominant-baseline="middle" stroke="var(--bg)" stroke-width="3" paint-order="stroke">{stage.text}</text>
          {/each}
          {#each pins as pin}
            {@const edgeX = pin.side > 0 ? stageW - 14 : 14}
            {@const elbowX = pin.side > 0 ? stageW - 92 : 92}
            {@const active = detail ? pin.id === 'plate' : activeMeta.columnRegionId === pin.region || highlightedChapter === pin.chapterNumber}
            <path
              d={`M${pin.xy[0].toFixed(1)},${pin.xy[1].toFixed(1)} L${elbowX.toFixed(1)},${pin.xy[1].toFixed(1)} H${edgeX.toFixed(1)}`}
              fill="none"
              stroke={active ? 'var(--accent)' : 'currentColor'}
              opacity={active ? 0.95 : 0.45}
              stroke-width={active ? 1.35 : 1}
            />
            <circle
              cx={pin.xy[0].toFixed(1)}
              cy={pin.xy[1].toFixed(1)}
              r="3.4"
              fill={active ? 'var(--accent)' : 'var(--ink)'}
              stroke="var(--bg)"
              stroke-width="1.5"
            />
          {/each}
        </svg>

        <div class="column-pins">
          {#each pins as pin}
            {@const active = detail ? pin.id === 'plate' : activeMeta.columnRegionId === pin.region || highlightedChapter === pin.chapterNumber}
            <a
              href={resolvePinHref(pin)}
              class="column-pin"
              class:chosen={active}
              style={`top:${(pin.xy[1] - 14).toFixed(1)}px;${pin.side > 0 ? 'right:14px' : 'left:14px'}`}
              onpointerenter={(e) => !detail && e.pointerType === 'mouse' && previewChapter(pin.chapterNumber)}
              onfocus={() => !detail && previewChapter(pin.chapterNumber)}
            >
              {pin.label}
            </a>
          {/each}
        </div>
      {:else if !webglReady}
        <!-- 静态降级下的精简部件直达锚点（纯 <a> 链接，无脚本与无 WebGL 均可直达） -->
        <div class="column-pins">
          {#each HOME_COLUMN_PINS as pin, idx}
            {@const yPct = [19, 36, 56, 68, 79][idx]}
            <a
              href={resolvePinHref(pin)}
              class="column-pin"
              class:chosen={highlightedChapter === pin.chapterNumber}
              style={`top:${yPct}%;${pin.side > 0 ? 'right:14px' : 'left:14px'}`}
            >
              {pin.label}
            </a>
          {/each}
        </div>
      {/if}
    </div>

    {#if webglReady}
      <div class="optics-switch" role="group" aria-label="镜筒构型">
        <button type="button" onclick={() => setView(!detail)}>{detail ? '← 整机' : '放大镜筒'}</button>
        {#if !detail}
          <button type="button" bind:this={openButton} onclick={() => showChamber(true)}>放大样品室</button>
        {:else}
          {#each options as option}
            <button type="button" aria-pressed={configuration === option.id}
              onclick={() => setView(true, option.id)}>{option.title}</button>
          {/each}
          <button type="button" onclick={resetCamera}>复位</button>
        {/if}
      </div>
    {/if}
    <div class="column-caption" aria-live="polite">
      {#if detail}
        {#if configuration === 'mechanical'}
          移动五孔钼片，将选定孔送到光轴上。
        {:else}
          {configuration === 3 ? '三级偏转让束线斜穿外围孔，再回到光轴。' : '四级偏转先平移，垂直穿孔后再移回光轴。'}
        {/if}
        <a href={resolvePinHref({ chapterNumber: 3, targetAnchor: configuration === 'mechanical' ? 'aperture3d' : 'sap' })}>进入选孔实验 →</a>
      {:else}
      <strong>第{activeMeta.zhNum}篇　{activeMeta.shortTitle}</strong>　{activeMeta.columnHint}
      <a href={activeHref}>进入阅读 →</a>
      {/if}
    </div>
    <div class="column-meta-note">
      钨灯丝教学构型 · 束路与尺寸示意 · 拖动观察，双击复位
    </div>
    </div>
    {#if inChamber || changing}
      <div class="lab5 chamber-detail" bind:this={local} style:opacity={blend} inert={!inChamber}>
        <button type="button" bind:this={returnButton} onclick={() => showChamber(false)}>← 整机</button>
        <div inert={changing}>
          <Chamber bind:this={experiment} href={resolvePinHref({ chapterNumber: 5, targetAnchor: 'ch05-chamber-lab' })} />
        </div>
      </div>
    {/if}
  </section>
</main>

<style>
  .instrument:not([hidden]) {display:flex;flex-direction:column;align-items:center;width:100%}
  .changing {overflow:clip;overflow-anchor:none}
  .changing .chamber-detail > button,
  .changing .chamber-detail > div > :global(:not(.chamber)),
  .changing .chamber-detail :global(.chamber-notes),
  .changing .chamber-detail :global(.l5-tag) {opacity:var(--controls)}
  .changing .instrument, .changing .chamber-detail {position:absolute;top:0;left:0;width:100%}
  .changing :is(.column-pins,.column-lines,.optics-switch,.column-caption,.column-meta-note) {opacity:var(--labels)}
  .chamber-detail {width:100%;min-width:0;margin:0;border:0;font-size:14px}
  .chamber-detail button {color:var(--accent)}
</style>
