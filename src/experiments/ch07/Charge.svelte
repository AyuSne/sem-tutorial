<script lang="ts">
  import { onMount } from 'svelte';
  import { charging, chargeDefaults, yieldCurve } from '../../physics/environment/conditions';
  import { listen, save, restore } from '../ch05/shared';
  import Plate from './Plate.svelte';
  export let lab: HTMLElement;
  let state = restore('7-charge', chargeDefaults);
  const curve = Array.from(
    { length: 131 },
    (_, index) => index * 2 + ',' + (161 - yieldCurve(index * 0.04) * 68),
  ).join(' ');
  function set(action: string) {
    state = {
      ...chargeDefaults,
      energy: action === 'plus' ? 0.65 : action === 'balance' ? 1.595 : 3,
      passes: action === 'fast' ? 8 : 4,
    };
  }
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, set);
  });
  $: save('7-charge', state);
  $: slow = charging({ ...state, passes: 1 });
  $: fast = charging(state);
  $: yieldValue = yieldCurve(state.energy);
</script>

<div class="controls">
  {#each ['minus', 'plus', 'balance', 'fast'] as action, index}
    <button on:click={() => set(action)}>{['负荷电', '正荷电', '接近 E₂', '八次重访'][index]}</button>
  {/each}
  <label><input style="width:auto" type="checkbox" bind:checked={state.neutral} />正离子中和</label>
</div>
<div class="plates still">
  <div>
    <Plate data={slow.image} title="单次慢扫" />
    <div class="readout">峰值 |q|　{slow.peak.toFixed(3)}</div>
  </div>
  <div>
    <Plate data={fast.image} title={state.passes + ' 帧快扫'} />
    <div class="readout">峰值 |q|　{fast.peak.toFixed(3)}</div>
  </div>
  <div class="study">
    <b>总电子产额 σ</b>
    <svg
      class="chart"
      viewBox="-12 0 292 202"
      role="img"
      aria-label="示例电子产额随着陆能量先升后降，两次穿过一"
    >
      <path d="M0 8V161H260 M0 93H260" fill="none" stroke="currentColor" stroke-dasharray="3 3" />
      <polyline points={curve} fill="none" stroke="var(--teal)" stroke-width="2" />
      <path d={'M' + state.energy * 50 + ' 161V' + (161 - yieldValue * 68)} stroke="var(--accent)" />
      <circle cx={state.energy * 50} cy={161 - yieldValue * 68} r="5" fill="var(--accent)" />
      <g fill="currentColor">
        <text x="-10" y="97">1</text><text x="8" y="115">E₁</text><text x="75" y="80">E₂</text><text
          y="181"
        >
          0
        </text><text x="222" y="181">5 keV</text>
      </g>
    </svg>
    <output>
      入射时 σ = {yieldValue.toFixed(3)}　{Math.abs(yieldValue - 1) < 0.01
        ? '接近平衡'
        : yieldValue > 1
          ? '正电积累'
          : '负电积累'}
    </output>
    <div>
      每帧 {((512 * 384 * state.total) / state.passes / 1000).toFixed(1)} ms，泄漏时间 {state.leakMs} ms。
    </div>
  </div>
</div>
<div class="controls">
  <label>
    着陆能量<input
      type="range"
      min=".05"
      max="5"
      step=".005"
      bind:value={state.energy}
    />{state.energy.toFixed(3)} keV
  </label>
  <label>束流<input type="range" min="5" max="80" bind:value={state.current} />{state.current} pA</label>
  <label>总驻留<input type="range" min="1" max="12" bind:value={state.total} />{state.total} µs</label>
  <label>帧数<input type="range" min="2" max="8" bind:value={state.passes} />{state.passes}</label>
  <label>
    泄漏时间<select bind:value={state.leakMs}>
      {#each [2, 85, 1000, 100000] as time}<option value={time}>{time} ms</option>{/each}
    </select>
  </label>
  <button on:click={() => set('minus')}>恢复原例</button>
</div>
<div class="hint">
  两图每个像素均入射约 {Math.round((state.current * state.total) / 0.1602176634)} 个电子。把泄漏时间拉长，观察多帧的优势是否还在。q
  为相对量，E₂ 只适用于这条示例曲线。
</div>
