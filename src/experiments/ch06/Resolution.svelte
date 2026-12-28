<script lang="ts">
  import { keepSignal } from './selected';
  import { onMount } from 'svelte';
  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import { baseline, materials, transportNote } from '../../physics/electron-transport/model';
  import { physical, spread } from '../../physics/imaging/response';
  import type { ProbeOpticalSpec } from '../../physics/aberration/psf';
  import { grid, continuous } from '../../physics/imaging/sampling';
  import { listen, restore, save, jump } from '../ch05/shared';
  import View from './View.svelte';
  import Curve from './Curve.svelte';
  import { compute } from './compute';
  export let lab: HTMLElement;
  const init = {
    ...baseline,
    channel: 1,
    beam: 1,
    gap: 2,
    weight: 0.35,
    contrast: 1,
    step: 0.75,
    dwell: 2,
    pA: 50,gun:'',
    noise: true,
    fromTilt: 0,
    probeSpec: undefined as ProbeOpticalSpec | undefined,
    probeLabel: '',
  };
  const carry = take<typeof init>('resolution');
  let v = carry ? { ...init, ...carry } : restore('6-resolution-v2', init);
  let kernels: Float64Array[] | undefined, engine: ReturnType<typeof compute<'response'>> | undefined;
  onMount(() => {
    engine = compute(lab, 'response', (data) => (kernels = data));
    lab.classList.add('ready');
    const stop = listen(lab, (a) => {
      v = { ...init };
      if (a === 'spot') v.beam = 4.5;
      if (a === 'signal') v.channel = 2;
      if (a === 'grid') v.step = 2.75;
      if (a === 'rose') {
        v.contrast = 0.12;
        v.dwell = 0.4;
      }
    });
    return () => {
      stop();
      engine?.destroy();
    };
  });
  $: save('6-resolution-v2', v);
  $: engine?.request({ element: v.element, keV: v.keV, seed: v.seed, tilt: 0 });
  $: base = physical(v.beam, v.gap, v.contrast, v.probeSpec);
  $: kernel =
    kernels && v.channel
      ? v.channel === 4
        ? kernels[0].map((x, i) => x * (1 - v.weight) + kernels![1][i] * v.weight)
        : kernels[v.channel - 1]
      : undefined;
  $: signal = kernel ? spread(base.probe, kernel, 0.12) : base.probe;
  $: scale = (v.pA * v.dwell * 0.2) / 0.1602176634;
  $: image = v.step ? grid(v.step, 0, continuous(signal), v.noise ? scale : 0, v.seed) : signal;
  const line = (img: Float64Array) => img.slice(8192, 8320);
  $: peak = Math.max(...line(signal));
  $: cnr = (peak - 0.12) * Math.sqrt(scale / 0.12);
</script>

{#if v.probeSpec}
  <div class="hint" style="margin-bottom:6px">
    沿用第四篇二维物理束斑核 · {v.probeLabel || '自定义像差束斑'}。调整着陆能量会切回 1 nm 高斯对照。
    <button on:click={() => { v.probeSpec = undefined; v.probeLabel = ''; v.beam = init.beam; }}>切回 1 nm 高斯束斑</button>
  </div>
{/if}
<div class="row">
  <label>
    束斑 <input
      type="range"
      min="0"
      max={Math.max(5, v.beam)}
      step=".1"
      value={v.beam}
      on:input={(e) => {
        v.probeSpec = undefined;
        v.probeLabel = '';
        v.beam = +e.currentTarget.value;
      }}
    />{v.probeSpec ? '第四篇核' : v.beam ? v.beam + ' nm' : '旁路'}
  </label>
  <label>暗缝 <input type="range" min=".5" max="4" step=".25" bind:value={v.gap} />{v.gap} nm</label>
  <select aria-label="来源材料" bind:value={v.element}>
    {#each Object.keys(materials) as el}<option>{el}</option>{/each}
  </select>
  <label>着陆 <input type="range" min="1" max="30" step="0.01" value={v.keV}
    on:input={(event) => {
      if (v.probeSpec) {
        v.probeSpec = undefined;
        v.probeLabel = '';
        v.beam = init.beam;
      }
      v.keV = +event.currentTarget.value;
    }} />{+v.keV.toFixed(6)} keV</label>
</div>
<div class="row">
  {#each ['旁路扩散', 'SE1', 'SE2', 'BSE', '混合 SE'] as name, i}<button
      aria-pressed={v.channel === i}
      on:click={() => (v.channel = i)}
    >
      {name}
    </button>{/each}
  {#if v.channel === 4}<label>
      SE2 权重<input type="range" min="0" max="1" step=".05" bind:value={v.weight} />{Math.round(
        v.weight * 100,
      )}%
    </label>{/if}
  <button on:click={() => (v = { ...init })}>恢复原例</button>
</div>
{#if v.channel && transportNote(v.element, v.keV)}<div class="hint">{transportNote(v.element, v.keV)}</div>{/if}
{#if !kernels && v.channel}<div style="min-height:330px">
    正在按 {v.element} · {+v.keV.toFixed(6)} keV 重算来源分布…
  </div>
{:else}
  <div class="sheet">
    <div class="strip">
      <View data={base.truth} label="01　已知样品" marker={64} />
      <View data={signal} label="02　束斑与来源" marker={64} />
      <View data={image} label="03　记录结果" marker={64} />
    </div>
    <Curve
      lines={[line(signal), line(base.probe), line(image)]}
      labels={['物理响应', '仅束斑 · 虚线', '记录值 · 16 nm 横截线']}
    />
  </div>
  <div class="readout">
    背景 SNR {Math.sqrt(0.12 * scale).toFixed(2)}　峰对背景 CNR {cnr.toFixed(2)}　{cnr >= 5
      ? '超过参考值 5'
      : '弱于参考值 5'}　{kernel
      ? '局部核权重 ' + (100 * kernel.reduce((a, b) => a + b, 0)).toFixed(2) + '%'
      : ''}
  </div>
{/if}
<div class="row">
  <label>
    间距 <input type="range" min="0" max="3" step=".125" bind:value={v.step} />{v.step
      ? v.step + ' nm'
      : '连续'}
  </label>
  <label>
    反差<input type="range" min=".02" max="1" step=".02" bind:value={v.contrast} />{Math.round(
      v.contrast * 100,
    )}%
  </label>
  <label><input type="checkbox" bind:checked={v.noise} disabled={!v.step} />计数噪声</label>
</div>
<div class="row">
  <label>束流<input type="range" min={Math.min(1,v.pA)} max={Math.max(100,v.pA)} step="any" bind:value={v.pA} />{+v.pA.toPrecision(4)} pA</label><label>
    驻留<input type="range" min=".1" max="30" step=".1" bind:value={v.dwell} />{v.dwell} μs
  </label>
  <button on:click={() => v.seed++}>换种子</button>
  <button
    disabled={!kernels && !!v.channel}
    on:click={(e) => {
      keepSignal(signal);
      jump(e.currentTarget, 'sampling', 'pair:' + v.beam + ':' + (v.step || 0.75) + ':' + v.gap);
    }}
  >
    继续检查网格 ↓
  </button>
</div>
{#if v.channel >= 1 && v.channel <= 3}<a
    class="l5-transfer"
    data-cross-chapter-link
    data-origin-anchor="ch06-resolution-lab"
    href={chapter(5, 'transport')}
    on:click={() =>
      transfer('transport', { element: v.element, keV: v.keV, seed: v.seed, layer: v.channel })}
  >
    用当前条件追溯电子轨迹 ↗
  </a>{/if}
{#if v.gun && v.probeSpec}<a class="l5-transfer" data-cross-chapter-link data-origin-anchor="ch06-resolution-lab" href={chapter(4,'tradeoff')} on:click={()=>transfer('tradeoff',{gun:v.gun,currentPa:v.pA,voltageKv:v.probeSpec?.voltageKv,alphaMrad:v.probeSpec?.alphaMrad})}>追溯电子源与光阑 ↗</a>{/if}
{#if v.probeSpec || v.beam >= 2.5}<a
    class="l5-transfer"
    data-cross-chapter-link
    data-origin-anchor="ch06-resolution-lab"
    href={chapter(4, 'spot')}
    on:click={() =>
      transfer('spot', {
        fromCh06: v.probeSpec ? `四道关卡（${v.probeLabel || '第四篇束斑'}）` : `四道关卡（束斑 ${v.beam} nm）`,
        preset: v.probeSpec ? undefined : 'spherical',
        defocusNm: v.probeSpec ? Math.round(v.probeSpec.defocusNm) : -150,
        astigNm: v.probeSpec ? Math.round(v.probeSpec.astigNm) : 0,
        astigAngleDeg: v.probeSpec ? Math.round(v.probeSpec.astigAngleDeg) : 0,
        alphaMrad: v.probeSpec ? v.probeSpec.alphaMrad : 14,
        voltageKv: v.probeSpec ? v.probeSpec.voltageKv : v.keV,
      })}
  >
    回第四篇查看束斑像差成因 ↗
  </a>{/if}
<small>
  点入射统计 · {v.fromTilt ? '已从倾斜切至正入射 · ' : ''}圆盘靶上的均匀材料核近似。CNR
  取采样前横截线峰值，不能单独判定双峰可分。束流与束斑独立可调。
</small>
