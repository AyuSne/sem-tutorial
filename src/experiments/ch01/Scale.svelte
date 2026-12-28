<script lang="ts">
  import { onMount } from 'svelte';
  import { grains } from '../../data/teaching-samples/nano';
  import { save, restore } from '../ch05/shared';
  import { ready } from './lifecycle';
  export let lab: HTMLElement;
  const stops = [1e7, 1e6, 1e5, 16000, 1000, 100, 10];
  let { log } = restore('1-scale', { log: 5.55 });
  function measure(value: number) {
    const divisor = value >= 1e6 ? 1e6 : value >= 1000 ? 1000 : 1;
    return (
      Number((value / divisor).toPrecision(3)) +
      ' ' +
      (divisor === 1 ? 'nm' : divisor === 1000 ? 'µm' : 'mm')
    );
  }
  $: span = Math.pow(10, log);
  $: unit = 800 / span;
  $: bar = [1, 2, 5, 10]
    .map((factor) => factor * 10 ** Math.floor(Math.log10(span / 4)))
    .filter((length) => length <= span / 4)
    .at(-1)!;
  $: hair = 70000 * unit;
  $: save('1-scale', { log });
  onMount(() => ready(lab, (key) => (log = key === 'hair' ? 5 : 6)));
</script>

<div class="line">
  <span>
    {span > 30000
      ? '头发横截面'
      : span > 190
        ? '换用样品 01 · 铜嵌片左缘'
        : span > 24
          ? '换用金颗粒标样'
          : '换用双圆盘标样'}
  </span><output>视场宽 {measure(span)}</output>
</div>
<div class="paper scene">
  {#if span < 1e5}
    <div class="inset" aria-label="当前视野宽度与头发直径对比">
      <svg viewBox="0 0 110 72">
        <circle cx="55" cy="34" r="28" fill="#956b50" />
        <rect
          x={55 - (28 * span) / 70000}
          y={34 - (11 * span) / 70000}
          width={Math.max(1, (56 * span) / 70000)}
          height={Math.max(1, (22 * span) / 70000)}
          fill="none"
          stroke="white"
          stroke-width="1.4"
        />
      </svg>
      头发直径 70 µm
    </div>
  {/if}
  <svg viewBox="0 0 800 306" aria-label="带物理比例尺的连续尺度图">
    <defs>
      <radialGradient id="hair" cx=".36" cy=".28" r=".76">
        <stop stop-color="#946849" /><stop offset=".65" stop-color="#69452f" /><stop
          offset="1"
          stop-color="#34291f"
        />
      </radialGradient>
      <radialGradient id="grain" cx=".32" cy=".24" r=".74">
        <stop stop-color="#f9df96" /><stop offset=".84" stop-color="#bd8240" /><stop
          offset="1"
          stop-color="#926231"
        />
      </radialGradient>
    </defs>
    {#each Array(41) as _, index}<path
        d={'M' + (400 + ((index - 20) * bar * unit) / 4) + ' 0v306'}
        stroke="var(--rule)"
        stroke-width=".65"
      />{/each}
    <g transform="translate(400 150)">
      {#if span > 30000}
        <circle r={hair / 2} fill="url(#hair)" />
        <circle
          r={hair * 0.47}
          fill="none"
          stroke="#bf916c"
          stroke-width={hair * 0.023}
          opacity=".6"
        />
        {#each Array(61) as _, index}<ellipse
            transform={'rotate(' + index * 137.5 + ')'}
            cx={hair * Math.sqrt(index / 61) * 0.43}
            cy="0"
            rx={hair * 0.022}
            ry={hair * 0.008}
            fill="#321e12"
            opacity=".34"
          />{/each}
        {#if hair < 410}<path
            d={'M' + -hair / 2 + ' 0h' + hair + 'm0 -8v16m' + -hair + ' -16v16'}
            stroke="#f4cd91"
            stroke-width="2"
          />
          <path d={'M' + hair / 2 + ' 0h45'} stroke="var(--dim)" /><text
            x={hair / 2 + 55}
            y="7"
            font-size="21"
            fill="currentColor"
          >
            70 µm
          </text>{/if}
      {:else if span > 190}
        <g transform={'scale(' + unit + ') translate(1520 0)'}>
          <rect x="-10000" y="-3400" width="16000" height="12000" fill="#b16c43" />
          <rect x="-2000" y="-3400" width="8000" height="5650" fill="#404748" />
          {#each ['#45494a', '#bec6c6', '#bd754a', '#cc9e56'] as color, index}
            <circle
              cx={(index - 2) * 4000}
              r="1520"
              fill={color}
              stroke="#322e26"
              stroke-width="9"
            />
          {/each}
        </g>
      {:else if span > 24}
        <rect x="-400" y="-153" width="800" height="310" fill="#333b3c" />
        {#each grains as grain}<circle
            cx={(grain.x - 11) * unit}
            cy={grain.y * unit}
            r={grain.r * unit}
            fill="url(#grain)"
          />{/each}
      {:else}
        <rect x="-400" y="-153" width="800" height="310" fill="#333b3c" />
        {#each [-2, 2] as center}<circle cx={center * unit} r={unit} fill="#ebce90" />{/each}
      {/if}
      <path d="M-8 0H8M0 -8V8" opacity={hair < 25 ? 0 : 1} stroke="white" stroke-width="2" />
    </g>
  </svg>
  <div class="ruler" style:width={(bar / span) * 100 + '%'}>{measure(bar)}</div>
</div>
<input
  type="range"
  aria-label="改变视场宽度"
  class="long"
  min="-7"
  max="-1"
  step="any"
  value={-log}
  on:input={(event) => (log = -Number(event.currentTarget.value))}
/>
<div class="line">
  {#each stops as value}<button
      aria-pressed={Math.abs(log - Math.log10(value)) < 0.001}
      on:click={() => (log = Math.log10(value))}
    >
      {measure(value)}
    </button>{/each}
</div>
<div class="notes">
  一根头发的直径约等于当前视野宽度的 <output>{Number((70000 / span).toPrecision(3))}</output> 倍。拖动标尺看得更近。跨尺度时换用独立标样，始终按实际尺寸绘制。
</div>

<style>
  .scene {
    overflow: hidden;
  }
  .inset {
    position: absolute;
    right: 1%;
    top: 3%;
    width: 16%;
    text-align: center;
    font-size: clamp(9px, 1.45cqw, 13px);
    line-height: 1.2;
    color: var(--ink);
    background: var(--bg);
    padding-bottom: 5px;
  }
  .ruler {
    position: absolute;
    left: 4%;
    bottom: 8%;
    border-bottom: 3px solid white;
    color: white;
    white-space: nowrap;
    text-shadow:
      0 1px 2px black,
      0 0 3px #151515;
    font-size: 13px;
    box-shadow: 0 1px 1px #222;
  }
  .scene svg {
    display: block;
  }
</style>
