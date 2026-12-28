<script lang="ts">
  import { onMount } from 'svelte';
  import { point } from '../../data/teaching-samples/atlas01';
  import { field, intensity } from '../../physics/detector-response';
  import { chapter, transfer } from '../../stores/experiment-transfer';
  import { save, restore } from '../ch05/shared';
  import { ready } from './lifecycle';
  import Surface from './Surface.svelte';
  export let lab: HTMLElement;
  const signals = field(false);
  let { material, side, tilt } = restore('1-relief', { material: false, side: 1, tilt: 4 });
  let canvas: HTMLCanvasElement;
  $: first = material ? 68 * 320 + 40 : 51250;
  $: second = material ? 68 * 320 + 280 : 51269;
  $: channel = material ? 3 : side;
  $: if (canvas) paint(canvas, channel);
  $: save('1-relief', { material, side, tilt });
  function paint(node: HTMLCanvasElement, mode: number) {
    const context = node.getContext('2d')!,
      pixels = context.createImageData(320, 240);
    for (let index = 0; index < 320 * 240; index++) {
      pixels.data.fill(255 * intensity(signals, index, mode), 4 * index, 4 * index + 3);
      pixels.data[index * 4 + 3] = 255;
    }
    context.putImageData(pixels, 0, 0);
  }
  onMount(() =>
    ready(lab, (key) => {
      material = key === 'material';
      side = 1;
    }),
  );
</script>

<div class="pair">
  <div>
    <div class="cap">样品形貌 <span>高度 {point(first).h.toFixed(4)} µm</span></div>
    <Surface probe={first} {second} {tilt} mirror={channel === 2} combined={material} />
  </div>
  <div>
    <div class="cap">
      背散射电子 <span>{material ? '左右求和' : side === 1 ? '左侧接收' : '右侧接收'}</span>
    </div>
    <div class="pick">
      <canvas width="320" height="240" bind:this={canvas}></canvas>
      {#each [first, second] as index, order}
        <span
          class="target"
          style:left={((index % 320) + 0.5) / 3.2 + '%'}
          style:top={(Math.floor(index / 320) + 0.5) / 2.4 + '%'}
        >
          <b>{order ? 'B' : 'A'}</b>
        </span>
      {/each}
      <span class="bar" style="width:12.5%">2 µm</span>
    </div>
  </div>
</div>
<div class="line">
  {#each [first, second] as index, order}<output>
      {order ? 'B' : 'A'}　{point(index).material}　相对亮度 {(
        100 * intensity(signals, index, channel)
      ).toFixed(1)}%
    </output>{/each}
</div>
<div class="lab-actions">
  <button
    aria-pressed={!material && side === 1}
    on:click={() => {
      material = false;
      side = 1;
    }}
  >
    从左侧收集
  </button>
  <button
    aria-pressed={!material && side === 2}
    on:click={() => {
      material = false;
      side = 2;
    }}
  >
    从右侧收集
  </button>
  <button aria-pressed={material} on:click={() => (material = true)}>比较平面材料</button>
  <label>转动视角 <input type="range" min="-4" max="4" bind:value={tilt} /></label>
</div>
<div class="notes">
  {material
    ? '两块嵌片表面齐平。金的背散射响应比碳强，合计左右信号后仍然更亮。'
    : 'A 和 B 都在同一条铜脊上，离底面一样高。换一侧收集，哪一边变亮了？'} 斜视图的颜色用于区分材料。
</div>
<a
  class="l5-transfer"
  href={chapter(6, 'sampling')}
  data-cross-chapter-link
  data-origin-anchor="ch01-relief-lab"
  on:click={() =>
    transfer('sampling', {
      probe: first,
      channel,
      ideal: false,
      swap: false,
      atlas: true,
      hfw: 16000,
      nx: 320,
    })}
>
  保留 A 点去第六篇采样 ↗
</a>

<style>
  .target b {
    position: absolute;
    bottom: 10px;
    color: white;
    text-shadow: 0 1px 3px black;
    font: 14px var(--sans);
  }
</style>
