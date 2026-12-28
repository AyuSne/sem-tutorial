<script lang="ts">
  import { replay } from './replay';
  import { mount } from '../../physics/chamber';
  import type { Flight } from '../../physics/collection';
  export let flight: Flight;
  export let seek: (position: number) => void = () => {};
  export let lens: boolean;
  export let phase: number;
  $: end = flight.path.at(-1)!;
  $: hit = flight.result === '击中闪烁体';
  $: moment = replay(phase, flight);
  $: progress = moment.read;
  $: stages = [
    { title: '逸出', position: .18 },
    { title: flight.passed ? '穿网' : flight.result, position: flight.passed ? .18 + .54 * flight.times[flight.path.findIndex(point => point[0] === -mount.grid)] / flight.times.at(-1)! : .72 },
    ...(hit ? [
      { title: '闪烁', position: .72 }, { title: '导光', position: .78 },
      { title: '倍增', position: .88 }, { title: '输出', position: .99 },
    ] : flight.passed ? [{ title: flight.result, position: .72 }] : []),
  ];
  $: active = stages.filter(item => item.position <= phase + .0001).at(-1);
  $: elapsed = moment.travel * flight.times.at(-1)!;
</script>

{#if lens}
  <div class="projection">
    <svg viewBox="-56 -56 112 112" width="108" height="108" role="img" aria-label="沿束放大中心孔及终点">
      <circle r="53" fill="#087a70" opacity=".16"/>
      <circle r={mount.lensBore * 50} fill="var(--bg)" stroke="var(--teal)"/>
      <path d="M-53 0H53 M0 -53V53" stroke="currentColor" opacity=".24"/>
      {#if flight.result !== '样品平面阻挡'}
        <circle cx={50 * end[0]} cy={50 * end[2]} r="3.3" fill="var(--accent)"/>
      {/if}
    </svg>
    <div>沿束看孔口 · 标出首条可达轨迹的终点<br/>
      <small>中心孔半径 0.11 mm，外圈截取至 1.06 mm。<br/>保持原例 WD，比较 20 和 21 mT。</small></div>
  </div>
{:else}
  <div class="timeline" role="group" aria-label="定格选中轨迹的关键步骤">
    {#each stages as step}
      <button class:passed={step.position <= phase + .0001} aria-pressed={step === active}
        on:click={() => seek(step.position)}>{step.title}</button>
    {/each}
    <svg viewBox="0 0 65 32" width="61" height="32" role="img" aria-label={progress >= .78 ? '示意脉冲' : '无输出'}>
      <path d="M1 26H64" stroke="currentColor" opacity=".3"/>
      <path d={progress >= .78 ? 'M1 26H15Q19 25 22 3Q25 26 47 26H64' : 'M1 26H64'}
        fill="none" stroke="var(--teal)" stroke-width="2"/>
    </svg>
  </div>
  <div class="result">{flight.energy === 4 ? 'SE' : 'BSE'} · {flight.result}　{elapsed.toFixed(3)} / {flight.times.at(-1)!.toFixed(3)} ns
    <small>{hit ? '点步骤定格查看' : '此轨迹无闪烁脉冲'}</small>
  </div>
{/if}

<style>
  .projection,.result {display:flex;gap:6px 18px;align-items:center;flex-wrap:wrap;font-size:14px}
  .projection div {flex:1;min-width:135px}
  .timeline {display:flex;align-items:center;gap:4px;margin:6px 0;font-size:13px}
  .timeline button {flex:1;position:relative;white-space:nowrap;padding:3px 0;border:0;border-top:2px solid var(--rule);color:var(--dim)}
  .timeline button.passed {border-color:var(--teal);color:var(--teal)}
  .timeline button[aria-pressed=true] {border-color:var(--accent);color:var(--accent);text-decoration:none;font-weight:600}
  .timeline svg {flex-shrink:0}
  @container (max-width:410px) {.timeline svg {width:40px}}
  .result {color:var(--teal);justify-content:center}
</style>
