<script lang="ts">
  import type {GunId} from '../../physics/aberration/optical-model';
  import {sources} from '../../physics/source';
  import {surfaceModel,baseline} from './surface-emission';
  export let gun:GunId;
  export let progress:number;
  export let interactive=false;
  export let value:number;
  export let m: ReturnType<typeof surfaceModel>;
  $: energy=m.cold?0:m.wall.peak+.2;
  $: y=(v:number)=>222-32*v;
  $: x=(nm:number)=>130+nm*245/m.span;
  $: path=m.points.map(([r,v])=>[x(r),y(v)].join(',')).join(' ');
  $: split=m.cold?x(m.wall.right):130;
  $: traversed=Math.min(1,progress*1.16);
  $: wave=m.cold ? Array.from({length:95},(_,i)=>{
    const f=i/94;
    return [130+f*(split-130),y(0)-22*Math.exp(-m.wall.action(f)*.5)].join(',');
  }).join(' ') : '';

  $: fraction=Math.max(0,Math.min(1,(progress-.57)/.38));
</script>
<div class="surface">
  <div class="title"><strong>{m.cold?'冷场 · 隧穿':m.schottky?'肖特基 · 降低势垒':'热发射 · 越过势垒'}</strong><span>{sources[gun].tip}　{m.temperature} K</span></div>
  <svg class="energy" viewBox="0 0 400 286" role="img" aria-label="表面能量图，横向为离开阴极的距离，纵向为电子势能">
    <path fill="currentColor" opacity=".065" d="M26 18H130V250H26Z"/>
    <text x="31" y="14">金属内</text><text x="141" y="14">真空</text>
    <path d="M26 250H383M130 18V250" stroke="currentColor" opacity=".48"/>
    <path d="M26 222H380" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/>
    <text x="32" y="239">费米能级</text>
    <text x="130" y="270" text-anchor="middle">表面</text>
    <text x="373" y="270" text-anchor="end">距离　{m.span} nm</text>
    <path d={'M130 '+y(m.phi)+'H376'} stroke="currentColor" stroke-dasharray="4 4" opacity=".55"/>
    <text x="372" y={y(m.phi)-16} text-anchor="end">{m.hot?'功函数':'无场参考'} {m.phi} eV</text>
    {#if m.cold}
      <path d={'M130 222V'+y(m.phi)+'L'+split+' 222Z'} fill="var(--teal)" opacity=".17"/>
      <polyline points={wave} stroke="var(--accent)" fill="none" stroke-width="2" opacity={Math.min(1,progress*2)}/>
      <path d={'M130 185H'+split+'m0 -4v8M130 181v8'} stroke="var(--accent)" stroke-width="1.4"/>
      <text x={Math.min(split+15,310)} y="181" text-anchor="start">{m.wall.width.toFixed(2)} nm</text>
      <text x="371" y="106" text-anchor="end">势垒内波幅衰减</text>
      <path d="M40 222H128" stroke="var(--accent)" stroke-width="2"/>
      {#if progress<.42}
        <circle cx={40+progress/.42*87} cy="222" r="5" fill="var(--accent)"/>
      {/if}
      <g opacity={fraction}>
        <path d={'M'+split+' 222H376'} stroke="var(--accent)" stroke-dasharray="2 4"/>
        <circle cx={split+(374-split)*fraction} cy="222" r="5" fill="var(--accent)"/>
      </g>
    {:else}
      {#if m.schottky}
        <path d={'M190 '+y(m.phi)+'v'+m.wall.lowering*32} stroke="var(--teal)" stroke-width="2"/>
      {/if}
      <path d={'M40 '+y(energy)+'H373'} stroke="var(--accent)" stroke-dasharray="4 3" stroke-width="1.5"/>
      <circle cx={40+traversed*330} cy={y(energy)} r="5.3" fill="var(--accent)" stroke="var(--bg)" stroke-width="1.5"/>
      <text x="40" y="217" class="low">能量不足</text>
      {#each [.36,.47,.58,.69,.8] as e,i}
        <circle cx={75+Math.cos(progress*7+i*1.3)*36} cy={y(m.wall.peak*e)} r="3" fill="var(--dim)" opacity=".55"/>
      {/each}
      <text x="367" y="207" text-anchor="end">高能电子越过势垒</text>
    {/if}
    <polyline points={'130,246 '+path} fill="none" stroke="var(--teal)" stroke-width="2.3"/>
    <text x="31" y="37">能量 ↑</text>
    <text x="145" y="35" class="key">势垒</text>
    <path d="M180 31H207" stroke="var(--teal)" stroke-width="2.5"/>
    <text x="226" y="35">{m.cold?'电子能量':'高能电子'}</text>
    <path d="M292 31H324" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 2"/>
  </svg>
  {#if interactive}
    <label>{m.hot?'加热': '局部场强'}
      <input aria-label={m.hot?'加热温度':'表面局部场强'} type="range" min={m.hot?baseline(gun)-300:m.cold?1.5:.05} max={m.hot?baseline(gun)+200:m.cold?5:.5} step={m.hot?25:m.cold?.1:.01} bind:value/>
      <output>{value} {m.hot?'K':'V/nm'}</output>
    </label>
  {/if}
</div>
<style>
  .surface{display:flex;flex-direction:column;justify-content:center;align-items:center;position:absolute;inset:0;color:var(--ink);background:#f5f4ed;z-index:3}
  :global(body.night) .surface{background:#1b2225}
  .title{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1px 8px;width:92%;align-items:baseline}
  .title span{font-size:12px;color:var(--dim)}
  .surface .energy{position:static;display:block;width:96%;height:auto;max-height:73%;inset:auto}
  text{font:13px var(--sans);fill:currentColor}
  label{font-size:13px;width:94%;justify-content:center}
  label input{flex:1;min-width:44px}
  @container(max-width:520px){.title{font-size:13px}.title span{font-size:11px}.surface .energy{max-height:68%}text{font-size:14px}}
</style>
