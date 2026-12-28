<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import { ids, sources, thermal } from '../../physics/source';
  import type { GunId } from '../../physics/aberration/optical-model';
  import { chapter, transfer } from '../../stores/experiment-transfer';
  import Sources from './Sources.svelte';
  const init = { gun: 'tungsten' as GunId, position: 42, back: true, scale: 4000 };
  let state = restore('2-origin', init);
  onMount(() =>
    connect(
      (action) =>
        (state = {
          ...init,
          gun: ids.find((id) => id === action) ?? (action === 'virtual' ? 'cold-feg' : 'tungsten'),
        }),
    ),
  );
  $: save('2-origin', state);
  $: hot = thermal(state.gun);
  $: point = hot ? 42 : 13;
  $: source = sources[state.gun];
  $: cut = state.position;
  const angles = [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1];
</script>

<Sources bind:gun={state.gun} />
<div class="split">
  <svg class="diagram" viewBox="0 0 465 330">
    <path class="guide" d="M20 145H445" />
    {#if !hot}<path d="M18 121H90L162 145L90 169H18Z" fill="currentColor" opacity=".25" />{/if}
    {#each angles as slope}
      {@const vertical = 145 + slope * 2}
      {#if !hot && state.back}<path
          class="guide"
          stroke-dasharray="4 3"
          d={'M' + (25 + 4 * point) + ' ' + vertical + 'L161 ' + (vertical + 21 * slope)}
        />{/if}
      <path
        class="beam"
        style="stroke-width:1.3"
        d={'M' +
          (hot ? 25 : 161) +
          ' ' +
          (vertical + ((hot ? 0 : 34) - point) * slope) +
          'L425 ' +
          (vertical + (100 - point) * slope)}
      />
    {/each}
    {#if hot || state.back}
      <circle cx={25 + 4 * point} cy="145" r="6" class="electric" />
      <text
        x={25 + point * 4}
        y="92"
        stroke="var(--bg)"
        stroke-width="4"
        paint-order="stroke"
        text-anchor="middle"
      >
        {hot ? '实交叉点' : '虚源'}
      </text>{/if}
    <path class="electric" stroke-dasharray="6 5" d={'M' + (25 + 4 * cut) + ' 45V250'} />
    <text x="24" y="29">轴向截面　→　聚光镜</text>
    <text x="26" y="280">当前截面</text>
    {#if !hot && cut < 34}<text x="136" y="280">发射面后方，无实际出射束</text>
    {:else}<circle
        cx="246"
        cy="277"
        r={Math.max(2, Math.abs(cut - point) * 0.42)}
        class="beam"
      />{/if}
  </svg>
  <div class="stack">
    <label>
      移动截面 <output>{cut}%</output><input
        type="range"
        min="0"
        max="100"
        bind:value={state.position}
      />
    </label>
    {#if !hot}<button aria-pressed={state.back} on:click={() => (state.back = !state.back)}>
        反向延长
      </button>{/if}
    <button
      on:click={() => {
        state.position = point;
        state.back = true;
      }}
    >
      定位{hot ? '最细束腰' : '虚源'}
    </button>
    <label>
      总缩倍 <output>{state.scale} 倍</output><input
        type="range"
        min="10"
        max="5000"
        step="10"
        bind:value={state.scale}
      />
    </label>
    <output>
      {source.diameter} nm ÷ {state.scale} = {+(source.diameter / state.scale).toPrecision(3)} nm
    </output>
    <small>单独考察几何项，未计接受角、衍射与像差。极小商值不能作为分辨率。</small>
  </div>
</div>
<div class="row">
  <a
    data-cross-chapter-link
    data-origin-anchor="ch02-origin-lab"
    href={chapter(3, 'condense')}
    on:click={() => transfer('condense', { gun: state.gun, voltageKv: 10, currentPa: 50 })}
  >
    把 {source.name} 送进 C1 / C2 ↗
  </a>
  <button on:click={(event) => jump(event.currentTarget, 'compare', state.gun)}>
    在同一样品上换源 ↗
  </button>
</div>
