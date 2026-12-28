<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import { anode } from '../../physics/emission';
  import { chapter, transfer } from '../../stores/experiment-transfer';
  const init = { exit: 1, extract: 4, position: 0.7 };
  let state = restore('2-anodes', init);
  onMount(() => connect((action) => (state = { ...init, exit: action === 'high' ? 20 : 1 })));
  $: save('2-anodes', state);
  $: reading = anode(state.exit, state.extract, state.position);
  $: scale = 128 / Math.max(state.exit, state.extract);
</script>

<div class="row">
  {#each [1, 20] as exit}<button
      aria-pressed={state.exit === exit}
      on:click={() => (state.exit = exit)}
    >
      {exit} kV
    </button>{/each}
  <label>
    引出压差 <input
      type="range"
      min="2"
      max="6"
      step=".5"
      bind:value={state.extract}
    />{state.extract} kV
  </label>
</div>
<div class="split">
  <svg class="diagram" viewBox="0 0 480 368">
    {#each [[45, '针尖', -state.exit], [201, '引出极', state.extract - state.exit], [435, '阳极', 0]] as item}
      <g transform={'translate(' + item[0] + ',0)'}>
        <text y="25" text-anchor="middle">{item[1]}</text><text y="47" text-anchor="middle">
          {item[2]} kV
        </text>
        <path class="guide" stroke-dasharray="4 5" d="M0 54V329" />
        {#if item[0] === 45}<path
            d="M-32 83H-17L0 100L-17 117H-32Z"
            fill="currentColor"
          />{:else}<path d="M0 66V88M0 112V134" stroke="currentColor" stroke-width="11" />{/if}
      </g>
    {/each}
    <path class="beam" d="M45 100H455l-9 -4m9 4l-9 4" />
    <path
      d={'M45 325L201 ' + (325 - scale * state.extract) + 'L435 ' + (325 - scale * state.exit)}
      class="electric"
    />
    <path class="guide" d="M45 325H435" />
    <text x="28" y="174">动能 / keV</text>
    <text x="201" y={315 - scale * state.extract} text-anchor="middle">{state.extract}</text>
    <text x="447" y={330 - scale * state.exit}>{state.exit}</text>
    <path class="beam" stroke-dasharray="3 4" d={'M' + (45 + 390 * state.position) + ' 70V325'} />
    <circle cx={45 + 390 * state.position} cy="100" r="5" fill="var(--accent)" />
    <circle
      cx={45 + 390 * state.position}
      cy={325 - scale * reading.energy}
      r="5"
      fill="var(--teal)"
    />
    <text x="45" y="349">沿轴位置 →</text><text x="433" y="349" text-anchor="end">
      纵轴随档位变化
    </text>
  </svg>
  <div class="stack">
    <label>
      观察面 <output>{Math.round(state.position * 100)}%</output><input
        type="range"
        min="0"
        max="1"
        step=".01"
        bind:value={state.position}
      />
    </label>
    <output>
      对地电势 {reading.potential.toFixed(2)} kV<br />相对阴极势能 {(-reading.energy).toFixed(2)} keV<br
      />动能 {reading.energy.toFixed(2)} keV<br />速率 {(100 * reading.speed).toFixed(1)}% 光速
    </output>
    <div>
      穿过引出极后，电子{state.exit < state.extract ? '减速' : '继续加速'}。最终到达接地阳极时，获得 {state.exit}
      keV。
    </div>
    <a
      href={chapter(4, 'deceleration')}
      data-cross-chapter-link
      data-origin-anchor="ch02-anodes-lab"
      on:click={() => transfer('deceleration', { keV: state.exit, element: 'Si' })}
    >
      对照第四篇束减速 ↗
    </a>
  </div>
</div>
