<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import FieldView from './FieldView.svelte';
  import { solve, shoot, triode } from '../../physics/gun';
  let spatial = false;
  const init = {
    bias: -200,
    volts: 10000,
    gap: 0.15,
    radius: 0.375,
    ground: false,
    plane: 0.55,
    heater: false,
    emission: 20,
  };
  let state = restore('2-wehnelt', init);
  onMount(() =>
    connect(
      (action) =>
        (state = {
          ...init,
          heater: action === 'heater' || action === 'current',
          bias: action === 'cut' ? -500 : action === 'field' ? -350 : -200,
          ground: action === 'zero',
          plane: action === 'focus' ? 1.4 : 0.55,
        }),
    ),
  );
  $: save('2-wehnelt', state);
  function grid(gap: number, radius: number) {
    return solve({ ...triode, gap, radius });
  }
  $: field = grid(state.gap, state.radius);
  $: shot = shoot(field, state.bias, state.volts);
  $: reference = state.ground ? state.volts : 0;
  function contour(fieldData: ReturnType<typeof solve>, values: Float64Array) {
    const { cols, rows, step } = fieldData;
    const levels = [
      -300, -100, -25, 0, 25, 100, 250, 500, 1000, 2000, 4000, 6000, 8000, 10000, 12000, 14000,
    ];
    let path = '';
    for (let row = 0; row < rows - 1; row++)
      for (let col = 0; col < cols - 1; col++) {
        const key = row * cols + col,
          corners = [values[key], values[key + 1], values[key + cols + 1], values[key + cols]];
        const min = Math.min(...corners),
          max = Math.max(...corners);
        for (const level of levels) {
          if (level < min || level >= max) continue;
          let command = 'M';
          for (let index = 0; index < 4; index++) {
            const start = corners[index],
              end = corners[(index + 1) % 4];
            if (start > level === end > level) continue;
            const delta = (level - start) / (end - start);
            path +=
              command +
              ((col + [delta, 1, 1 - delta, 0][index]) * step * 105).toFixed(2) +
              ' ' +
              ((row + [0, delta, 1, 1 - delta][index]) * step * 105).toFixed(2);
            command = command === 'M' ? 'L' : 'M';
          }
        }
      }
    return path;
  }
  $: lines = contour(field, shot.potential);
  $: axis = Array.from({ length: 141 }, (_, index) =>
    [30 + index * 2.4, 132 - (shot.read(0, index * 0.025) * 100) / state.volts].join(','),
  ).join(' ');
</script>

<div class="row">
  <button aria-pressed={!state.ground} on:click={() => (state.ground = false)}>
    阴极为零
  </button><button aria-pressed={state.ground} on:click={() => (state.ground = true)}>
    大地为零
  </button>
  {#each [-50, -200, -350, -500] as bias}<button
      aria-pressed={state.bias === bias}
      on:click={() => (state.bias = bias)}
    >
      {bias} V
    </button>{/each}
  <button aria-pressed={spatial} on:click={() => (spatial = !spatial)}>三维束腰</button>
  <button
    on:click={() => {
      state = { ...init };
      spatial = false;
    }}
  >
    恢复原例
  </button>
</div>
<div class="twins">
  {#if spatial}
    <FieldView {shot} {field} plane={state.plane} fallback={() => (spatial = false)} />
  {:else}
    <svg class="diagram" viewBox="0 0 410 452">
      <text x="16" y="24">阴极 {0 - reference} V</text><text x="392" y="24" text-anchor="end">
        杯 {state.bias - reference} V
      </text>
      <g transform="translate(205,48)">
        {#each [-1, 1] as side}
          <g transform={'scale(' + side + ',1)'}>
            <path class="electric" style="stroke-width:.8;opacity:.7" d={lines} />
            <rect
              x={state.radius * 105}
              y={state.gap * 105}
              width={(1.5 - state.radius) * 105}
              height="10.5"
              fill="currentColor"
            />
            <rect x="52.5" y="315" width="105" height="10.5" fill="currentColor" />
            <path d={'M0 0H' + state.radius * 105} stroke="currentColor" stroke-width="5" />
            <path
              d={'M' + state.radius * 105 + ' 0H157.5'}
              stroke="currentColor"
              stroke-width="5"
              opacity=".65"
            />
            {#each shot.rays as ray}
              <polyline
                points={ray.points
                  .map(
                    ([radius, depth]) => (radius * 105).toFixed(2) + ',' + (depth * 105).toFixed(2),
                  )
                  .join(' ')}
                class="beam"
                style="stroke-width:.8;opacity:.66"
              />
            {/each}
          </g>
        {/each}
        <path
          d={'M-178 ' + state.plane * 105 + 'h356'}
          stroke="currentColor"
          stroke-dasharray="4 4"
        />
        <text x="-155" y="307">阳极 {state.volts - reference} V</text>
        <path d="M-158 383h105" stroke="currentColor" stroke-width="2" /><text x="-45" y="388">
          1 mm
        </text>
      </g>
    </svg>
  {/if}
  <div class="stack">
    <svg viewBox="0 0 390 165" class="diagram">
      <text x="20" y="22">轴上电势 · {(shot.read(0, state.plane) - reference).toFixed(0)} V</text>
      <path class="guide" d="M30 30V132H366" /><polyline points={axis} class="electric" />
      <circle
        cx={30 + 96 * state.plane}
        cy={132 - (shot.read(0, state.plane) * 100) / state.volts}
        r="4"
        fill="var(--accent)"
      />
      <text x="30" y="154">阴极</text><text x="366" text-anchor="end" y="154">出口</text>
    </svg>
    <label>
      观察面 <output>{state.plane.toFixed(2)} mm</output><input
        type="range"
        min="0"
        max="3.5"
        step=".01"
        bind:value={state.plane}
      />
    </label>
    <label>
      控制极偏压 <output>{state.bias} V</output><input
        type="range"
        min="-800"
        max="0"
        step="5"
        bind:value={state.bias}
      />
    </label>
    <label>
      阴极内缩 <output>{state.gap.toFixed(2)} mm</output><input
        type="range"
        min=".1"
        max=".3"
        step=".05"
        bind:value={state.gap}
      />
    </label>
    <label>
      杯孔直径 <output>{(2 * state.radius).toFixed(2)} mm</output><input
        type="range"
        min=".25"
        max=".5"
        step=".125"
        bind:value={state.radius}
      />
    </label>
    <label>
      加速电压 <output>{state.volts / 1000} kV</output><input
        type="range"
        min="5000"
        max="15000"
        step="1000"
        bind:value={state.volts}
      />
    </label>
  </div>
</div>
<output>
  轴心表面场反向约 −{Math.round(state.volts * field.cutoff)} V　{#each ['通过', '返回', '杯', '阳极', '越界'] as end}{end}
    {(shot.share(end) * 100).toFixed(1)}%　{/each}
</output>
<small>
  青线为等势截线，近阴极加密。橙线为抽绘轨迹，按 21
  个等宽环的面积计权。表面场反向和整束截止分别判断，临界区只读趋势。
</small>
<div class="row">
  <button aria-pressed={state.heater} on:click={() => (state.heater = !state.heater)}>
    浮地供电与电流收支
  </button>
</div>
{#if state.heater}
  <div class="stack">
    <label>
      假设发射 <output>{state.emission} µA</output><input
        type="range"
        min="1"
        max="50"
        bind:value={state.emission}
      />
    </label>
    <div>灯丝两端 −{state.volts} V 与 −{state.volts - 3} V，相差 3 V。加热回路电流单独计量。</div>
    <output>
      枪口通过 {(state.emission * shot.share('通过')).toFixed(2)} µA　电极截获 {(
        state.emission *
        (shot.share('杯') + shot.share('阳极'))
      ).toFixed(2)} µA　返回或出域 {(
        state.emission *
        (shot.share('返回') + shot.share('越界'))
      ).toFixed(2)} µA
    </output>
    <small>这里只对给定发射量分账。下游光阑继续筛选，探针电流在样品入射面计量。</small>
  </div>
{/if}
