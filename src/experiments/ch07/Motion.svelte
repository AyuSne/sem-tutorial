<script lang="ts">
  import { onMount } from 'svelte';
  import {
    motionNames,
    movement,
    referenceScan,
    type Motion,
  } from '../../physics/environment/conditions';
  import { schedule } from '../../physics/imaging/schedule';
  import { take } from '../../stores/experiment-transfer';
  import { listen, restore, save } from '../ch05/shared';
  import Plate from './Plate.svelte';
  export let lab: HTMLElement;
  const initial = {
    scan: { ...referenceScan },
    mode: 'magnetic' as Motion,
    frequency: 50,
    amplitude: 5,
  };
  const carry = take<typeof referenceScan>('motion');
  let state = carry
    ? { ...initial, scan: { ...referenceScan, ...carry }, mode: 'none' as Motion }
    : restore('7-motion', initial);
  let row = 64;
  let baseline: ReturnType<typeof movement>;
  let result: ReturnType<typeof movement>;
  let busy = false,
    active = false;
  function preset(action: string) {
    state = { ...initial, scan: { ...referenceScan }, mode: action as Motion };
    if (action === 'combined')
      state.scan = { ...state.scan, mode: 'dcfi', passes: 8, pattern: 'gold', total: 12 };
    if (action === 'drift') state.scan = { ...state.scan, pattern: 'gold', total: 14 };
  }
  let pending: Worker | undefined;
  let timeout: ReturnType<typeof setTimeout>;
  function refresh(settings: typeof initial) {
    pending?.terminate();
    clearTimeout(timeout);
    const { scan, mode, frequency, amplitude } = settings;
    busy = true;
    timeout = setTimeout(() => {
      function show(reference: ReturnType<typeof movement>, next: ReturnType<typeof movement>) {
        baseline = reference;
        result = next;
        busy = false;
        lab.classList.add('ready');
      }
      function fallback() {
        pending?.terminate();
        show(movement(scan, 'none', frequency, 0), movement(scan, mode, frequency, amplitude));
      }
      try {
        const worker = new Worker(new URL('./motion.worker.ts', import.meta.url), { type: 'module' });
        pending = worker;
        worker.onerror = (event) => {
          event.preventDefault();
          if (pending === worker) fallback();
        };
        worker.onmessage = (event) => {
          if (pending !== worker) return;
          const ref = event.data;
          worker.onmessage = (answer) => {
            if (pending === worker) show(ref, answer.data);
            worker.terminate();
          };
          worker.postMessage([scan, mode, frequency, amplitude]);
        };
        worker.postMessage([scan, 'none', frequency, 0]);
      } catch {
        fallback();
      }
    }, 75);
  }
  onMount(() => {
    const stop = listen(lab, preset);
    const observer = new IntersectionObserver(
      (entries) => {
        active = entries.at(-1)!.isIntersecting;
      },
      { rootMargin: '180px' },
    );
    observer.observe(lab);
    return () => {
      observer.disconnect();
      stop();
      pending?.terminate();
      clearTimeout(timeout);
    };
  });
  function cancel() {
    pending?.terminate();
    pending = undefined;
    clearTimeout(timeout);
  }
  $: if (active) refresh(state);
  else cancel();
  $: save('7-motion', state);
  $: clock = schedule(state.scan);
  $: if (result) extent = Math.max(1, ...result.rows.map((item) => Math.abs(item.shift)));
  let extent = 1;
</script>

<div class="controls">
  <label>
    增加扰动<select bind:value={state.mode}>
      {#each Object.entries(motionNames) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
  </label>
  <label>
    标样<select bind:value={state.scan.pattern} disabled={state.scan.pattern === 'atlas'}>
      {#each ['edge', 'gold', 'flat', 'bars', 'atlas'] as key, index}<option
          disabled={key === 'atlas'}
          value={key}
        >
          {['直边', '纳米颗粒', '平坦区', '周期结构', '样品 01'][index]}
        </option>{/each}
    </select>
  </label>
  <button on:click={() => preset('combined')}>试验帧间配准</button><button
    on:click={() => preset('magnetic')}
  >
    恢复原例
  </button>
</div>
{#if result}
  <div class="plates still" class:busy>
    <Plate title="原扫描条件" pitch={state.scan.pitch} data={baseline.image} {row} />
    <Plate title={motionNames[state.mode]} pitch={state.scan.pitch} data={result.image} {row} />
    <div class="study">
      <b>第一遍的横向位移</b>
      <svg class="chart" viewBox="0 0 260 248" role="img" aria-label="沿采集行顺序从上向下读取横向位移">
        <path d="M130 4V218" stroke="currentColor" stroke-dasharray="3 3" />
        <polyline
          points={result.rows
            .map((item, index) => 130 + (116 * item.shift) / extent + ',' + (4 + index * 1.67))
            .join(' ')}
          stroke="var(--teal)"
          stroke-width="1.8"
          fill="none"
        />
        <path d={'M0 ' + (4 + row * 1.67) + 'h260'} stroke="var(--accent)" />
        <circle
          cx={130 + (116 * result.rows[row].shift) / extent}
          cy={4 + row * 1.67}
          r="4"
          fill="var(--accent)"
        />
        <g fill="currentColor">
          <text y="240">−{extent.toFixed(1)}</text><text x="125" y="240">0</text><text x="200" y="240">
            +{extent.toFixed(1)} px
          </text>
        </g>
      </svg>
      <output>
        {(result.rows[row].time / 1000).toFixed(2)} ms　{result.rows[row].shift.toFixed(2)} px
      </output>
    </div>
  </div>
  <div class="readout" aria-live="polite">
    {#if busy}按新时序采集中…{:else}
      <span>首遍选点读数 {result.selected.toFixed(1)}</span><span>
        每行 {clock.line.toFixed(1)} µs
      </span><span>采纳 {result.used}/{clock.visits} 遍</span>
      {#if result.outside}<span>部分落点超出标样</span>{/if}
    {/if}
  </div>
{/if}
<div class="controls">
  <label>局部行<input type="range" min="0" max="127" bind:value={row} />{row + 1}</label>
  <label>
    总驻留<input type="range" min=".1" max="32" step=".1" bind:value={state.scan.total} />{state.scan
      .total} µs
  </label>
  <label>
    扫描<select bind:value={state.scan.mode}>
      <option value="slow">慢扫</option><option value="frame">帧平均</option><option value="line">
        线平均
      </option><option value="dcfi">帧间配准</option>
    </select>
  </label>
  {#if state.scan.mode !== 'slow'}<label>
      遍数<input type="range" min="1" max="16" bind:value={state.scan.passes} />{state.scan.passes}
    </label>{/if}
  {#if ['magnetic', 'mechanical', 'combined'].includes(state.mode)}<label>
      频率<input type="range" min="10" max="120" bind:value={state.frequency} />{state.frequency} Hz
    </label>{/if}
  {#if state.mode !== 'none'}<label>
      扰动强度<input
        type="range"
        min="0"
        max="8"
        step="0.5"
        bind:value={state.amplitude}
      />{state.amplitude}
    </label>{/if}
</div>
<div class="hint">
  {#if result && !busy && state.mode === 'magnetic'}
    每行推进 {result.advance.toFixed(3)} 周期。{result.advance > 0.5
      ? '出现行采样混叠。'
      : ''}单遍全幅的附加偏转约呈现 {(
      Math.abs(result.advance - Math.round(result.advance)) * state.scan.ny
    ).toFixed(1)} 周期。把慢扫总驻留调到 30 µs 再数波纹。
  {:else if state.mode === 'emission'}50 Hz 发射纹波改变计数。检查边缘的真实位置是否随之摆动。
  {:else if state.mode === 'none'}保留当前扫描、漂移、读出噪声和发射条件。选择一项附加扰动再对照。
  {:else}用同一时钟比较图像与位移。规则波纹可能有不同来源。平移配准也可能保留帧内斜切。{/if}
</div>

<style>
  .busy {
    visibility: hidden;
  }
</style>
