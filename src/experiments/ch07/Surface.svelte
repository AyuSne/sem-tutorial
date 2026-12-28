<script lang="ts">
  import { onMount } from 'svelte';
  import { expose, freshSurface, overview } from '../../physics/environment/surface';
  import { listen, save, restore } from '../ch05/shared';
  import Plate from './Plate.svelte';
  export let lab: HTMLElement;
  const initial = { rounds: 6, flux: 1, spread: 0.2, mode: 'film', wait: false };
  let state = restore('7-surface', initial);
  function preset(action: string) {
    state = {
      ...initial,
      mode: action === 'damage' ? 'damage' : 'film',
      rounds: action === 'beside' ? 12 : 6,
      spread: action === 'diffusion' ? 0.24 : 0.2,
    };
  }
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, preset);
  });
  function simulate(center: number, values: typeof initial) {
    const surface = freshSurface();
    const settings = {
      center,
      intensity: values.flux,
      supply: values.mode === 'film' ? 1 : 0,
      sensitive: values.mode === 'damage',
      spread: values.spread,
    };
    for (let round = 0; round < values.rounds; round++) expose(surface, settings);
    if (values.wait)
      for (let interval = 0; interval < 5; interval++) expose(surface, { ...settings, intensity: 0 });
    const profile = values.mode === 'film' ? surface.film : surface.damage;
    return {
      image: overview(surface),
      target: profile[32 * 64 + 18],
      heat: surface.heat[32 * 64 + 18],
      section: profile.slice(32 * 64, 33 * 64),
    };
  }
  $: save('7-surface', state);
  $: left = simulate(18, state);
  $: right = simulate(46, state);
  $: maximum = Math.max(0.01, ...left.section, ...right.section);
</script>

<div class="controls">
  <button aria-pressed={state.mode === 'film'} on:click={() => preset('film')}>易污染表面</button>
  <button aria-pressed={state.mode === 'damage'} on:click={() => preset('damage')}>束敏感薄膜</button>
  <button
    on:click={() => (state.rounds = Math.min(15, state.rounds + 1))}
    disabled={state.rounds === 15 || state.wait}
  >
    再照一轮
  </button>
  <button on:click={() => (state.wait = !state.wait)} aria-pressed={state.wait}>
    {state.wait ? '回看停束前' : '停束等待'}
  </button>
  <button on:click={() => preset('film')}>恢复原例</button>
</div>
<div class="plates still">
  <div>
    <Plate title="在目标区反复照射" data={left.image} box={18} />
    <div class="readout">目标中心 {left.target.toFixed(2)}</div>
  </div>
  <div>
    <Plate title="等量照射旁区" data={right.image} box={46} />
    <div class="readout">目标中心 {right.target.toFixed(2)}</div>
  </div>
  <div class="study">
    <b>沿中心截线的{state.mode === 'film' ? '沉积' : '损伤'}量</b>
    <svg viewBox="0 0 270 202" class="chart" role="img" aria-label="两个照射方案的表面状态剖面">
      <path d="M9 14V165H261" fill="none" stroke="currentColor" />
      <path d="M81 12V165M193 12V165" stroke="currentColor" stroke-dasharray="3 4" />
      {#each [left, right] as result, index}
        <polyline
          fill="none"
          stroke={index ? 'var(--teal)' : 'var(--accent)'}
          stroke-width="2"
          points={Array.from(
            result.section,
            (value, column) => 9 + 4 * column + ',' + (165 - (135 * value) / maximum),
          ).join(' ')}
        />
      {/each}
      <g font-size="13">
        <text x="61" y="187" fill="var(--accent)">目标区</text><text x="177" y="187" fill="var(--teal)">
          旁区
        </text><text x="15" y="20" fill="currentColor">{maximum.toFixed(2)}</text>
      </g>
    </svg>
    {#if state.mode === 'damage'}<output>
        左图目标热状态 {left.heat.toFixed(3)}
      </output>停束后，热量消散，累积形变仍保留。{:else}把扩散调到零，再比较扫描框的边缘与中心。{/if}
  </div>
</div>
<div class="controls">
  <label>照射轮数<input type="range" min="0" max="15" bind:value={state.rounds} />{state.rounds}</label>
  <label>
    相对通量<input
      type="range"
      min=".2"
      max="1.6"
      step=".1"
      bind:value={state.flux}
    />{state.flux.toFixed(1)}
  </label>
  {#if state.mode === 'film'}<label>
      扩散强度<input
        type="range"
        min="0"
        max=".24"
        step=".01"
        bind:value={state.spread}
      />{state.spread.toFixed(2)}
    </label>{/if}
</div>
<div class="hint">
  两份相同样品，虚线框标出照射区域。调整条件从初始状态重算历史。纵轴随数据缩放，所有表面读数均为相对量。
</div>
