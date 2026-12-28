<script lang="ts">
  import { onMount } from 'svelte';
  import { chapter, take, transfer } from '../../stores/experiment-transfer';
  import { field } from '../../physics/detector-response';
  import { capture, mapGray } from '../../physics/counting-statistics';
  import { width, height, defaultProbe } from '../../data/teaching-samples/atlas01';
  import { spectrum, plane } from '../../physics/imaging/fourier';
  import { diagnose, diagnostic, measure, profile } from '../../physics/imaging/metrology';
  import { compute } from './compute';
  import { selected } from './selected';
  import { listen, restore, save } from '../ch05/shared';
  import View from './View.svelte';
  import Curve from './Curve.svelte';
  export let lab: HTMLElement;
  const initial = {
    ...diagnostic,
    fromCount: false,pA:50,ripple:0,
    dwell: 1,
    frames: 1,
    probe: defaultProbe,
    probeLabel: '',
  };
  const carry = take<typeof initial>('metrology');
  let v = carry ? { ...initial, ...carry } : restore('6-metrology', initial);
  let data: ReturnType<typeof diagnose> | undefined,
    engine: ReturnType<typeof compute<'diagnose'>> | undefined;
  let x = 64,
    y = 64,
    angle = 0,
    band = 2,
    frequency = 8,
    imported = false;
  const names = ['失焦', '像散', '欠采样', '漂移', '低 SNR', '空放大'];
  function fromCounting() {
    const source = field(false).se;
    const raw = capture(source, v.dwell, v.frames, v.seed,v.pA,v.ripple),
      mapped = mapGray(raw, v.gain, v.offset);
    const x0 = Math.max(0, Math.min(width - 128, (v.probe % width) - 64)),
      y0 = Math.max(0, Math.min(height - 128, Math.floor(v.probe / width) - 64));
    x = (v.probe % width) - x0;
    y = Math.floor(v.probe / width) - y0;
    const image = plane(128).map(
      (_, i) => mapped.gray[x0 + (i % 128) + (y0 + Math.floor(i / 128)) * width] / 255,
    );
    return { image, pitch: 50, ...spectrum(image) };
  }
  function choose(i: number) {
    imported = false;
    x = y = 64;
    angle = 0;
    v = { ...initial, effect: i, focus: i === 0 ? 1.4 : i === 1 ? 1 : 0, noise: i === 4 ? 4 : 0 };
  }
  function preset(a: string) {
    choose(0);
    v.focus = 0;
    if (a === 'inspect' && selected) {
      engine?.reset();
      imported = true;
      const { pitch, image, index } = selected;
      if (index !== undefined) {
        x = index % 128;
        y = Math.floor(index / 128);
      }
      data = { pitch, image, ...spectrum(image) };
    } else if (a === 'astig') choose(1);
    else if (a === 'edge') v.edge = true;
  }
  onMount(() => {
    lab.classList.add('ready');
    engine = compute(lab, 'diagnose', (d) => {
      if (!imported && !v.fromCount) data = d;
    });
    const stop = listen(lab, preset);
    return () => {
      stop();
      engine?.destroy();
    };
  });
  $: save('6-metrology', v);
  $: if (!imported && engine) {
    if (v.fromCount) data = fromCounting();
    else engine.request(v);
  }
  $: c = Math.cos((angle * Math.PI) / 180) * 16;
  $: s = Math.sin((angle * Math.PI) / 180) * 16;
  $: line = data && profile(data.image, x, y, angle, band);
  $: result = data && line && (imported || v.effect !== 2) && measure(line, data.pitch);
  $: spec = data?.power.map((p) => Math.log1p(1000 * p) / 12);
  $: radial = data?.radial.map((p) => Math.log1p(1000 * p) / 12);
  $: f = data ? frequency / (128 * data.pitch) : 0;
</script>

<div class="row">
  {#each names as name, i}<button
      aria-pressed={!v.edge && !imported && !v.fromCount && !v.probeSpec && v.effect === i}
      on:click={() => choose(i)}
    >
      {name}
    </button>{/each}
  <button aria-pressed={v.edge} on:click={() => preset('edge')}>理想边缘</button>
  <button on:click={() => preset('clean')}>恢复原例</button>
</div>
{#if imported || v.fromCount}
  <div class="hint">
    {imported
      ? '扫描站 · ' + selected?.label + ' 合成帧'
      : '第五篇样品 01 · 按原始种子与增益复现 128² 局部灰度'}
  </div>
{:else}
  {#if v.probeSpec}
    <div class="hint">
      沿用第四篇像差束斑 · {v.probeLabel || '自定义像差核'}（拖动离焦可继续穿焦观察并测任意方向锐度）
      <button on:click={() => choose(0)}>切回第六篇内置指纹</button>
    </div>
  {/if}
  <div class="row">
    <label>
      {v.probeSpec ? '附加离焦' : '离焦量'}<input type="range" min="-3" max="3" step=".1" bind:value={v.focus} />{v.probeSpec
        ? Math.round(v.focus * 250) + ' nm'
        : v.focus + ' nm'}
    </label>
    {#if !v.probeSpec && [1, 2, 3].includes(v.effect)}<label>
        强度<input type="range" min=".1" max="2" step=".1" bind:value={v.amount} />{v.amount}
      </label>{/if}
    <label>
      计数噪声<input type="range" min="0" max="5" step=".25" bind:value={v.noise} />{v.noise
        ? (100 / v.noise ** 2).toFixed(1) + ' e⁻ 满量程'
        : '旁路'}
    </label>
    <button on:click={() => v.seed++}>换噪声样本</button>
  </div>{/if}
{#if data && spec && radial}
  <div class="sheet">
    <div class="pair">
      <View
        data={data.image}
        label="拖动测量线中心"
        span={128 * data.pitch}
        pick={(a, b) => {
          x = Math.round(a * 127);
          y = Math.round(b * 127);
        }}
      >
        <svg viewBox="0 0 128 128">
          <line
            x1={x - c + 0.5}
            x2={x + c + 0.5}
            y1={y - s + 0.5}
            y2={y + s + 0.5}
            stroke="#ffb675"
            stroke-width=".7"
          />
          <circle cx={x + 0.5} cy={y + 0.5} r="1" fill="#ffb675" />
        </svg>
      </View>
      <View
        data={spec}
        label="FFT · 对数功率"
        span={0}
        pick={(a, b) =>
          (frequency = Math.max(1, Math.min(64, Math.round(128 * Math.hypot(a - 0.5, b - 0.5)))))}
      >
        <svg viewBox="0 0 128 128">
          <circle
            cx="64.5"
            cy="64.5"
            r={frequency}
            stroke="#65c5b7"
            fill="none"
            stroke-width=".5"
          /><circle
            cx="64"
            cy="64"
            r="63.5"
            stroke="#aaa"
            fill="none"
            stroke-width=".6"
            stroke-dasharray="2 2"
          />
        </svg>
      </View>
    </div>
    <div class="pair">
      <div>
        {#if line}<Curve
            lines={[line]}
            labels={['截线灰度 · ' + 32 * data.pitch + ' nm']}
            dots
            crossings={result ? [result.a / 32, result.b / 32] : []}
          />{:else}<small>截线超出视野</small>{/if}
      </div>
      <div>
        <Curve lines={[radial]} labels={['径向平均功率 · 对数显示']} crossings={[frequency / 64]} />
      </div>
    </div>
  </div>
  <div class="readout">
    <span>
      {result
        ? 'Δx₂₅–₇₅ = ' + result.width.toFixed(2) + ' nm'
        : '无法可靠测宽 · 检查平台、截断、交点与采样'}
    </span>
    {#if !imported && v.effect === 2}<span>
        原始点间距 {Math.round(2 + v.amount * 3) * 0.5} nm · 频谱含重复显示的方格
      </span>{/if}{#if result}<span>
        平台 {result.lo.toFixed(2)} → {result.hi.toFixed(2)} · 跨 {(result.b - result.a).toFixed(2)} 格
      </span>{/if}<span>{+f.toPrecision(4)} nm⁻¹ ↔ {(1 / f).toFixed(2)} nm</span><span>
      Nyquist {+0.5 / data.pitch} nm⁻¹
    </span>
  </div>
  <div class="row">
    <label>方向<input type="range" min="-90" max="90" bind:value={angle} />{angle}°</label>
    <label>
      条带<select bind:value={band}>
        {#each [0, 1, 2, 4] as k}<option value={k}>{2 * k + 1} 行</option>{/each}
      </select>
    </label>
    <label>频率探针<input type="range" min="1" max="64" bind:value={frequency} /></label>
  </div>
  <div class="row">
    <label>中心 X<input type="range" min="0" max="127" bind:value={x} />{x}</label><label>
      Y<input type="range" min="0" max="127" bind:value={y} />{y}
    </label>
  </div>
  {#if !imported && !v.fromCount && (v.probeSpec || v.effect === 0 || v.effect === 1 || v.effect === 5)}
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch06-metrology-lab"
      href={chapter(4, 'spot')}
      on:click={() => {
        if (v.probeSpec) {
          transfer('spot', {
            fromCh06: `测量站（${v.probeLabel || '第四篇束斑'}）`,
            defocusNm: Math.round(v.probeSpec.defocusNm + v.focus * 250),
            astigNm: Math.round(v.probeSpec.astigNm),
            astigAngleDeg: Math.round(v.probeSpec.astigAngleDeg),
            alphaMrad: v.probeSpec.alphaMrad,
            voltageKv: v.probeSpec.voltageKv,
          });
        } else if (v.effect === 1) {
          transfer('spot', {
            fromCh06: `像散指纹（强度 ${v.amount}，离焦 ${v.focus}）`,
            preset: 'astig',
            astigNm: Math.round(500 * v.amount),
            astigAngleDeg: 0,
            defocusNm: Math.round(v.focus * 260),
            alphaMrad: 10,
            voltageKv: 10,
          });
        } else if (v.effect === 5) {
          transfer('spot', {
            fromCh06: '空放大指纹（4.5 nm 粗物理束斑，需回镜筒压小像差）',
            preset: 'empty',
            defocusNm: 0,
            astigNm: 0,
            alphaMrad: 12,
            voltageKv: 1.5,
          });
        } else {
          transfer('spot', {
            fromCh06: `失焦指纹（离焦 ${v.focus} nm 等效展宽）`,
            preset: 'spherical',
            defocusNm: Math.round(v.focus * 260),
            astigNm: 0,
            alphaMrad: 12,
            voltageKv: 10,
          });
        }
      }}
    >
      追溯此模糊的电子光学成因（第四篇）↗
    </a>
  {/if}
{:else}<div style="min-height:320px">正在计算二维频谱…</div>{/if}
<small>
  试着给失焦图增加噪声，观察高频功率。频谱变亮不能证明细节恢复。离焦量为模型中的等效展宽参数，像散模式下穿焦可反转长轴。
</small>
