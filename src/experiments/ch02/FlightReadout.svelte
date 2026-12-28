<script lang="ts">
  import { frameCount, type flight } from './gun-flight';
  import type { GunId } from '../../physics/aberration/optical-model';
  export let model: ReturnType<typeof flight>;
  export let index: number;
  export let gun: GunId;
  export let compare: boolean;
  $: energy=model.frames[index].rays[0].energy;
  $: max=model.blocked?.0002:model.hot?10.001:20;
  $: chart=model.frames.map((f,i)=>[7+136*i/frameCount,79-69*f.rays[0].energy/max]);
  $: desc=model.blocked
    ? '杯口前的势垒使这组电子折返，阳极下方没有出射束。'
    : index<48 ? ({
      tungsten:'热电子离开 V 形钨丝，杯口让阳极场伸入发射区。',
      lab6:'热电子从晶体端面逸出，进入控制杯与阳极的电场。',
      schottky:'加热尖端，强场降低表面势垒。抑制极限制杆部发射。',
      'cold-feg':'针尖强场使势垒变薄，电子可经隧穿逸出。'
    })[gun] : model.hot ? (index<95?'杯极负偏压改变束线方向。注意束线在孔后的交叉。':
      index<220?'越过杯口，电子在阳极场中加速，束线交叉后再张开。':'穿过阳极孔，进入下游镜筒。')
      : index<97?'针尖到引出极的电势升高 4 kV，先获得 4 keV。':
        compare?'阳极电势低于引出极，电子减速，出枪时剩 1 keV。':'阳极电势高于引出极，电子继续加速至 20 keV。';
</script>
<div class="readout-gun">
  <div class="diag">
    <small>{model.blocked?'近轴动能':'代表电子动能'}</small>
    <strong>{energy<1 ? (energy*1000).toFixed(energy<.001 ? 2 : 0)+' eV' : energy.toFixed(2)+' keV'}</strong>
    <svg viewBox="0 0 150 99" aria-label="动能随演示进度的变化" role="img">
      <path d="M7 9V79H143" stroke="currentColor" opacity=".48" fill="none"/>
      {#if !model.hot}
        <path d="M7 65.2H143" stroke="currentColor" stroke-dasharray="2 3" opacity=".56"/>
        <text x="8" y="57">4 keV</text>
      {/if}
      <line x1={chart[index][0]} x2={chart[index][0]} y1="9" y2="79" stroke="var(--accent)" stroke-dasharray="2 3"/>
      <polyline points={chart.join(' ')} stroke="var(--teal)" stroke-width="1.8" fill="none"/>
      <circle cx={chart[index][0]} cy={chart[index][1]} r="3.5" fill="var(--accent)" />
      <text x="7" y="94">发射</text><text x="144" y="94" text-anchor="end">{model.blocked?'返回':'出枪'}</text>
    </svg>
  </div>
  <div>
    {#if model.blocked}
      <b>运动 {index===model.peak?'转向':index<model.peak?'↓':'↑'}　受力 ↑</b>
    {:else if !model.hot && index<209}
      <b>运动 ↓　受力 {index<96?'↓':compare?'↑':'↓'}</b>
    {:else if index>=222}
      <b>穿过阳极 · 出枪</b>
    {/if}
    <p>{desc}</p>
  </div>
</div>
<style>
 .readout-gun{display:grid;gap:12px;width:100%;color:var(--dim)}
 strong{white-space:nowrap;display:block;color:var(--teal);font:600 clamp(16px,3cqw,25px) Georgia,serif;font-variant-numeric:tabular-nums}
 svg{display:block;width:100%;margin-top:8px}
 text{fill:currentColor;font:11px var(--sans)}
 .readout-gun b{display:block;font:600 13px/1.7 var(--sans);color:var(--accent);margin-bottom:6px}
 .readout-gun p{margin:0;font:13px/1.7 var(--sans);color:var(--ink)}
 @container(max-width:560px){.readout-gun{grid-template-columns:42% 1fr;align-items:center}.diag svg{margin:0;max-height:74px}}
</style>
