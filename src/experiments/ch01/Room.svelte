<script lang="ts">
  import { onMount } from 'svelte';
  import { jump, restore, save } from '../ch05/shared';
  import { ready } from './lifecycle';
  export let lab: HTMLElement;
  const values = Array.from({ length: 384 }, (_, index) => {
    if (index < 2) return index ? 20 : 80;
    const dx = (index % 24) - 11.5,
      dy = Math.floor(index / 24) - 7.5;
    const along = dx * 0.84 - dy * 0.54,
      across = dx * 0.54 + dy * 0.84;
    const leaf = Math.abs(along) < 10 && Math.abs(across) < 5.8 * (1 - Math.pow(along / 10, 2));
    const vein =
      Math.abs(across) < 0.55 || Math.abs(((along - Math.abs(across) + 16) % 4) - 2) < 0.45;
    return (leaf && !vein) || (along < -6 && Math.abs(across) < 0.55) ? 80 : 20;
  });
  let { step, columns } = restore('1-room', { step: 1, columns: 24 }),
    timer: number | undefined;
  let compare = false;
  $: save('1-room', { step, columns });
  $: current = step - 1;
  $: left = (current % 24) * 10 + 5;
  $: top = Math.floor(current / 24) * 10 + 5;
  function stop() {
    clearInterval(timer);
    timer = undefined;
  }
  function run() {
    if (timer) {
      stop();
      return;
    }
    if (step === 384) step = 1;
    timer = window.setInterval(() => {
      step = Math.min(384, step + (step < 4 ? 1 : step < 24 ? 2 : 4));
      if (step === 384) stop();
    }, 65);
  }
  function seek(next: number) {
    stop();
    step = next;
  }
  onMount(() =>
    ready(
      lab,
      (key) => {
        columns = 24;
        seek(key === 'pair' ? 2 : key === 'line' ? 24 : 1);
      },
      stop,
    ),
  );
</script>

<div class="pair">
  <div>
    <div class="cap">
      {compare ? '样品 · 类比示意' : '墙面'}
      <output>{compare ? '探测器' : '强度计'} {values[current]}</output>
    </div>
    <svg viewBox="0 0 240 176" class="paper" aria-label="手电筒只照亮墙上一点">
      <defs>
        <radialGradient id="light">
          <stop stop-color="#fff2c9" /><stop offset="1" stop-color="#d6ad65" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="176" fill="#1e2529" />
      <path d={'M5 ' + (top + 8) + 'H235'} stroke="#b0b7b1" stroke-dasharray="1 4" opacity=".55" />
      <g transform={'translate(' + left + ' ' + (top + 8) + ')'}>
        {#if compare}
          <path d={'M' + (120 - left) + ' ' + (-top - 8) + 'L0 0'} stroke="#eab769" />
          <path
            d={'M0 0Q0 -40 ' + (22 - left) + ' ' + (24 - top)}
            fill="none"
            stroke="#6ac4bb"
            stroke-dasharray="3 2"
          />
          <rect x={12 - left} y={20 - top} width="20" height="8" rx="2" fill="#acd6d3" />
          <circle r="3" fill="#ef9957" />
        {:else}
          <circle r="21" fill="url(#light)" opacity={values[current] / 100} />
          <circle
            r="4.5"
            fill={values[current] === 80 ? '#fff0b2' : '#776e57'}
            stroke="white"
            stroke-width=".65"
          />
          <g
            transform={'rotate(' +
              (left > 120 ? -45 : 45) * (top > 80 ? 1 : -1) +
              ') scale(1 ' +
              (top > 80 ? 1 : -1) +
              ')'}
          >
            <path d="M0 -4 L-4 -34H4Z" fill="#ffedbe" opacity=".42" />
            <path d="M-5 -34H5L3 -41V-54H-3V-41Z" fill="#afbab7" stroke="#303839" />
            <path d="M-5 -36H5M-3 -44H3" stroke="#f9e5bb" />
          </g>{/if}
      </g>
    </svg>
  </div>
  <div>
    <div class="cap">{compare ? '灰度图' : '格子纸'} <span>第 {step} 点</span></div>
    <svg viewBox="0 0 240 176" class="paper" aria-label="按强度填写的格子纸">
      {#each values as value, index}
        <rect
          x={12 + ((index % columns) * 216) / columns}
          y={8 + (Math.floor(index / columns) * 160) / Math.ceil(384 / columns)}
          width={216 / columns - 0.5}
          height={160 / Math.ceil(384 / columns) - 0.5}
          fill={index >= step ? 'var(--rule)' : value === 80 ? '#ccc' : '#333'}
          opacity={index < step ? 1 : 0.52}
          stroke={index === current ? 'var(--accent)' : 'none'}
        />
      {/each}
    </svg>
  </div>
</div>
<div class="line">
  <span>最近的读数</span><output>{values.slice(Math.max(0, step - 9), step).join('　')}</output>
</div>
<div class="lab-actions">
  <button class="lead" on:click={run}>{timer ? '暂停' : step === 384 ? '回放' : '自动扫完'}</button>
  <button on:click={() => seek((step % 384) + 1)}>测下一点</button>
  <button on:click={() => seek(384)}>看全图</button>
  <label>每行 <input type="range" min="18" max="30" bind:value={columns} />{columns} 格</label>
  <button
    on:click={() => {
      seek(1);
      columns = 24;
      compare = false;
    }}
  >
    恢复原例
  </button>
</div>
<div class="notes">
  {columns !== 24
    ? '读数没有变，但换行的位置错了。把纸调回每行 24 格。'
    : step === 384
      ? '试着改变纸上的行宽。手里的数字完全相同，还能认出这片叶子吗？'
      : '从左上角开始，80 涂亮，20 涂暗。扫到下一行时，光点回到左边。'}
</div>
<button
  class="l5-transfer"
  aria-pressed={compare}
  on:click={() => {
    stop();
    compare = !compare;
  }}
>
  {compare ? '换回手电筒' : '把手电筒换成电子束'}
</button>
{#if compare}
  <div class="notes">
    落点和格子原地不动，数字仍沿用暗室例值。真实电子会在样品中散射，附近逸出的电子也能贡献给这一格。
  </div>
  <button
    class="l5-transfer"
    on:click={(event) => {
      stop();
      jump(event.currentTarget, 'birth', 'beam');
    }}
  >
    换用样品 01，开始测量 ↓
  </button>
{/if}
