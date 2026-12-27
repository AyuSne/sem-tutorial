<script lang="ts">
  import { onMount } from 'svelte';
  import { CHAPTER_CATALOG, type ChapterMeta, getChapterPath } from '@/data/catalog';
  import {
    COLUMN_REGION_CAMERA,
    type ColumnRegionId,
    HOME_COLUMN_PINS,
  } from '@/instrument/reference-column';
  import {
    type HomePinProjection,
    type SemColumnController,
    createSemColumnScene,
  } from '@/instrument/sem-column-scene';

  interface Props {
    baseUrl: string;
  }

  let { baseUrl }: Props = $props();

  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  const ch03Href = $derived(getChapterPath('03-electromagnetic-lens-and-scan', normBase));
  const stillSrc = $derived(`${normBase}images/home/sem-column-still.png`);

  // 默认高亮第三篇（与 A 版设计稿及当前最小闭环主入口对齐）
  let highlightedChapter = $state<number>(3);
  let settledChapter = $state<number>(3);
  let pendingNotice = $state<ChapterMeta | null>(null);
  let hydrated = $state(false);
  let webglReady = $state(false);

  let stageEl = $state<HTMLDivElement | null>(null);
  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let pins = $state<HomePinProjection[]>([]);
  let stageW = $state(0);
  let stageH = $state(0);

  let activeMeta = $derived(
    CHAPTER_CATALOG.find((c) => c.number === highlightedChapter) || CHAPTER_CATALOG[2]
  );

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
      if (meta && !userDragged) {
        const target = COLUMN_REGION_CAMERA[meta.columnRegionId as ColumnRegionId];
        Object.assign(camTarget, target);
      }
      requestRender();
    };
    if (immediate) apply();
    else dwellTimer = setTimeout(apply, 180);
  }

  function handleChapterClick(chapter: ChapterMeta, e: MouseEvent) {
    if (chapter.migrated) return;
    e.preventDefault();
    pendingNotice = chapter;
    previewChapter(chapter.number, true);
  }

  function handlePinClick(pin: HomePinProjection) {
    const ch = CHAPTER_CATALOG.find((c) => c.number === pin.chapterNumber);
    if (!ch) return;
    if (ch.migrated) {
      const targetUrl = pin.targetAnchor ? `${ch03Href}#${pin.targetAnchor}` : ch03Href;
      window.location.href = targetUrl;
      return;
    }
    pendingNotice = ch;
    previewChapter(ch.number, true);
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
    if (!ctrl || document.hidden || !visible) return;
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

    const settledMeta = CHAPTER_CATALOG.find((c) => c.number === settledChapter) || CHAPTER_CATALOG[2];
    const out = ctrl.render({
      activeRegion: settledMeta.columnRegionId as ColumnRegionId,
      yaw: camCur.yaw,
      pitch: camCur.pitch,
      cy: camCur.cy,
      zoom: camCur.zoom,
      t: animT,
    });
    pins = out.pins;
    stageW = out.w;
    stageH = out.h;

    if (!reduced || moving) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function handlePointerDown(e: PointerEvent) {
    if (!ctrl || !stageEl) return;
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
    Object.assign(camTarget, COLUMN_REGION_CAMERA[meta.columnRegionId as ColumnRegionId]);
    requestRender();
  }

  onMount(() => {
    hydrated = true;

    const nightBtn = document.getElementById('home-night');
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
        lastFrame = performance.now();
        requestRender();
      }
    }

    const ro = new ResizeObserver(() => requestRender());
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

<main class="folio">
  <section class="folio-toc" aria-label="全书目录">
    <h1>扫描电子显微镜</h1>

    <nav class="chapter-list" aria-label="章节顺序">
      {#each CHAPTER_CATALOG as chapter}
        {#if chapter.migrated}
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
        {:else}
          <button
            type="button"
            class="chapter-row pending"
            class:chosen={highlightedChapter === chapter.number}
            class:appendix={chapter.group === 'appendix'}
            onpointerenter={(e) => e.pointerType === 'mouse' && previewChapter(chapter.number)}
            onfocus={() => previewChapter(chapter.number)}
            onclick={(e) => handleChapterClick(chapter, e)}
          >
            <i>{chapter.zhNum}</i>
            <span>{chapter.shortTitle}</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 12h16m-7-7 7 7-7 7" />
            </svg>
          </button>
        {/if}
      {/each}
    </nav>
  </section>

  <section class="column-panel" aria-label="扫描电子显微镜整机结构参照">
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
          if (e.key === 'ArrowLeft') {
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
          {#each pins as pin}
            {@const edgeX = pin.side > 0 ? stageW - 14 : 14}
            {@const elbowX = pin.side > 0 ? stageW - 92 : 92}
            {@const active = activeMeta.columnRegionId === pin.region || highlightedChapter === pin.chapterNumber}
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
            {@const active = activeMeta.columnRegionId === pin.region || highlightedChapter === pin.chapterNumber}
            <button
              type="button"
              class="column-pin"
              class:chosen={active}
              style={`top:${(pin.xy[1] - 14).toFixed(1)}px;${pin.side > 0 ? 'right:14px' : 'left:14px'}`}
              onpointerenter={(e) => e.pointerType === 'mouse' && previewChapter(pin.chapterNumber)}
              onfocus={() => previewChapter(pin.chapterNumber)}
              onclick={() => handlePinClick(pin)}
            >
              {pin.label}
            </button>
          {/each}
        </div>
      {:else if !webglReady}
        <!-- 静态降级下的精简部件锚点（按固定视觉比例定位，零无效三维按钮） -->
        <div class="column-pins">
          {#each HOME_COLUMN_PINS as pin, idx}
            {@const yPct = [19, 36, 56, 68, 79][idx]}
            <button
              type="button"
              class="column-pin"
              class:chosen={highlightedChapter === pin.chapterNumber}
              style={`top:${yPct}%;${pin.side > 0 ? 'right:14px' : 'left:14px'}`}
              onclick={() => handlePinClick({ ...pin, xy: [0, 0] })}
            >
              {pin.label}
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <div class="column-caption" aria-live="polite">
      {#if pendingNotice && !pendingNotice.migrated && pendingNotice.number === highlightedChapter}
        <strong>第{pendingNotice.zhNum}篇　{pendingNotice.shortTitle}</strong>（本轮闭环尚未迁入）—— {pendingNotice.columnHint}。
        <a href={ch03Href}>先阅读已迁入的第三篇 →</a>
      {:else}
        <strong>第{activeMeta.zhNum}篇</strong>　{activeMeta.columnHint}
        {#if activeMeta.migrated}
          <a href={ch03Href}>进入阅读 →</a>
        {/if}
      {/if}
    </div>
    <div class="column-meta-note">
      教学参考构型半剖示意（可拖动观察，双击复位；非特定商用机型实测 CAD）
    </div>
  </section>
</main>
