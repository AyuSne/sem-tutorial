<script lang="ts">
  import { onMount } from 'svelte';
  import { defaultProbe, width, height } from '../../data/teaching-samples/atlas01';
  import { recordFrame, size } from '../../physics/imaging/pixel';
  import { chapter, transfer } from '../../stores/experiment-transfer';
  import { save, restore } from '../ch05/shared';
  import { ready } from './lifecycle';
  import Surface from './Surface.svelte';
  import Column from './Column.svelte';
  export let lab: HTMLElement;
  let { probe, dwell, seed, full, cross, fly } = restore('1-birth', {
    probe: 51250,
    dwell: 1,
    seed: 501,
    full: false,
    cross: false,
    fly: false,
  });
  let animation = 0,
    last = 0,
    carry = 0,
    canvas: HTMLCanvasElement,
    returning = false;
  $: frame = recordFrame(seed, dwell, fly ? 12 : 0);
  $: selected = frame.at(probe);
  $: location = selected.surface;
  $: written = full ? size : frame.read(selected.end).written;
  $: image = createImage(frame.gray);
  $: if (canvas) paint(canvas, image, written);
  $: if (animation === 0) save('1-birth', { probe, seed, dwell, full, cross, fly });
  $: samples = Array.from({ length: Math.min(41, selected.column + 1) }, (_, offset) =>
    frame.at(probe - Math.min(40, selected.column) + offset),
  );
  $: ceiling = frame.counts.reduce((limit, value) => Math.max(limit, value), 10);
  function createImage(gray: Uint8ClampedArray) {
    const result = new ImageData(width, height);
    gray.forEach((value, index) => {
      const start = index * 4;
      result.data.fill(value, start, start + 3);
      result.data[start + 3] = 255;
    });
    return result;
  }
  function paint(node: HTMLCanvasElement, source: ImageData, limit: number) {
    const context = node.getContext('2d')!;
    const rows = Math.floor(limit / width);
    context.fillStyle = '#202729';
    context.fillRect(0, 0, width, height);
    if (rows) context.putImageData(source, 0, 0, 0, 0, width, rows);
    if (limit % width) context.putImageData(source, 0, 0, 0, rows, limit % width, 1);
  }
  function pause() {
    cancelAnimationFrame(animation);
    animation = 0;
    returning = false;
  }
  function seek(index: number, showAll = false) {
    pause();
    full = showAll;
    probe = Math.min(size - 1, Math.max(0, index));
  }
  function advance(now: number) {
    const delta = Math.min(65, now - last);
    last = now;
    carry += delta;
    if (returning) {
      if (carry >= 330) {
        probe++;
        returning = false;
        carry = 0;
      }
    } else {
      const period = probe < 4 ? 420 : probe < width ? 12 : probe < width * 4 ? 1 : 0.09;
      const amount = Math.floor(carry / period);
      if (amount) {
        const end = width * (Math.floor(probe / width) + 1) - 1;
        const target = fly ? Math.min(end, probe + amount) : Math.min(size - 1, probe + amount);
        carry -= amount * period;
        probe = target;
        if (probe === size - 1) {
          pause();
          return;
        }
        if (fly && target === end) {
          returning = true;
          carry = 0;
        }
      }
    }
    animation = requestAnimationFrame(advance);
  }
  function play(reset = false) {
    if (animation && !reset) {
      pause();
      return;
    }
    seek(reset || probe === size - 1 ? 0 : probe);
    last = performance.now();
    carry = 0;
    animation = requestAnimationFrame(advance);
  }
  function select(event: MouseEvent) {
    if (!event.detail) return;
    const bounds = canvas.getBoundingClientRect();
    const index =
      Math.floor(((event.clientY - bounds.top) / bounds.height) * height) * width +
      Math.floor(((event.clientX - bounds.left) / bounds.width) * width);
    seek(index, true);
  }
  function step() {
    if (returning) {
      seek(probe + 1);
      return;
    }
    if (fly && selected.column === width - 1) {
      pause();
      full = false;
      returning = true;
    } else seek(probe + 1);
  }
  function arrows(event: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: width,
      ArrowUp: -width,
    };
    if (event.key in moves) {
      event.preventDefault();
      seek(probe + moves[event.key], true);
    }
  }
  function preset(action: string) {
    if (action === 'pixel') {
      seed = 501;
      dwell = 1;
    }
    cross = action === 'cross';
    fly = false;
    seek(action === 'beam' ? 0 : cross ? 51250 : defaultProbe, action !== 'beam');
  }
  function send() {
    save('1-birth', { probe, seed, dwell, full, cross, fly });
    transfer('counting', { probe, seed, dwell, frames: 1, gain: 1, offset: 0 });
  }
  onMount(() => ready(lab, preset, pause));
</script>

<div class="pair">
  <div>
    <div class="cap"><span>束落在 {location.id}</span><span>{location.material}</span></div>
    <Surface {probe} beam {cross} fly={returning} second={cross ? (probe + 60) % size : -1} />
  </div>
  <div>
    <div class="cap">
      <span>
        {full ? '反查像素' : returning ? '回扫 · 暂停写入' : written === size ? '全图' : '逐点写入'}
      </span><span>第 {selected.row + 1} 行，第 {selected.column + 1} 列</span>
    </div>
    <button
      class="pick"
      aria-label="点击反查任意像素，方向键微调"
      on:click={select}
      on:keydown={arrows}
    >
      <canvas {width} {height} bind:this={canvas}></canvas>
      <span
        class="target"
        style:left={((selected.column + 0.5) / width) * 100 + '%'}
        style:top={((selected.row + 0.5) / height) * 100 + '%'}
      ></span>
      <span class="bar" style="width:12.5%">2 µm</span>
    </button>
  </div>
</div>
<div class="line">
  <span>{location.x.toFixed(3)}，{location.y.toFixed(3)} µm</span>
  {#if returning}<output>行回扫 {selected.end}–{selected.end + 12} µs · 不采集</output>
  {:else}<span>{selected.start}–{selected.end} µs</span>
    <output>
      收到 {selected.count} e⁻　→　灰度 {selected.gray}
      <i style:background={'rgb(' + selected.gray + ' ' + selected.gray + ' ' + selected.gray + ')'}
      ></i>
    </output>{/if}
</div>
<div class="tape" aria-label="本行最近 41 个采集窗口，每根柱子表示一次计数">
  {#each samples as sample}
    <button
      tabindex="-1"
      class:active={sample.index === probe}
      style:height={Math.max(3, (sample.count / ceiling) * 100) + '%'}
      aria-label={'第' + (sample.column + 1) + '列，' + sample.count + ' 个电子'}
      on:click={() => seek(sample.index, full)}
    ></button>
  {/each}
</div>
<div class="cap"><span>本行计数 · 纵轴 0–{ceiling} e⁻</span><span>采集时间 →</span></div>
<input
  class="long"
  type="range"
  min="0"
  max={size - 1}
  value={probe}
  aria-label="回看扫描位置"
  on:input={(event) => seek(+event.currentTarget.value)}
/>
<div class="lab-actions">
  <button class="lead" on:click={() => play()}>
    {animation ? '暂停' : probe === size - 1 ? '再扫一遍' : '继续扫描'}
  </button>
  <button on:click={() => seek(probe - 1)} disabled={probe === 0}>上一点</button>
  <button on:click={step} disabled={probe === size - 1}>下一点</button>
  <button on:click={() => seek((selected.row + 1) * width)} disabled={selected.row === height - 1}>
    下一行
  </button>
  <button on:click={() => play(true)}>从头回放</button>
  <button on:click={() => seek(probe, true)}>看全图</button>
  <button
    on:click={() => {
      pause();
      seed++;
    }}
  >
    重新采集
  </button>
</div>
<div class="notes">
  点图中任意一格，回看当时的落点和读数。每格累计 {dwell} µs 的信号，映射成一个灰度值。{full
    ? '当前显示全图，继续扫描可从所选位置回放。'
    : '深色底表示尚未写入的部分。'}
</div>
<div class="lab-actions">
  <button
    aria-pressed={cross}
    on:click={() => {
      pause();
      cross = !cross;
    }}
  >
    对照交叉轨迹
  </button>
  <button
    aria-pressed={fly}
    on:click={() => {
      fly = !fly;
      seek(318);
      if (fly && !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
      else if (fly) {
        seek(319);
        returning = true;
      }
    }}
  >
    看行回扫
  </button>
  <button
    aria-pressed={dwell === 4}
    on:click={() => {
      pause();
      dwell = dwell === 1 ? 4 : 1;
    }}
  >
    驻留 {dwell === 1 ? '×4' : '恢复 1 µs'}
  </button>
  <button
    on:click={() => {
      seed = 501;
      dwell = 1;
      preset('pixel');
    }}
  >
    定位 P03
  </button>
</div>
{#if cross}
  {@const other = frame.at((probe + 60) % size)}
  <div class="notes">
    两次轨迹叠画。A 在 {selected.start} µs 开始，灰度 {selected.gray}。B 在 {other.start} µs 开始，灰度
    {other.gray}。即使到达同一探测器，也按各自的时段填格。
  </div>
{/if}
{#if fly}<small>
    每行末尾留出 12 µs 回扫。播放时放慢此段，跨章复算按相同驻留和种子，恢复零回扫。
  </small>{/if}
<a
  class="l5-transfer"
  href={chapter(5, 'counting')}
  data-cross-chapter-link
  data-origin-anchor="ch01-birth-lab"
  on:click={() => {
    pause();
    send();
  }}
>
  带这个像素去第五篇查信号与计数 ↗
</a>
<Column />

<style>
  .line i {
    display: inline-block;
    vertical-align: middle;
    width: 18px;
    height: 18px;
    border: 1px solid var(--rule);
  }
  .tape {
    height: 42px;
    display: flex;
    justify-content: flex-end;
    align-items: end;
    gap: 1px;
    border-bottom: 1px solid var(--rule);
  }
  .tape button {
    background: var(--teal);
    opacity: 0.6;
    width: calc(100% / 41 - 1px);
    min-height: 1px;
    padding: 0;
  }
  .tape button:hover,
  .tape button.active {
    opacity: 1;
    background: var(--accent);
  }
</style>
