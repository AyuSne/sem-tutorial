<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { ease, type ChamberTarget } from '../instrument/chamber-transition';
  import { sources, ids } from '../physics/source';
  import type { GunId } from '../physics/aberration/optical-model';
  import Gun from '../experiments/ch02/Gun.svelte';
  import '../experiments/ch02/labs.css';
  import Chamber from '../experiments/ch05/Chamber.svelte';
  import '../experiments/ch05/labs.css';
  import { CHAPTER_CATALOG, getChapterPath } from '@/data/catalog';
  import {
    COLUMN_REGION_CAMERA, beamStops,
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
  let exterior = $state(false);
  let inLocal = $state(false);
  let gunId = $state<GunId>("tungsten");
  let gunMode = $state(false);
  let gunButton: HTMLButtonElement;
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
  const blend = $derived(gunMode ? ease((travel - .825) / .135) : ease((travel - .68) / .28));
  const labels = $derived(1 - ease(travel / .26));
  const opening = $derived(ease((travel - .45) / .43));
  const controls = $derived(ease((travel - .84) / .16));
  const cut = $derived(target
    ? 'inset(' + target.top * opening + 'px 0 ' +
      Math.max(0, columnHeight - target.top - target.height) * opening + 'px)'
    : 'none');
  function framing() {
    if (!gunMode) return experiment?.framing(local);
    const machine = local.querySelector<HTMLElement>('.machine');
    if (!machine?.offsetHeight) return;
    const box = machine.getBoundingClientRect(), area = local.getBoundingClientRect();
    return {
      gun: true, center: 0, middle: 13.38, half: Math.max(3.18, 3.76*box.height/box.width),
      yaw: -14, pitch: 10, top: box.top-area.top, height: box.height,
      horizontal: (box.left-area.left+box.width/2)/area.width-.5
    };
  }
  function selectLocal(gun: boolean) {
    gunMode = gun;
    savedChapter = settledChapter;
    highlightedChapter = gun ? 2 : 5;
  }
  function revealLocal() {
    if (inLocal && local && matchMedia('(max-width: 820px)').matches) {
      local.parentElement?.scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  async function showLocal(show: boolean, gun = false) {
    if (show === inLocal) return;
    if (show) { exterior=false; selectLocal(gun); }
    else highlightedChapter = savedChapter;
    const token = ++revision;
    cancelAnimationFrame(motionFrame);
    if (!changing) {
      travel = show ? 0 : 1;
      if (show) columnHeight = instrument.offsetHeight;
      else localHeight = local.offsetHeight;
    }
    changing = true;
    if (dwellTimer) clearTimeout(dwellTimer);
    inLocal = show;
    const url = new URL(location.href);
    url.searchParams.delete('chamber');
    url.searchParams.delete('gun');
    if (show) url.searchParams.set(gunMode ? 'gun' : 'chamber', '1');
    history.replaceState(history.state, '', url);
    await tick();
    if (token !== revision) return;
    const finish = async () => {
      travel = show ? 1 : 0;
      changing = false;
      target = undefined;
      await tick();
      if (token !== revision) return;
      (show ? returnButton : gunMode ? gunButton : openButton)?.focus({ preventScroll: true });
      if (show) revealLocal();
      if (!show) requestRender();
    };
    target = framing();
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
  let stop = $state(-1);
  let savedCamera = { yaw: 0,pitch: 0,cy: 0,zoom:1 };
  let savedChapter = 3;
  let savedDrag = false;
  let tourButton: HTMLButtonElement;
  let exitTour: HTMLButtonElement;
  function inspect(index: number) {
    exterior=false;
    if (dwellTimer) clearTimeout(dwellTimer);
    if (index < 0) {
      stop=-1;
      Object.assign(camTarget,savedCamera);
      userDragged=savedDrag;
      settledChapter=highlightedChapter=savedChapter;
      tick().then(()=>tourButton?.focus({preventScroll:true}));
    } else {
      if (stop<0) {
        savedCamera={...camCur};
        savedDrag=userDragged;
        savedChapter=settledChapter;
        tick().then(()=>exitTour?.focus({preventScroll:true}));
      }
      stop=index;
      const item=beamStops[index];
      userDragged=false;
      settledChapter=highlightedChapter=item.chapter;
      Object.assign(camTarget,{yaw:-.12,pitch:.085,cy:item.y-1.8,zoom:index===8?1.83:2.5});
    }
    requestRender();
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
    exterior=false;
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

  function gunChapter(id: GunId) {
    const [path,hash] = resolvePinHref(HOME_COLUMN_PINS[0]).split('#');
    return path + '?gunSource=' + id + '#' + hash;
  }

  function previewChapter(num: number, immediate = false) {
    if (stop >= 0 || inLocal || changing) return;
    highlightedChapter = num;
    if (dwellTimer) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    const apply = () => {
      settledChapter = num;
      const meta = CHAPTER_CATALOG.find((c) => c.number === num);
      if (meta && !userDragged && !detail && !inLocal) {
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
    if (!ctrl || changing || inLocal || document.hidden || !visible) return;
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
      detail, configuration, exterior, gun: gunId, inspect: beamStops[stop],
      passage: changing && target ? { target, progress: travel } : undefined,
      activeRegion: detail ? 'condenser-column' : settledMeta.columnRegionId as ColumnRegionId,
      yaw: camCur.yaw,
      pitch: camCur.pitch,
      cy: camCur.cy,
      zoom: camCur.zoom,
      t: animT,
    });
    pins = stop < 0 ? out.pins : out.pins.filter(pin => Math.abs(pin.xy[1]-out.h/2)<out.h*.42);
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
    if (stop>=0) return inspect(stop);
    userDragged = false;
    const meta = CHAPTER_CATALOG.find((c) => c.number === settledChapter) || CHAPTER_CATALOG[2];
    Object.assign(camTarget, detail ? detailCamera : COLUMN_REGION_CAMERA[meta.columnRegionId as ColumnRegionId]);
    requestRender();
  }

  onMount(() => {
    hydrated = true;
    try {
      const source = JSON.parse(sessionStorage.getItem('atlas5-1-2-assembly') || '{}').gun;
      if (ids.includes(source)) gunId = source;
    } catch { /* 存储受限时采用钨灯丝 */ }

    const nightBtn = document.getElementById('night');
    const onNight = () => {
      const isNight = document.body.classList.toggle('night');
      try {
        localStorage.setItem('sem-atlas-theme', isNight ? 'night' : 'light');
      } catch {
        // 忽略受限存储
      }
      document.dispatchEvent(new Event('atlas-themechange'));
      requestRender();
    };
    nightBtn?.addEventListener('click', onNight);

    if (canvasEl) {
      ctrl = createSemColumnScene(canvasEl);
      if (ctrl) {
        webglReady = true;
        const query = new URLSearchParams(location.search);
        const initial = query.get('column');
        const option = options.find(item => String(item.id) === initial);
        if (option) setView(true, option.id);
        else if (query.get('gun') === '1' || query.get('chamber') === '1') {
          selectLocal(query.get('gun') === '1');
          inLocal = true;
          travel = 1;
          void tick().then(revealLocal);
        }
        lastFrame = performance.now();
        requestRender();
      }
    }

    const ro = new ResizeObserver(() => {
      if (changing && local) {
        target = framing();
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

<svelte:window onkeydown={event => { if (event.key !== 'Escape') return;
  if (inLocal) showLocal(false);
  else if (stop>=0) inspect(-1); }} />
<main class="folio">
  <section class="folio-toc" aria-label="全书目录">
    <h1>扫描电子显微镜</h1>
    <a class="jump-instrument" href="#instrument">看整机 ↓</a>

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

  <section id="instrument" class="column-panel" class:changing
    style:height={changing && columnHeight ? columnHeight + (localHeight - columnHeight) * ease(travel) + 'px' : undefined}
    style:--labels={String(labels)} style:--controls={String(controls)} aria-label="扫描电子显微镜整机结构参照">
    <div class="instrument" bind:this={instrument} hidden={inLocal && !changing}
      inert={inLocal || changing} style:clip-path={cut} style:opacity={1 - ease((travel - .90) / .08)}>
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
              class:trace={pin.id==="trace"}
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
        {#if stop>=0}
          <button type="button" bind:this={exitTour} onclick={() => inspect(-1)}>← 整机</button>
          <button type="button" disabled={stop===0} onclick={() => inspect(stop-1)}>上一步</button>
          <input aria-label="沿束位置" type="range" min="0" max={beamStops.length-1} value={stop} oninput={e=>inspect(Number(e.currentTarget.value))}/>
          <button type="button" disabled={stop===beamStops.length-1} onclick={() => inspect(stop+1)}>下一步</button>
        {:else}
        {#if !detail}
          <button type="button" aria-pressed={exterior} onclick={() => {exterior=!exterior; requestRender()}}>{exterior?'看半剖':'看外观'}</button>
          <button type="button" bind:this={tourButton} onclick={() => inspect(0)}>沿束观察</button>
          <button type="button" bind:this={gunButton} onclick={() => showLocal(true, true)}>放大电子枪</button>{/if}
        <button type="button" onclick={() => setView(!detail)}>{detail ? '← 整机' : '放大镜筒'}</button>
        {#if !detail}
          <button type="button" bind:this={openButton} onclick={() => showLocal(true)}>放大样品室</button>
        {:else}
          {#each options as option}
            <button type="button" aria-pressed={configuration === option.id}
              onclick={() => setView(true, option.id)}>{option.title}</button>
          {/each}
          <button type="button" onclick={resetCamera}>复位</button>
        {/if}
        {/if}
      </div>
    {/if}
    <div class="column-caption" aria-live="polite">
      {#if exterior}
        <strong>外观</strong>　拖动观察枪室压环、镜筒调节杆和样品室侧法兰。切回半剖可保持当前角度。
      {:else if stop>=0}
        {@const item=beamStops[stop]}
        <strong>{stop+1} / {beamStops.length}　{item.name}</strong>　{item.note}
        <a href={resolvePinHref({chapterNumber:item.chapter,targetAnchor:stop===5 && configuration==='mechanical'?'aperture3d':item.anchor})}>看对应实验 →</a>
      {:else if detail}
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
      {sources[gunId].name}教学构型 · 束路与尺寸示意 · 拖动观察，双击复位
    </div>
    </div>
    {#if inLocal || changing}
      <div class="lab5 chamber-detail ready" class:lab2={gunMode} bind:this={local} style:opacity={blend} inert={!inLocal}>
        <button type="button" bind:this={returnButton} onclick={() => showLocal(false)}>← 整机</button>
        {#if gunMode}
          <strong>电子枪</strong>
          <div class="l5-mount" inert={changing}>
            <Gun onGun={(id: GunId) => { gunId = id; }} chapterHref={gunChapter(gunId)} />
          </div>
        {:else}
        <div inert={changing}>
          <Chamber bind:this={experiment} href={resolvePinHref({ chapterNumber: 5, targetAnchor: 'ch05-chamber-lab' })} />
        </div>
        {/if}
      </div>
    {/if}
  </section>
</main>

<style>
  .instrument:not([hidden]) {display:flex;flex-direction:column;align-items:center;width:100%}
  .changing {overflow:clip;overflow-anchor:none}
  .changing .chamber-detail > button,
  .changing .chamber-detail:not(.lab2) > div > :global(:not(.chamber)),
  .changing .lab2 :global(.l5-mount > :not(.bench)), .changing .lab2 strong,
  .changing .chamber-detail :global(.chamber-notes),
  .changing .chamber-detail :global(.l5-tag) {opacity:var(--controls)}
  .changing .instrument, .changing .chamber-detail {position:absolute;top:0;left:0;width:100%}
  .changing :is(.column-pins,.column-lines,.optics-switch,.column-caption,.column-meta-note) {opacity:var(--labels)}
  .chamber-detail {width:100%;min-width:0;margin:0;border:0;font-size:14px}
  .changing .lab2 :global(.bench aside), .changing .lab2 :global(.machine svg) {opacity:var(--controls)}
  .chamber-detail strong {margin-left:1.5em;font:600 20px var(--serif)}
  .chamber-detail.lab2 :global(.machine) {height:clamp(290px,57cqw,470px)}
  .optics-switch input{accent-color:var(--accent);width:clamp(74px,13vw,180px)}
  .optics-switch button:disabled{opacity:.4;cursor:default}
  .column-pin.trace {background:var(--bg);min-height:24px;line-height:22px;padding-inline:4px}
  .jump-instrument{display:none}
  .column-panel{scroll-margin-top:64px}
  @media(max-width:820px){
    .jump-instrument{display:inline-block;color:var(--accent);margin-bottom:12px}
  }
  .chamber-detail button {color:var(--accent)}
</style>
