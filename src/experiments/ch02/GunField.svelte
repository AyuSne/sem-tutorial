<script lang="ts">
 import { onMount } from 'svelte';
 import { fieldMap, directions, type Layer } from './field-map';
 import { fieldScene } from './field-scene';
 import type { GunId } from '../../physics/aberration/optical-model';
 import {thermal} from '../../physics/source';
 export let gun:GunId;
 export let compare:boolean;
 export let initial:Layer;
 let host:HTMLDivElement;
 let stage:ReturnType<typeof fieldScene>|undefined;
 let overlay:ReturnType<ReturnType<typeof fieldScene>['draw']>;
 let arrows=true;
 let zoom=Number(initial==='source'||initial==='guard'),raf=0;
 let r=0;
 function approach(close:boolean){
   cancelAnimationFrame(raf);
   const from=zoom, to=Number(close);
   if(from===to || !stage || matchMedia('(prefers-reduced-motion: reduce)').matches){zoom=to;return}
   const start=performance.now();
   function frame(now:number){
     const t=Math.min(1,(now-start)/530);
     zoom=from+(to-from)*t*t*(3-2*t);
     if(t<1)raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);
 }
 $: approach(near);

 let failed=false, pitch=12,near=false,z=1.2,part:Layer|undefined;
 $: map=fieldMap(gun,compare);
 $: hot=thermal(gun);
 function choose(id:Layer,heat=hot){
   part=id; r=0;
   near=id==='guard'||id==='source';
   pitch=near?4:12;
   z=id==='source'||id==='guard'?(heat?.025:.85):id==='extractor'?1.15:2.25;
 }
 $: choose(initial,hot);
 $: vectors=directions(map,near);
 $: reading=map.vector(r,z);
 $: angle=Math.atan2(reading.ez*Math.cos(pitch*Math.PI/180),reading.er)*180/Math.PI-90;
 $: bearing=['↓','↙','←','↖','↑','↗','→','↘'];
 $: direction=((Math.round(angle/45)%8)+8)%8;
 $: start=hot?0:.75;
 $: span=near?(hot?.7:1):3.35-start;
 $: limits=near && hot?[-400,2000]:near?[-500,8000]:[-500,hot?10000:20000];
 $: plotY=(v:number)=>66-(v-limits[0])*58/(limits[1]-limits[0]);
 $: trace=Array.from({length:121},(_,i)=>[8+i*1.1,plotY(map.sample(r,start+span*i/120))].join(',')).join(' ');
 $: tx=8+132*(z-start)/span;
 $: down=reading.ez<0;
 $: if(stage)overlay=stage.draw(map,z,zoom,pitch,part);
 function refresh(){overlay=stage?.draw(map,z,zoom,pitch,part)}
 onMount(()=>{
   zoom=Number(near);
   try{stage=fieldScene(host,refresh,()=>failed=true)}catch{failed=true}
   const ro=new ResizeObserver(refresh);
   ro.observe(host);
   return ()=>{cancelAnimationFrame(raf);ro.disconnect();stage?.destroy()};
 });
 function move(value:number,radius=r){
   r=Math.max(-.25,Math.min(.25,radius));
   z=value;
   part=undefined;
   if(near && z>(hot?.62:1.58))near=false;
 }
 function drag(event:PointerEvent){
   if(!overlay)return;
   const {unit,probe}=overlay;
   const dz=(event.clientY-host.getBoundingClientRect().top-probe)/(unit*Math.cos(pitch*Math.PI/180));
   move(Math.min(3.35,Math.max(hot?.025:.775,Math.round((z+dz)*40)/40)),Math.round((event.clientX-host.getBoundingClientRect().left-overlay.mid)*40/unit)/40);
 }
 const format=(v:number)=>Math.abs(v)>=1000?(v/1000).toFixed(2)+' kV':Math.round(v)+' V';
</script>
<div class="field-view">
  <div class="volume" role="img" aria-label="等势面，拖动探针比较不同位置的电场" bind:this={host}
    on:pointerdown={e=>{host.setPointerCapture(e.pointerId);drag(e)}}
    on:pointermove={e=>{if(host.hasPointerCapture(e.pointerId))drag(e)}}>
    {#if failed}<p>当前设备无法显示立体电场，可移动探针查看轴上电势。</p>
    {:else if overlay}
      {@const cx=overlay.mid}
      {@const y=overlay.probe}
      {@const sx=cx+r*overlay.unit}
      <svg aria-hidden="true" width="100%" height="100%">
        {#if arrows}
        {#each vectors as vec}
          {@const a=pitch*Math.PI/180}
          {@const ax=cx+vec.r*overlay.unit}
          {@const ay=y+(vec.z-z)*overlay.unit*Math.cos(a)}
          {#if ax>10 && ax<overlay.w-10 && ay>8 && ay<overlay.h-8 && Math.hypot(ax-sx,ay-y)>27}
            <g transform={'translate('+ax+','+ay+') rotate('+Math.atan2(vec.dy*Math.cos(a),vec.dx)*180/Math.PI+')'} fill="none" stroke-linecap="round">
              <path d="M-7 0H7M3 -3.5L7 0L3 3.5" stroke="var(--bg)" stroke-width="3.5" opacity=".8"/>
              <path d="M-7 0H7M3 -3.5L7 0L3 3.5" stroke="var(--teal)" stroke-width="1.4"/>
            </g>
          {/if}
        {/each}
      {/if}
      {#each overlay.labels as t}
          {@const left=t.id==='guard'||t.id==='anode'}
          {@const x=left?10:overlay.w-10}
          {@const dy=t.id==='guard'?24:t.id==='source'?-26:t.id==='extractor'?14:0}
          {@const labelY=Math.max(25,Math.min(overlay.h-8,t.y+dy))}
          <path d={'M'+t.x+' '+t.y+'L'+(t.x+x)/2+' '+labelY+'H'+x} stroke="currentColor" opacity=".65" fill="none"/>
          <text x={x} y={labelY-5} text-anchor={left?'start':'end'}>{t.name} {format(t.volts)}</text>
        {/each}
        {#if r!==0}<path d={'M'+cx+' '+y+'H'+sx} stroke="var(--dim)" stroke-dasharray="2 2"/>{/if}
        <g transform={'translate('+sx+','+y+') rotate('+angle+')'}>
          {#each [1,-1] as side}
            <!-- +Y 经旋转后沿电场方向，负电荷的受力反向。 -->
            <g transform={'translate('+side*15+',0) scale(1,'+side+')'} stroke={side===1?'var(--teal)':'var(--accent)'} fill="none" stroke-width="2.6">
              <path d="M0 -12V15M-5 8L0 16L5 8" stroke="var(--bg)" stroke-width="5"/>
              <path class="probe-arrow" d="M0 -12V15M-5 8L0 16L5 8"/>
            </g>
          {/each}
          <circle r="7" fill="var(--bg)" stroke="var(--accent)" stroke-width="2"/>
          <path d="M-3 0H3" stroke="var(--accent)" stroke-width="1.6"/>
        </g>
      </svg>
    {/if}
  </div>
  <div class="probe-summary">
    <div>
      <small>{r===0?'轴上':'偏轴'}探针 · 电势</small>
      <strong>{format(reading.v)}</strong>
      <svg class="profile" role="img" aria-label="沿探针所在纵线的电势变化" viewBox="0 0 148 88">
        <path d={'M8 6V'+plotY(0)+'H140'} stroke="currentColor" opacity=".45" fill="none"/>
        <polyline points={trace} fill="none" stroke="var(--teal)" stroke-width="1.8"/>
        <line x1={tx} x2={tx} y1="6" y2="66" stroke="var(--accent)" stroke-dasharray="3 3"/>
        <circle cx={tx} cy={plotY(reading.v)} r="3.7" fill="var(--accent)"/>
        <text x="7" y="82">{hot?'阴极':'针尖'}</text>
        <text x="141" y="82" text-anchor="end">{near?'孔后':'出口'} →</text>
      </svg>
      <span class="ef">电场 E　{bearing[direction]}</span>
      <span class="force">电子受力　{bearing[(direction+4)%8]}</span>
    </div>
    <p><b>电子带负电，受力与电场相反。</b>{#if r!==0}
       {Math.abs(reading.er)<Math.abs(reading.ez)*.03?'这里的力几乎平行于枪轴。':reading.er*r>0?'横向力指向轴心，电子趋向会聚。':'横向力指向外侧，电子趋向发散。'}拖动探针，沿孔边比较方向。
      {:else if part==='source' && hot}
       阴极供给热电子。它是 0 V 参考面，探针在表面外侧。
      {:else if part==='guard' && !hot}
       负偏压抑制杆部的杂散热发射。针尖伸出抑制极，正对下方引出孔。
      {:else if z<.12 && hot}
       {down?'阳极场穿过杯孔，近轴电子受到向下的力。切换 −500 V 试试。':'杯极更负，阴极前的力已反向。刚逸出的慢电子会被推回。'}
      {:else if !hot && z<1.45}
       引出极相对针尖为正。针尖附近等势面弯曲，近轴电子受力向下。
      {:else if !hot && !down}
       电子还在向下飞，力却向上。它会减速，不一定折返。
      {:else if hot && !down}
       此处电势沿出口方向降低，电子受力指回阴极。
      {:else}
       电势沿出口方向升高，向下运动的电子获得动能。
      {/if}</p>
  </div>
</div>
<div class="row electrodes">
  {#each map.metals as t}
    <button aria-pressed={part===t.id} on:click={()=>choose(t.id)}>{t.name}</button>
  {/each}
  <button on:click={()=>move(z,r===0?.225:0)}>{r===0?'偏轴':'回轴'}</button>
  <button aria-pressed={arrows} on:click={()=>arrows=!arrows}>场方向</button>
  <button aria-pressed={!near} on:click={()=>{near=false;pitch=12}}>全枪</button>
  <button aria-pressed={pitch===0} on:click={()=>pitch=pitch===0?12:0}>{pitch===0?'立体':'纵剖'}</button>
</div>
<div class="row adjust">
  <label>沿轴移动<input aria-label="轴上探针" type="range" min={hot?.025:.775} max="3.35" step=".025" value={z} on:input={e=>move(+e.currentTarget.value)}/></label>
  <label>俯仰<input type="range" min="-24" max="24" step="1" bind:value={pitch}/></label>
  <button aria-pressed={!compare} on:click={()=>compare=false}>{hot?'杯极 −200 V':'阳极 20 kV'}</button>
  <button aria-pressed={compare} on:click={()=>compare=true}>{hot?'杯极 −500 V':'阳极 1 kV'}</button>
</div>
<small class="note">拖动探针。青箭头指电场，铜箭头指电子受力。等势面青正、铜负，间隔不等。阴极为零，出口在下。{hot?'热枪为等效平面阴极。':'轴对称示意，孔内电势与电极值可不同。'}</small>
<style>
 .field-view{display:grid;grid-template-columns:minmax(0,1fr) 26%;background:#f3f4ed}
 :global(body.night) .field-view{background:#162328}
 .volume{position:relative;overflow:hidden;height:clamp(360px,57cqw,470px);touch-action:none;cursor:crosshair}
 .volume svg,.volume :global(canvas){position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 .volume svg{z-index:1}
 text{font:12px var(--sans);fill:var(--ink);stroke:var(--bg);stroke-width:4px;paint-order:stroke}
 .probe-summary{padding:14px;display:flex;flex-direction:column;justify-content:center;border-left:1px solid var(--rule);font-size:14px}
 .probe-summary b{display:block;color:var(--ink);font-weight:550;margin-bottom:5px}
 .profile{display:block;width:100%;max-height:96px;margin:6px 0}
 .profile text{font-size:11px;stroke:none;fill:currentColor}
 .probe-summary span,.probe-summary strong{display:block;font-variant-numeric:tabular-nums;white-space:nowrap}
 .probe-summary strong{font:600 clamp(18px,3cqw,26px) Georgia,serif;margin:4px 0 14px}
 .probe-summary p,.note{font:13px/1.7 var(--sans);margin:14px 0 0;color:var(--dim)}
 .ef{color:var(--teal)}.force{color:var(--accent)}
 .adjust,.electrodes{font-size:14px}
 .row.electrodes,.row.adjust{margin:3px 0;gap:4px 10px}
 .row.electrodes button,.row.adjust button{padding:3px}
 .row.electrodes button[aria-pressed=true],.row.adjust button[aria-pressed=true]{text-decoration:none}
 .note{display:block;margin:4px 0}
 .adjust input{width:clamp(75px,14cqw,145px)}
 @container(max-width:560px){
 .field-view{grid-template-columns:1fr}.volume{height:325px}
 .probe-summary{display:grid;grid-template-columns:42% 1fr;gap:8px;border:0;border-top:1px solid var(--rule);padding:10px}
 .row.electrodes,.row.adjust{gap:2px 6px}.row.electrodes{display:grid;grid-template-columns:repeat(4,1fr)}.row.adjust{display:grid;grid-template-columns:1fr 1fr}
 .adjust label input{width:46%;min-width:40px;flex:1}
 .profile{max-height:50px;margin:0}.probe-summary p{margin:0}.probe-summary strong{margin:0 0 3px}
 .electrodes,.adjust{font-size:13px;gap:3px 6px}
 }
</style>
