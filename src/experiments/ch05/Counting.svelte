<script lang="ts">
  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import { onMount } from 'svelte';
  import { defaultProbe, point } from '../../data/teaching-samples/atlas01';
  import { field } from '../../physics/detector-response';
  import { capture, mapGray, emissionFactor } from '../../physics/counting-statistics';
  import { restore, save, listen, jump } from './shared';
  import Micro from './Micro.svelte';
  export let lab: HTMLElement;
  const initial = { pA:50,ripple:0,gun:'',voltageKv:10,alphaMrad:5,dwell: 1, frames: 1, seed: 501, gain: 1, offset: 0, probe: defaultProbe };
  const incoming = take<typeof initial>('counting');
  const state = incoming ? { ...initial, ...incoming } : restore('counting', initial),
    source = field(false).se;
  let { pA,ripple,gun,voltageKv,alphaMrad,dwell, frames, seed, gain, offset, probe } = state;
  $: raw = capture(source, dwell, frames, seed,pA,ripple);
  $: mapped = mapGray(raw, gain, offset);
  $: lambda = raw.scale * source[probe]*Array.from({length:frames},(_,frame)=>emissionFactor((frame*source.length+probe+.5)*dwell/frames,ripple)).reduce((sum,item)=>sum+item,0)/frames;
  $: p = point(probe);
  $: save('counting', { pA,ripple,gun,voltageKv,alphaMrad,dwell, frames, seed, gain, offset, probe });
  function reset() {
    ({ pA,ripple,gun,voltageKv,alphaMrad,dwell, frames, seed, gain, offset, probe } = initial);
  }
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, (a) => {
      if (a === 'four') {
        reset();
        dwell = 4;
      }
      if (a === 'clip') {
        gain = 2.6;
        offset = -125;
      }
      if (a.startsWith('pixel:')) probe = +a.split(':')[1];
    });
  });
  function histogram(bins: Uint32Array) {
    const max = Math.max(...bins);
    return Array.from(bins, (n, i) => 'M' + i + ' 150V' + (150 - 130 * Math.sqrt(n / max))).join('');
  }
</script>

{#if gun}<div class="row"><a data-cross-chapter-link data-origin-anchor="ch05-counting-lab" href={chapter(2,'compare')} on:click={()=>transfer('compare',{gun,currentPa:pA,voltageKv,alphaMrad,dwell,mode:0,ripple,detail:ripple?'flash':''})}>追溯电子源 ↗</a><small>入射 {voltageKv} keV　参考半角 {alphaMrad} mrad　波动 ±{ripple}%　固定 SE 响应</small></div>{/if}
<div class="row">
  <label>探针电流<input type="range" min="1" max="100" step="any" bind:value={pA}/>{+pA.toPrecision(4)} pA</label>
  <label>
    总驻留 <input type="range" min=".1" max="32" step=".1" bind:value={dwell} />{dwell.toFixed(1)} μs
  </label>
  <button disabled={dwell > 8} on:click={() => (dwell = Math.round(dwell * 40) / 10)}>驻留 ×4</button>
  <button aria-pressed={frames === 4} on:click={() => (frames = frames === 1 ? 4 : 1)}>
    {frames === 1 ? '单帧 → 四帧平均' : '四帧平均 → 单帧'}
  </button>
  <button on:click={() => seed++}>重新采集</button>
</div>
<div class="duo">
  <Micro
    image={mapped.gray}
    bind:probe
    label={'SE · ' + frames + ' 帧 · 每帧 ' + Number((dwell / frames).toFixed(3)) + ' μs / 像素'}
  />
  <div>
    <small>灰度直方图 · 纵轴 √像素数，随峰值缩放</small>
    <svg viewBox="-8 0 272 188" style="display:block;width:100%" aria-label="256 级灰度分布">
      <path d="M0 14V151H256V14 M0 85H256" stroke="var(--rule)" fill="none" />
      <path d={histogram(mapped.bins)} stroke="var(--teal)" fill="none" />
      <path d={'M' + mapped.gray[probe] + ' 10v142'} stroke="var(--accent)" stroke-dasharray="3 2" />
      {#each [0, 64, 128, 192, 255] as g}<text
          x={g}
          y="167"
          font-size="10"
          text-anchor="middle"
          fill="currentColor"
        >
          {g}
        </text>{/each}
    </svg>
  </div>
</div>
<div class="readout">
  <span>{p.id} · {p.material}（{p.x.toFixed(3)}, {p.y.toFixed(3)} µm）</span><span>期望 {lambda.toFixed(1)} e⁻</span><span>
    本次 {raw.counts[probe]} e⁻
  </span><span>理论 SNR {Math.sqrt(lambda).toFixed(2)}</span><span>灰度 {mapped.gray[probe]}</span>
</div>
<button on:click={(event) => jump(event.currentTarget,'transport','origin:'+probe)}>
  追踪此处 {p.material} 的信号来源 ↑
</button>
<div class="row">
  <label>
    增益 <input type="range" min=".1" max="4" step=".05" bind:value={gain} />{gain.toFixed(2)}
  </label>
  <label>偏置 <input type="range" min="-255" max="255" bind:value={offset} />{offset}</label>
  <button
    on:click={() => {
      gain = 1;
      offset = 0;
    }}
  >
    恢复映射
  </button>
  <button on:click={reset}>恢复原例</button>
</div>
<div class="readout">
  暗端截断 {((100 * mapped.dark) / source.length).toFixed(2)}%　亮端截断 {(
    (100 * mapped.light) /
    source.length
  ).toFixed(2)}%
</div>
<div class="hint">
  铜色虚线指向选中像素。调整增益和偏置时保留原始计数。稳定源下驻留 ×4 提高理论 SNR 至两倍，单次计数仍有波动。
</div>

<a
  class="l5-transfer"
  data-cross-chapter-link
  data-origin-anchor="ch05-counting-lab"
  href={chapter(6, 'scan')}
  on:click={() =>
    transfer('scan', {
      pA,ripple,gun,voltageKv,alphaMrad,total: dwell,
      passes: frames,
      seed,
      mode: frames === 1 ? 'slow' : 'frame',
      probe,
    })}
>
  沿用计数条件扫描 ↗
</a>

<a
  class="l5-transfer"
  data-cross-chapter-link
  data-origin-anchor="ch05-counting-lab"
  href={chapter(6, 'metrology')}
  on:click={() => transfer('metrology', { pA,ripple,gain, offset, probe, fromCount: true, dwell, frames, seed })}
>
  检查截断后的边缘 ↗
</a>
