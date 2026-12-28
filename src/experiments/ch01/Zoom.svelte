<script lang="ts">
  import { onMount } from 'svelte';
  import { field, responseAt } from '../../physics/detector-response';
  import { sampleAt } from '../../data/teaching-samples/atlas01';
  import { doublet } from '../../data/teaching-samples/nano';
  import { gaussian, fwhm } from '../../physics/imaging/optics';
  import { basic, exposure } from '../../physics/imaging/schedule';
  import { restore, save } from '../ch05/shared';
  import { chapter } from '../../stores/experiment-transfer';
  import { ready } from './lifecycle';
  export let lab: HTMLElement;
  let { mode, hfw, beam, spread, ref } = restore('1-zoom', {
    mode: 'field',
    hfw: 8,
    beam: 5,
    spread: false,
    ref: 10,
  });
  let base: HTMLCanvasElement, result: HTMLCanvasElement;
  const source = field(false).se;
  function resize(event: PointerEvent) {
    const target = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') target.setPointerCapture(event.pointerId);
    if (!target.hasPointerCapture(event.pointerId)) return;
    const bounds = base.getBoundingClientRect();
    hfw = Math.max(
      2,
      Math.min(16, Math.round(((event.clientX - bounds.left) / bounds.width - 0.5) * 64) / 2),
    );
  }
  const modes = ['original', 'display', 'field', 'dense', 'spot', 'example'];
  const titles = ['原图', '仅放大显示', '缩小扫描框', '增加采样点', '看两颗粒', '原文倍率'];
  $: nano = mode === 'spot';
  $: example = mode === 'example';
  $: nx = mode === 'dense' ? 640 : 320;
  $: span = mode === 'field' ? hfw : 16;
  $: clock = exposure({ ...basic, nx, ny: nx * 0.75, total: 1, mode: 'slow' }, span * 1000, 50);
  $: scale = mode === 'display' ? 2 : 1;
  $: ratio = example ? ref / 1000 : span / 16 / scale;
  $: save('1-zoom', { mode, hfw, beam, spread, ref });
  function paint(node: HTMLCanvasElement, values: Float32Array | Float64Array, columns: number) {
    node.width = columns;
    node.height = values.length / columns;
    const context = node.getContext('2d')!,
      pixels = context.createImageData(columns, node.height);
    values.forEach((value, index) => {
      pixels.data.fill(255 * value, 4 * index, 4 * index + 3);
      pixels.data[index * 4 + 3] = 255;
    });
    context.putImageData(pixels, 0, 0);
  }
  const disks = Float64Array.from({ length: 128 ** 2 }, (_, index) =>
    doublet(((index % 128) - 63.5) / 3, (Math.floor(index / 128) - 63.5) / 3, 8),
  );
  function draw(
    left: HTMLCanvasElement,
    right: HTMLCanvasElement,
    selected: string,
    columns: number,
    windowWidth: number,
    spot: number,
    extra: boolean,
  ) {
    if (selected === 'spot') {
      paint(left, disks, 128);
      paint(right, gaussian(disks, (Math.hypot(spot, extra ? 14 : 0) * 3) / fwhm), 128);
      return;
    }
    paint(left, source, 320);
    if (selected === 'display' || selected === 'original') {
      paint(right, source, 320);
      return;
    }
    const delta = windowWidth / columns;
    const values = Float32Array.from({ length: columns * columns * 0.75 }, (_, index) => {
      const x = 8 + ((index % columns) + 0.5 - columns / 2) * delta;
      const y = 6 + (Math.floor(index / columns) + 0.5 - columns * 0.375) * delta;
      return responseAt(sampleAt(x, y), false).se;
    });
    paint(right, values, columns);
  }
  $: if (base && result && !example) draw(base, result, mode, nx, span, beam, spread);
  function preset(key: string) {
    mode = ['wide', 'spread'].includes(key) ? 'spot' : key;
    beam = key === 'wide' || key === 'spot' ? 30 : 5;
    spread = key === 'spread';
    hfw = 8;
  }
  onMount(() => ready(lab, preset));
</script>

<div class="lab-actions">
  {#each modes as name, index}<button aria-pressed={mode === name} on:click={() => (mode = name)}>
      {titles[index]}
    </button>{/each}
</div>
{#if example}
  <div class="pair">
    <div class="paper">
      <svg viewBox="0 0 320 240" aria-label="一毫米宽的参考区域">
        <rect
          x={160 - ratio * 160}
          y={120 - ratio * 120}
          width={320 * ratio}
          height={240 * ratio}
          fill="var(--teal)"
          opacity=".6"
        /><path d="M1 1H319V239H1Z" stroke="var(--teal)" fill="none" />
      </svg>
    </div>
    <div class="paper">
      <svg viewBox="0 0 320 240" aria-label="显示宽度固定一百毫米">
        <rect width="320" height="240" fill="var(--teal)" opacity=".17" /><text
          x="160"
          y="120"
          text-anchor="middle"
          font-size="32"
          fill="currentColor"
        >
          {Math.round(100000 / ref).toLocaleString()}×
        </text><text x="160" y="157" text-anchor="middle" fill="currentColor">
          参考显示宽 100 mm
        </text>
      </svg>
    </div>
  </div>
  <div class="lab-actions">
    <label>
      扫描宽度 <input
        type="range"
        min="1"
        max="3"
        step=".01"
        value={Math.log10(ref)}
        on:input={(event) => (ref = Math.round(10 ** Number(event.currentTarget.value)))}
      />{ref} µm
    </label>
    <button on:click={() => (ref = 1000)}>1 mm</button><button on:click={() => (ref = 10)}>
      10 µm
    </button>
  </div>
  图宽固定。扫描范围越小，参考倍率越高。此处的 100 mm 是约定值。
{:else}
  <div class="pair">
    <div>
      <div class="cap">{nano ? '两颗直径 2 nm 的圆盘' : '样品 01 · 16 µm'}</div>
      <div class="window">
        <canvas bind:this={base}></canvas>
        {#if !nano}<div
            class="box"
            style:width={100 * ratio + '%'}
            style:height={100 * ratio + '%'}
            class:display={mode === 'display'}
          ></div>{/if}
        {#if mode === 'field'}
          <button
            class="handle"
            aria-label="拖动右边界改变扫描范围，按左右键微调"
            style:left={50 + ratio * 50 + '%'}
            on:pointerdown={resize}
            on:pointermove={resize}
            on:keydown={(event) => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                hfw = Math.min(16, Math.max(2, hfw + (event.key === 'ArrowRight' ? 0.5 : -0.5)));
              }
            }}
          >
            ↔
          </button>
        {/if}
        <span class="bar" style:width={(nano ? 23.4375 : 12.5) + '%'}>
          {nano ? '10 nm' : '2 µm'}
        </span>
      </div>
    </div>
    <div>
      <div class="cap">
        {nano ? '响应后的图像' : nx + ' × ' + nx * 0.75 + ' 点 · 显示 ' + scale + '×'}
      </div>
      <div class="window">
        <canvas bind:this={result} style:transform={'scale(' + scale + ')'}></canvas>
        <span class="bar" style:width={(nano ? 23.4375 : (100 * scale) / span) + '%'}>
          {nano ? '10 nm' : '1 µm'}
        </span>
      </div>
    </div>
  </div>
  {#if nano}
    <div class="lab-actions">
      <label>
        束斑半高全宽 <input type="range" min="1" max="30" step="1" bind:value={beam} />{beam} nm
      </label>
      <button aria-pressed={spread} on:click={() => (spread = !spread)}>加入信号扩散</button>
    </div>
    中心相距 10 nm，净间隙 8 nm。{spread
      ? '额外扩散半高全宽 14 nm。'
      : ''}试着把束斑调细，看看中间有没有暗缝。
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch01-zoom-lab"
      href={chapter(6, 'resolution')}
    >
      换用第六篇 2 nm 净间隙标样 ↗
    </a>
  {:else}
    {#if mode === 'field'}<div class="lab-actions">
        <label>
          扫描框宽 <input type="range" min="2" max="16" step=".5" bind:value={hfw} />{hfw} µm
        </label>
      </div>{/if}
    <div class="line">
      <span>HFW {span} µm</span><output>间距 {Number(clock.pitch.toFixed(3))} nm</output><span>
        采集 {Number((clock.elapsed / 1000).toFixed(2))} ms
      </span>
    </div>
    <div class="notes">
      {mode === 'display'
        ? '虚线圈出屏幕裁剪区。扫描范围没动，放大的仍是原来那些格子。'
        : mode === 'dense'
          ? '宽高各采两倍的点，间距减半，时间变成四倍。物理束斑没有改变。'
          : mode === 'field'
            ? '实线圈出重新扫描的区域。调到 8 µm，再切到「仅放大显示」，比较同一条边。'
            : '这里每格测一次，间距为扫描宽度除以每行的点数。'}
    </div>
  {/if}{/if}

<style>
  .window .handle {
    position: absolute;
    top: 50%;
    transform: translate(-70%, -50%);
    touch-action: pan-y;
    cursor: ew-resize;
    width: 26px;
    height: 26px;
    min-height: 26px;
    border-radius: 50%;
    font: 17px/1 var(--sans);
    color: #352611;
    background: #ffd391;
  }
  .window {
    position: relative;
    overflow: hidden;
  }
  .window canvas {
    width: 100%;
    image-rendering: pixelated;
  }
  .box {
    position: absolute;
    inset: 0;
    margin: auto;
    border: 2px solid #ffcb80;
    box-sizing: border-box;
  }
  .box.display {
    border-style: dashed;
  }
</style>
