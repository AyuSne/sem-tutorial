<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import {
    fluxSpectrum,
    barrier,
    occupancy,
    richardson,
    coldCurrent,
    boltzmann,
  } from '../../physics/emission';
  import EmissionGuide from './EmissionGuide.svelte';
  import {preset} from './barrier-model';
  let guide=restore('2-guide',preset('work'));
  let state={...guide};
  let advanced=false;
  let revision=0;
  function choose(action:string){
    guide=preset(action);
    advanced=false;
    spectrumOpen=false;
    revision++;
  }
  onMount(()=>connect(choose));
  $: save('2-guide',guide);
  $: if(!advanced)state={...guide};
  let spectrumOpen = false;
  $: spectrum = spectrumOpen
    ? fluxSpectrum(state.temperature, state.phi, state.field, state.mirror)
    : null;
  $: wall = barrier(state.phi, state.field, state.mirror);
  $: span = state.field >= 1 ? 6 : state.field > 0 ? Math.ceil((state.phi / state.field) * 1.1) : 6;
  $: entry = state.field ? (wall.left / span) * 320 : 0;
  $: exit = state.field ? (wall.right / span) * 320 : 320;
  $: density = coldCurrent(state.phi, state.field, state.mirror);
  const energyY = (energy: number) => 218 - energy * 34;
  function line(sample: (fraction: number) => number, start = 0, end = 320) {
    return Array.from({ length: 321 }, (_, index) => [
      40 + start + ((end - start) * index) / 320,
      sample(index / 320),
    ])
      .map((point) => point.join(','))
      .join(' ');
  }
</script>

 {#key revision}<EmissionGuide bind:v={guide}/>{/key}
<details class="more" bind:open={advanced}>
 <summary>展开物理原理 · 费米分布、势垒与发射谱</summary>
 {#if advanced}
 <small>以下参数从上方实验带入，可独立调节。收起后恢复上方条件。占据率描述单个能态，不等于发射概率。</small>
<div class="twins">
  <svg class="diagram" viewBox="0 0 390 302">
    <text x="38" y="25">金属内 · 能级占据概率</text>
    {#each [0, 2, 4] as energy}<path class="guide" d={'M40 ' + energyY(energy) + 'h320'} /><text
        x="14"
        y={energyY(energy) + 4}
      >
        {energy}
      </text>{/each}
    <path class="guide" d="M40 36V252H360" />
    <polyline
      class="electric"
      points={Array.from({ length: 301 }, (_, index) =>
        [40 + 320 * occupancy(index / 50 - 1, state.temperature), energyY(index / 50 - 1)].join(
          ',',
        ),
      ).join(' ')}
    />
    <path class="beam" stroke-dasharray="4 4" d={'M40 ' + energyY(state.phi) + 'h320'} />
    <text x="351" text-anchor="end" y={energyY(state.phi) - 7}>Φ = {state.phi.toFixed(1)} eV</text>
    <text x="190" y="209">费米能级</text>
    <text x="40" y="277">0</text><text x="200" y="277">½</text><text x="350" y="277">1</text>
    <text x="62" y="56">f(Φ) = {occupancy(state.phi, state.temperature).toExponential(2)}</text>
  </svg>
  <svg class="diagram" viewBox="0 0 390 302">
    <defs>
      <clipPath id="vacuum-limit"><rect x="40" y="36" width="320" height="216" /></clipPath>
    </defs>
    <text x="40" y="25">真空侧 · 势能 U / eV</text>
    {#each [0, 2, 4] as energy}<path class="guide" d={'M40 ' + energyY(energy) + 'h320'} /><text
        x="14"
        y={energyY(energy) + 4}
      >
        {energy}
      </text>{/each}
    <path class="guide" d="M40 36V252H360" />
    <g clip-path="url(#vacuum-limit)">
      <polygon
        fill="var(--accent)"
        opacity=".1"
        points={'40,218 ' +
          line((fraction) =>
            energyY(Math.max(0, wall.potential(Math.max(0.0001, span * fraction)))),
          ) +
          ' 360,218'}
      />
      <polyline
        class="beam"
        points={line((fraction) => energyY(wall.potential(Math.max(0.0001, span * fraction))))}
      />
      {#if state.field > 0}
        <polyline
          class="electric"
          points={line((fraction) => 218 - 48 * Math.exp(-wall.action(fraction) / 2), entry, exit)}
        />
        <path class="guide" stroke-dasharray="3 3" d={'M' + (40 + exit) + ' 218v34'} />
      {/if}
    </g>
    <text x="40" y="277">0</text><text x="360" y="277" text-anchor="end">{span} nm</text>
    <text x="355" y="53" text-anchor="end">
      {state.field ? '禁阻宽度 ' + wall.width.toFixed(2) + ' nm' : '零场 · 无限延伸'}
    </text>
  </svg>
</div>
<div class="row">
  <label>
    温度 <input
      type="range"
      min="300"
      max="3100"
      step="50"
      bind:value={state.temperature}
    />{state.temperature} K
  </label>
  <label>
    功函数 <input
      type="range"
      min="2.7"
      max="5"
      step=".1"
      bind:value={state.phi}
    />{state.phi.toFixed(1)} eV
  </label>
  <label>
    局部场 <input
      type="range"
      min="0"
      max="4"
      step=".1"
      bind:value={state.field}
    />{state.field.toFixed(1)} V/nm
  </label>
  <button aria-pressed={state.mirror} on:click={() => (state.mirror = !state.mirror)}>
    镜像电荷修正
  </button>
</div>
<output>
  kT = {(state.temperature * boltzmann).toFixed(3)} eV　势垒降低 {wall.lowering.toFixed(3)} eV　
  {#if !state.field}热发射通量为同材料 2800 K 的 {+(
      richardson(state.temperature, state.phi) / richardson(2800, state.phi)
    ).toPrecision(3)} 倍
  {:else if wall.action() > 3}透射指数因子 {wall.transmission.toExponential(2)}
  {:else}临近势垒顶，WKB 超出教学域{/if}
</output>
<small>
  橙色为势能，青色为占据率与禁阻区归一波幅包络。右图横轴按场强换尺。波幅不表示飞行时间。
  {#if state.field >= 2 && state.temperature === 300 && density && wall.action() > 5}
    室温冷场极限估计 · {state.mirror ? 'Murphy–Good 近似' : '三角势垒 FN'} 局部 J ≈ {density.toExponential(
      2,
    )} A/m²。
  {:else if state.field}热场过渡区只比较势垒和透射趋势。{/if}
</small>
<button aria-pressed={spectrumOpen} on:click={() => (spectrumOpen = !spectrumOpen)}>
  分开发射谱中的越垒与隧穿贡献
</button>
{#if spectrum}
  <div class="split">
    <svg class="diagram" viewBox="0 0 450 200">
      <text x="24" y="25">归一法向能谱 · 单位峰高</text>
      <path class="guide" d="M30 38V160H420" />
      {#each [0, 1] as part}
        <polyline
          class={part ? 'beam' : 'electric'}
          points={spectrum.samples
            .slice(240 * part, 240 * (part + 1))
            .map((sample) =>
              [
                30 + (390 * (sample.energy + 3)) / (state.phi + 5),
                160 - (112 * sample.weight) / (spectrum?.peak || 1),
              ].join(','),
            )
            .join(' ')}
        />
      {/each}
      <path
        class="guide"
        stroke-dasharray="4 4"
        d={'M' + (30 + (390 * (wall.peak + 3)) / (state.phi + 5)) + ' 38V160'}
      />
      <text x="30" y="185">−3</text><text x={30 + (390 * 3) / (state.phi + 5)} y="185">0</text><text
        x="420"
        text-anchor="end"
        y="185"
      >
        {(state.phi + 2).toFixed(1)} eV
      </text>
    </svg>
    <div class="stack">
      <output>
        青色 · 垒下{spectrum.under > 0.5 ? '占主导' : '贡献较少'}<br />橙色 · 垒上{spectrum.under <=
        0.5
          ? '占主导'
          : '贡献较少'}
      </output>
      <small>
        法向供应 kT ln(1+exp(−E/kT)) 乘透射率。垒下用 WKB 指数，垒上取
        1，虚线标出峰顶能量。过渡区只看趋势，每次按峰高归一。
      </small>
    </div>
  </div>
{/if}

{/if}
</details>
<style>
 :global(.lab2) details.more{margin-top:14px;border-top:1px solid var(--rule);padding:8px 0}
 .more summary{color:var(--teal)}
</style>
