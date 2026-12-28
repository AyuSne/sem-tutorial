<script lang="ts">
  import { physicalSignal } from './selected';
  import { onMount } from 'svelte';
  import { take } from '../../stores/experiment-transfer';
  import { physical } from '../../physics/imaging/response';
  import { grid, continuous, atlas } from '../../physics/imaging/sampling';
  import { point, defaultProbe } from '../../data/teaching-samples/atlas01';
  import { compute } from './compute';
  import { channels, type Setup } from '../../physics/segmented-bse';
  import type { bseGrid } from '../../physics/imaging/sampling';
  import { basic, exposure } from '../../physics/imaging/schedule';
  import { listen, restore, save } from '../ch05/shared';
  import View from './View.svelte';
  import Curve from './Curve.svelte';
  export let lab: HTMLElement;
  const init = {
    atlas: false,
    probe: defaultProbe,
    channel: 0,
    detector: undefined as Setup | undefined,
    ideal: true,
    swap: false,
    hfw: 768,
    nx: 1024,
    phase: 0,
    beam: 1,
    gap: 2,
    locked: false,
    zoom: 1,
  };
  const fromFifth = take<typeof init>('sampling');
  let v = fromFifth ? { ...init, ...fromFifth } : restore('6-sampling', init);
  let frozen: Float64Array | undefined;
  function preset(a: string) {
    frozen = undefined;
    v = { ...init };
    if (a === '1024' || a === '4096') {
      v.hfw = 1000;
      v.nx = +a;
    }
    if (a === 'coarse') v.hfw = 2816;
    if (a === 'empty') {
      v.hfw = 942.08;
      v.nx = 4096;
      v.beam = 4.5;
    }
    if (a.startsWith('pair:')) {
      const [, b, s, g] = a.split(':');
      v.beam = +b;
      v.gap = +g;
      frozen = physicalSignal;
      v.hfw = +s * 1024;
    }
  }
  let engine: ReturnType<typeof compute<'bseGrid'>> | undefined;
  let collected: ReturnType<typeof bseGrid> | undefined;
  onMount(() => {
    engine = compute(lab, 'bseGrid', (result) => collected = result);
    lab.classList.add('ready');
    const stop = listen(lab, preset);
    return () => { stop(); engine?.destroy(); };
  });
  $: save('6-sampling', v);
  $: p = point(v.probe);
  $: total = v.locked ? (1024 / v.nx) ** 2 : 1;
  $: exp = exposure({ ...basic, mode: 'slow', nx: v.nx, ny: v.nx * 0.75, total }, v.hfw, 50);
  $: span = v.atlas ? Math.min(128 * exp.pitch, 6400) : 16;
  $: at = v.atlas
    ? atlas(v.probe, v.channel, v.ideal, v.swap)
    : continuous(frozen ?? physical(v.beam, v.gap, 1).probe);
  $: segmented = v.atlas && v.detector && v.channel > 0;
  $: if (segmented && v.detector) {
    engine?.request({ detector: v.detector, probe: v.probe, channel: v.channel, span, pitch: exp.pitch, phase: v.phase });
  } else engine?.reset();
  const blank = new Float64Array(128 * 128);
  $: input = segmented ? collected?.input ?? blank : grid(span / 128, 0, at, 0, 0, span);
  $: output = segmented ? collected?.output ?? blank : grid(exp.pitch, v.phase, at, 0, 0, span);
  $: size = (128 * exp.pitch) / span;
  $: count = Math.min(256, Math.ceil(64 / size) + 1);
  let start = 0,
    prev = -1;
  function drag(x: number) {
    if (prev < 0) {
      start = v.phase;
      prev = x;
    }
    const dx = ((x - prev) * 128) / size;
    v.phase = +(start + dx - Math.floor(start + dx)).toFixed(3);
  }
</script>

<div class="row">
  {#each [['coarse', '欠采样'], ['match', '合理匹配'], ['empty', '空放大']] as option}<button
      on:click={() => preset(option[0])}
    >
      {option[1]}
    </button>{/each}
  <button
    aria-pressed={v.atlas}
    on:click={() => {
      frozen = undefined;
      v.atlas = !v.atlas;
      v.hfw = v.atlas ? 16000 : 768;
      v.nx = v.atlas ? 320 : 1024;
      v.zoom = 1;
    }}
  >
    样品 01
  </button>
  <button on:click={() => preset('match')}>恢复原例</button>
</div>
<div class="row">
  <label>
    HFW<input
      type="range"
      min="128"
      max={v.atlas ? 24000 : 4096}
      step="1"
      bind:value={v.hfw}
    />{+v.hfw.toFixed(2)} nm
  </label>
  <select aria-label="横向像素" bind:value={v.nx}>
    {#each [320, 512, 1024, 2048, 4096] as k}<option value={k}>{k} × {k * 0.75}</option>{/each}
  </select>
  {#if frozen}<small>沿用第一站物理响应 · 束斑 {v.beam} nm</small>{:else if !v.atlas}<label>
      束斑<input type="range" min=".2" max="5" step=".1" bind:value={v.beam} />{v.beam} nm
    </label>{/if}
</div>
{#if segmented && v.detector}
  <div class="hint">四瓣 · WD {v.detector.wd} mm · {v.detector.ideal ? '理想分离' : '有限几何'} · 样品 {v.detector.turn * 90}° ·
    {v.detector.mask ? '遮住 ' + ['A','B','C','D'].filter((_, index) => v.detector!.mask & (1 << index)).join('') : '全开'}
    · 增益 {v.detector.gains.join(' / ')}{v.detector.swap ? ' · 左右已对调' : ''}{v.channel === 10 ? ' · 方向 ' + v.detector.angle + '°' : ''}
  </div>
{/if}
{#if segmented && !collected}<small role="status">正在重算四瓣采样…</small>{/if}
<div class="sheet" style:visibility={segmented && !collected ? 'hidden' : 'visible'}>
  <div class="pair">
    <div on:pointerup={() => (prev = -1)} on:pointercancel={() => (prev = -1)} role="group">
      <View data={input} label="连续响应 · 拖动网格" {span} pick={drag}>
        <svg viewBox="0 0 128 128">
          {#each Array(2 * count + 1) as _, i}
            <path
              d={'M' +
                (64 + (i - count + v.phase - 0.5) * size) +
                ' 0v128 M0 ' +
                (64 + (i - count - 0.5) * size) +
                'h128'}
              stroke="#85d8c8"
              stroke-width=".24"
              opacity={size <= 1 ? 0.22 : 0.68}
            />
          {/each}
          <path d="M0 64H128" stroke="#ffad65" stroke-width=".42" />
          {#if size >= 3}
            {#each Array(2 * count + 1) as _, i}
              <circle
                cx={64 + (i - count + v.phase) * size}
                cy="64"
                r=".78"
                stroke="#432e20"
                stroke-width=".2"
                fill="#ffb675"
              />
            {/each}
          {/if}
        </svg>
      </View>
    </div>
    <View data={output} label={'记录像素 · 显示 ×' + v.zoom} {span} zoom={v.zoom}>
      {#if v.atlas}<svg viewBox="0 0 128 128">
          <circle cx="64.5" cy="64.5" r="2.4" stroke="#ffb675" fill="none" stroke-width=".6" />
        </svg>{/if}
    </View>
  </div>
  <Curve
    lines={[input.slice(8192, 8320), output.slice(8192, 8320)]}
    labels={['同一位置的连续轮廓', '离散记录 · 虚线']}
  />
</div>
<div class="row">
  <label>
    水平相位<input type="range" min="0" max="1" step=".01" bind:value={v.phase} />{v.phase.toFixed(2)} px
  </label>
  <button on:click={() => (v.phase = (v.phase + 0.5) % 1)}>平移半格</button>
  <button on:click={() => (v.zoom = v.zoom === 8 ? 1 : v.zoom * 2)}>只放大显示 ×{v.zoom}</button>
  <button aria-pressed={v.locked} on:click={() => (v.locked = !v.locked)}>
    {v.locked ? '固定帧时间 0.786 s' : '固定驻留'}
  </button>
</div>
<div class="readout">
  {exp.pitch.toFixed(3)} nm/px　Nyquist {exp.nyquist.toFixed(3)} nm⁻¹　帧 {(exp.elapsed / 1e6).toFixed(
    3,
  )} s　{+total.toFixed(4)} μs/px　{exp.dose.toFixed(2)} e⁻/nm²
</div>
<small>
  {v.atlas
    ? p.id +
      ' · ' +
      p.material +
      ' · ' +
      channels[v.channel] +
      ' · 中心 (' +
      p.x.toFixed(3) +
      ', ' +
      p.y.toFixed(3) +
      ') μm · 样品外为黑'
    : v.gap + ' nm 暗缝覆盖 ' + (v.gap / exp.pitch).toFixed(2) + ' 格'}。局部预览 · 50 pA · 全帧时间按
  4:3 计算。{exp.pitch < span / 128 ? '当前像素比预览格更密，横截线只展示 128 个位置。' : ''}
</small>
