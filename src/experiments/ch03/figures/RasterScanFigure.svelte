<script lang="ts">
  import { chapterBridge } from '@/stores/chapter-bridge';
  import { grayAt, tickForPixel } from '@/physics/scan-optics';
  import { onMount } from 'svelte';

  let pixelIndex = $state(154);
  let running = $state(false);
  let sectionEl = $state<HTMLElement | null>(null);
  let rafId = 0;
  let lastT = 0;

  const pixels: { x: number; y: number; fill: string }[] = [];
  for (let j = 0; j < 16; j++) {
    for (let i = 0; i < 24; i++) {
      const c = grayAt(i, j);
      pixels.push({ x: i * 11, y: j * 11, fill: `rgb(${c},${c},${c})` });
    }
  }

  let xTrace = '';
  for (let j = 0; j < 16; j++) {
    xTrace += `${j ? 'L' : 'M'}${46 + j * 17} 311l16 -55`;
  }
  const yTrace = Array.from({ length: 16 }, (_, i) => `M${425 + i * 17} ${311 - i * 3.6}h17v-3.6`).join('');

  let cur = $derived.by(() => {
    const j = Math.floor(pixelIndex / 24);
    const i = pixelIndex % 24;
    const x = i * 11;
    const y = j * 11;
    return {
      i,
      j,
      x,
      y,
      filledPath: `M0 0H264V${y}H${x + 11}v11H0Z`,
      crossPath: `M0 ${y + 5.5}H264M${x + 5.5} 0V176 M${x} ${y}h11v11h-11Z`,
      dotX: 46 + j * 17 + (16 * i) / 23,
      dotXy: 311 - (i / 23) * 55,
      dotYx: 425 + j * 17 + (17 * i) / 24,
      dotYy: 311 - j * 3.6,
    };
  });

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function step(t: number) {
    if (!running) return;
    if (t - lastT > 46) {
      lastT = t;
      if (pixelIndex >= 383) {
        stop();
        return;
      }
      pixelIndex += 1;
      if (pixelIndex === 383) {
        stop();
        return;
      }
    }
    rafId = requestAnimationFrame(step);
  }

  function togglePlay() {
    if (running) {
      stop();
      return;
    }
    if (pixelIndex === 383) pixelIndex = 0;
    running = true;
    lastT = performance.now();
    rafId = requestAnimationFrame(step);
  }

  onMount(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    if (sectionEl) io.observe(sectionEl);
    return () => {
      stop();
      io.disconnect();
    };
  });
</script>

<section id="raster" class="figure" data-atlas-added="figure" data-pagefind-ignore="all" aria-label="逐点光栅扫描与双路驱动同步示意" bind:this={sectionEl}>
  <div class="chart">
    <svg class="illustration" viewBox="0 0 740 340" role="img" aria-label="24×16 像素采样、写入画面与 XY 偏转波形">
      <text x="176" y="25" fill="currentColor" text-anchor="middle">扫描位置</text>
      <text x="560" y="25" fill="currentColor" text-anchor="middle">图像写入</text>
      <g transform="translate(44,49)">
        {#each pixels as px}
          <rect x={px.x} y={px.y} width="11" height="11" fill={px.fill} />
        {/each}
        <path d={cur.crossPath} stroke="#ffc068" fill="none" />
      </g>
      <g transform="translate(428,49)">
        <rect width="264" height="176" fill="var(--rule)" />
        <clipPath id="raster-opening">
          <path d={cur.filledPath} />
        </clipPath>
        <g clip-path="url(#raster-opening)">
          {#each pixels as px}
            <rect x={px.x} y={px.y} width="11" height="11" fill={px.fill} />
          {/each}
        </g>
        <rect
          width="11"
          height="11"
          stroke="#ffa359"
          stroke-width="2.8"
          fill="none"
          transform={`translate(${cur.x} ${cur.y})`}
        />
      </g>
      <path d={xTrace} stroke="var(--accent)" stroke-width="1.5" fill="none" stroke-linejoin="round" />
      <path d={yTrace} stroke="var(--teal)" stroke-width="1.6" fill="none" stroke-linejoin="round" />
      <text x="175" y="338" fill="currentColor" text-anchor="middle">X 快扫</text>
      <text x="560" y="338" fill="currentColor" text-anchor="middle">Y 慢扫</text>
      <circle r="4.5" fill="var(--accent)" transform={`translate(${cur.dotX} ${cur.dotXy})`} />
      <circle r="4.5" fill="var(--teal)" transform={`translate(${cur.dotYx} ${cur.dotYy})`} />
    </svg>
  </div>
  <div class="dials">
    <button type="button" onclick={togglePlay}>{running ? '暂停' : '播放'}</button>
    <label>
      像素列、行
      <input
        type="range"
        min="0"
        max="383"
        step="1"
        bind:value={pixelIndex}
        oninput={stop}
        aria-label="像素列、行"
      />
      <output>{cur.i + 1} , {cur.j + 1}</output>
    </label>
    <button type="button" onclick={() => {
      stop();
      const lab = chapterBridge.getStation('pivot');
      if (!lab) {
        document.getElementById('pivot')?.scrollIntoView({block:'center'});
        return;
      }
      lab.openExpanded(true);
      lab.chooseMode(2, true);
      lab.patchState({t:tickForPixel(pixelIndex)});
    }}>在三维中看这一点</button>
    <button
      type="button"
      onclick={() => {
        stop();
        pixelIndex = 0;
      }}
    >
      回到起点
    </button>
  </div>
  <small>24 × 16 像素教学样品。当前束斑、偏转驱动与灰度写入逐点同步，省略回扫耗时。</small>
</section>
