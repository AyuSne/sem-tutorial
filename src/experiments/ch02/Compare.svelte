<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import { sources, ids, probe, available } from '../../physics/source';
  import { GUN_PRESETS, type GunId } from '../../physics/aberration/optical-model';
  import { planarLimit } from '../../physics/emission';
  import { physical } from '../../physics/imaging/response';
  import View from '../ch06/View.svelte';
  import Sources from './Sources.svelte';
  const init = {
    gun: 'schottky' as GunId,
    currentPa: 50,
    voltageKv: 10,
    alphaMrad: 5,
    mode: 0,
    scale: 4000,
    target: 5,
    goal: 10,
    dwell: 1,
    detail: '',
    gap: 1,
    volts: 100,
    ripple: 0,
  };
  let state = { ...restore('2-compare', init), ...take<typeof init>('compare') };
  onMount(() =>
    connect(
      (action) =>
        (state = {
          ...init,
          gun: ids.find((id) => id === action) ?? (action === 'flash' ? 'cold-feg' : 'schottky'),
          detail: action,
          mode: action === 'brightness' ? 1 : 0,
          ripple: action === 'flash' ? 15 : 0,
        }),
    ),
  );
  $: save('2-compare', state);
  function calculate(id: GunId, settings: typeof init) {
    const { mode, voltageKv, alphaMrad, scale, currentPa, target, goal, dwell } = settings;
    const floor = probe(id, voltageKv, alphaMrad, 0).dTotalNm;
    const diameter =
      mode === 1 ? sources[id].diameter / scale : Math.sqrt(Math.max(0, target ** 2 - floor ** 2));
    const current = mode === 0 ? currentPa : available(id, voltageKv, alphaMrad, diameter);
    const budget = probe(id, voltageKv, alphaMrad, current);
    const time = mode === 2 ? (goal ** 2 * 0.1602176634) / (0.1 * current) : dwell;
    return {
      id,
      current,
      time,
      budget,
      snr: Math.sqrt((0.1 * current * time) / 0.1602176634),
      floor,
    };
  }
  $: rows = ids.map((id) => calculate(id, state));
  $: active = rows.find((row) => row.id === state.gun)!;
  $: spec = GUN_PRESETS[state.gun];
  $: blurred = physical(Math.min(45, active.budget.dTotalNm), 2, 1);
  $: possible = active.current > 0;
  $: send = {
    gun: state.gun,
    currentPa: active.current,
    voltageKv: state.voltageKv,
    alphaMrad: state.alphaMrad,
  };
  const pretty = (value: number) => Number(value.toPrecision(3));
</script>

<Sources bind:gun={state.gun} />
<div class="row">
  {#each ['固定探针电流', '固定总缩倍', '固定束斑与信噪比'] as name, index}<button
      aria-pressed={index === state.mode}
      on:click={() => (state.mode = index)}
    >
      {name}
    </button>{/each}
</div>
<div class="split">
  <div class="twins">
    <View label="理想标样 · 2 nm 缝" data={blurred.truth} />
    <View
      label={active.budget.dTotalNm > 45
        ? '超过预览范围'
        : possible
          ? sources[state.gun].name + ' · 等效高斯'
          : '无可用电流'}
      data={possible && active.budget.dTotalNm <= 45 ? blurred.probe : new Float64Array(16384)}
    />
  </div>
  <div class="stack">
    <label>
      电压 <output>{state.voltageKv} kV</output><input
        type="range"
        min=".5"
        max="30"
        step=".5"
        bind:value={state.voltageKv}
      />
    </label>
    <label>
      半角 <output>{state.alphaMrad} mrad</output><input
        type="range"
        min=".5"
        max="25"
        step=".1"
        bind:value={state.alphaMrad}
      />
    </label>
    {#if state.mode === 0}<label>
        束流 <output>{pretty(state.currentPa)} pA</output><input
          type="range"
          min={Math.min(1, state.currentPa)}
          max={Math.max(100, state.currentPa)}
          step="any"
          bind:value={state.currentPa}
        />
      </label>
    {:else if state.mode === 1}<label>
        总缩倍 <output>{state.scale} 倍</output><input
          type="range"
          min="10"
          max="5000"
          step="10"
          bind:value={state.scale}
        />
      </label>
    {:else}<label>
        目标束斑 <output>{state.target} nm</output><input
          type="range"
          min="1"
          max="30"
          step=".5"
          bind:value={state.target}
        />
      </label>
      <label>
        目标 SNR <output>{state.goal}</output><input
          type="range"
          min="2"
          max="50"
          bind:value={state.goal}
        />
      </label>{/if}
    {#if state.mode !== 2}<label>
        驻留 <output>{pretty(state.dwell)} µs</output><input
          type="range"
          min=".1"
          max={Math.max(32, state.dwell)}
          step="any"
          bind:value={state.dwell}
        />
      </label>{/if}
    <small>
      Br = {spec.reducedBrightness.toExponential(0)} A/(m² sr V)　ΔE = {spec.deltaEEv} eV
    </small>
  </div>
</div>
<div style="overflow:auto">
  <table class="matrix">
    <thead>
      <tr>
        <th>电子源</th><th>几何 nm</th><th>色差 nm</th><th>总计 nm</th><th>pA</th><th>µs</th><th>
          SNR
        </th>
      </tr>
    </thead>
    <tbody>
      {#each rows as row}<tr class:selected={state.gun === row.id}>
          <td><button on:click={() => (state.gun = row.id)}>{sources[row.id].name}</button></td>
          {#if row.current > 0}{#each [row.budget.dgNm, row.budget.dcNm, row.budget.dTotalNm, row.current, row.time, row.snr] as value}<td>
                {pretty(value)}
              </td>{/each}
          {:else}<td colspan="6">目标低于零电流极限 {pretty(row.floor)} nm，无法达到</td>{/if}
        </tr>{/each}
    </tbody>
  </table>
</div>
<small>
  Cs 2 mm，Cc 4 mm。图为 RSS 等效高斯的无噪声预览，完整二维 PSF 见第四篇。按响应 0.5、收集系数 0.2
  估算散粒噪声。表中反算电流为理想亮度上限，实际还受发射量和接受角限制。
</small>
<div class="row">
  <button
    aria-pressed={state.detail === 'charge'}
    on:click={() => (state.detail = state.detail === 'charge' ? '' : 'charge')}
  >
    空间电荷与 Boersch
  </button>
  <button
    aria-pressed={state.detail === 'flash'}
    on:click={() => (state.detail = state.detail === 'flash' ? '' : 'flash')}
  >
    真空与时间波动
  </button>
</div>
{#if state.detail === 'charge'}
  <div class="twins">
    <div class="stack">
      <label>
        板间距 <output>{state.gap} mm</output><input
          type="range"
          min=".5"
          max="5"
          step=".1"
          bind:value={state.gap}
        />
      </label>
      <label>
        压差 <output>{state.volts} V</output><input
          type="range"
          min="10"
          max="500"
          step="10"
          bind:value={state.volts}
        />
      </label>
      <output>平板极限 {pretty(planarLimit(state.volts, state.gap))} A/m²</output>
    </div>
    <div>
      零初速、无限平板下，Child–Langmuir 极限随 V³ᐟ² / d²
      变化。平均自场限制电流。电子间随机能量交换还会展宽能谱，称为 Boersch
      效应。表中未额外叠加展宽。
    </div>
  </div>
{:else if state.detail === 'flash'}
  <div class="twins">
    <div class="stack">
      <div>{sources[state.gun].vacuum}　{sources[state.gun].feature}</div>
      <label>
        假设波动 <output>±{state.ripple}%</output><input
          type="range"
          min="0"
          max="30"
          bind:value={state.ripple}
        />
      </label>
      <small>
        合成 50 Hz 电流波动，320 × 240
        行优先、无回扫。冷场吸附会改变发射，闪烧可清洁表面。示例频率不代表枪型实测。
      </small>
    </div>
    {#if possible}<svg class="diagram" viewBox="0 0 320 240">
        {#each Array(240) as _, row}<rect
            x="0"
            y={row}
            width="320"
            height="1"
            fill={'hsl(0 0% ' +
              (50 + state.ripple * 0.5 * Math.sin(row * 320 * active.time * 1e-6 * 100 * Math.PI)) +
              '%)'}
          />{/each}
      </svg>{/if}
  </div>
{/if}
{#if possible}<div class="row">
    <a
      href={chapter(3, 'condense')}
      data-cross-chapter-link
      data-origin-anchor="ch02-compare-lab"
      on:click={() => transfer('condense', send)}
    >
      带入聚光镜 ↗
    </a>
    <a
      href={chapter(4, 'tradeoff')}
      data-cross-chapter-link
      data-origin-anchor="ch02-compare-lab"
      on:click={() => transfer('tradeoff', send)}
    >
      对照第四篇束斑 ↗
    </a>
    {#if active.current >= 1 && active.current <= 100 && active.time >= 0.1 && active.time <= 32}
      <a
        href={chapter(5, 'counting')}
        data-cross-chapter-link
        data-origin-anchor="ch02-compare-lab"
        on:click={() =>
          transfer('counting', {
            ...send,
            pA: active.current,
            dwell: active.time,
            ripple: state.detail === 'flash' ? state.ripple : 0,
          })}
      >
        带入第五篇计数 ↗
      </a>
    {:else}<small>计数入口限 1～100 pA、0.1～32 µs。请调整目标。</small>{/if}
  </div>{/if}
