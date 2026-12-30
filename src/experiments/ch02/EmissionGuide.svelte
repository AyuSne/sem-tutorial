<script lang="ts">
 import {onMount} from 'svelte';
 import {study,preset} from './barrier-model';
 import {occupancy} from '@/physics/emission';
 import {createBarrierScene,type Tag} from './barrier-scene';
 export let v:ReturnType<typeof preset>;
 let host:HTMLElement;
 let stage:ReturnType<typeof createBarrierScene>|undefined;
 let tags:Tag[]=[],failed=false,close=false,yaw=-19,pitch=13,phase=.31,frame=0,playing=false;
 const y=(e:number)=>194-29*e;
 const x=(f:number)=>97+218*f;
 const fmt=(n:number)=>n>=.01&&n<1000?String(+n.toPrecision(3)):n.toExponential(2);
 const names=['功函数','热发射','肖特基降垒','冷场隧穿'];
 const questions=['为什么电子出不了金属？','升温后，哪一部分电子多了？','同一个电子，加电场后能出去吗？','电子没有翻过墙，怎样到达另一侧？'];
 $: m=study(v);
 $: mode=v.mode;
 $: if(stage)stage.draw(m,phase,yaw,pitch,mode>=2,v.field,close);
 $: curve=m.curve.map((p,i)=>[x(i/300),y(p)].join(',')).join(' ');
 $: peakX=x(m.curve.indexOf(Math.max(...m.curve))/300);
 $: left=x(m.wall.left/m.span);
 $: right=x(m.wall.right/m.span);
 $: energyY=y(m.energy);
 $: tailMax=occupancy(v.phi,Math.max(2800,v.temperature));
 $: reason=mode===0?(m.pass?'法向能量高于真空能级，可以越过表面。':'调高所选电子的法向能量，或降低功函数。看看青点能否越过门槛。'):
 mode===1?`门槛处占据率约为 2800 K 的 ${fmt(m.tail/occupancy(v.phi,2800))} 倍。热发射还要计入温度平方项，合起来约为 ${fmt(m.same)} 倍。升温时，橙色门槛保持不动。`:
 mode===2?(!v.field?'现在没有外场，先打开电场。':!v.mirror?'外场使势垒倾斜。再加上镜像电荷修正，观察峰顶。':'镜像项与外场共同降低峰顶。试着关场，观察同一条能量线。'):
 '电子的法向能量仍为 0 eV。强场使禁阻区变窄，波幅衰减得少，另一侧的透射概率就更高。';
 function stop(){cancelAnimationFrame(frame);playing=false}
 function play(){
  if(playing){stop();return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){phase=phase<.5?.5:phase<1?1:0;return}
  if(phase>.999)phase=0;
  const from=phase,start=performance.now();playing=true;
  function tick(t:number){
   phase=Math.min(1,from+Math.max(0,t-start)/3600);
   if(phase<1)frame=requestAnimationFrame(tick);else stop();
  }
  frame=requestAnimationFrame(tick);
 }
 function rotate(a:number,b:number){
  yaw=Math.max(-68,Math.min(68,yaw+a));pitch=Math.min(52,Math.max(-12,pitch+b));
 }
 function key(e:KeyboardEvent){
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  rotate(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0);
 }
 function reset(next=mode){
  stop();close=false;v=preset(['work','hot','schottky','cold'][next]);phase=.31;yaw=-19;pitch=13;
 }
 onMount(()=>{
  try{stage=createBarrierScene(host,()=>failed=true,t=>tags=t)}catch{failed=true}
  const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()});
  io.observe(host);return ()=>{stop();stage?.destroy();io.disconnect()};
 });
</script>

<div class="em-guide-box">
 <div class="row em-tabs">
  {#each names as name,i}
   <button aria-pressed={mode===i} on:click={()=>reset(i)}>{name}</button>
  {/each}
  <button class="em-reset" on:click={()=>reset()}>恢复原例</button>
 </div>
 <div class="em-question" aria-live="polite">{questions[mode]}</div>
 <div class="em-space" class:failed>
  <div class="em-specimen">
   <!-- svelte-ignore a11y_no_static_element_interactions -->
   <div class="em-view" bind:this={host} on:pointerdown={e=>host.setPointerCapture(e.pointerId)}
    on:pointermove={e=>{if(host.hasPointerCapture(e.pointerId))rotate(-e.movementX*.45,e.movementY*.45)}} on:keydown={key}>
    {#each tags as tag}
     <span style:left={tag.x+'px'} style:top={tag.y+'px'}>{tag.text}</span>
    {/each}
   </div>
   <div class="row em-center">
    <button on:click={()=>{yaw=-19;pitch=13}}>斜视</button>
    <button on:click={()=>{yaw=0;pitch=0}}>正视</button>
    {#if mode>=2}<button aria-pressed={close} on:click={()=>{close=!close;yaw=-14;pitch=10}}>{close?'完整针尖':'放大尖端'}</button>{/if}
    {#if mode!==3}
     <button on:click={play}>{playing?'暂停':phase>=1?'重播':'跟随电子'}</button>
     <input aria-label="电子示意进度" type="range" min="0" max="1" step=".01" value={phase} on:input={e=>{stop();phase=+e.currentTarget.value}}/>
    {/if}
   </div>
  </div>
  <div class="em-reading">
   <svg viewBox="0 0 330 235" role="img" aria-label="费米能级、所选电子法向能量和真空侧势垒">
    <rect x="5" y="23" width="92" height="183" fill="currentColor" opacity=".055"/>
    <text x="9" y="16">能量 / eV</text>{#if mode>=2}<text x="311" y="16" text-anchor="end">真空侧</text>{/if}
    <path d="M97 23V207 M5 194H315" stroke="currentColor" opacity=".48"/>
    <polygon points={'97,194 '+curve+' 315,194'} fill="var(--accent)" opacity=".12"/>
    <polyline points={curve} stroke="var(--accent)" stroke-width="2.4" fill="none"/>
    <path d={`M6 ${y(v.phi)}H315`} stroke="var(--accent)" stroke-dasharray="3 4"/>
    <text x="310" y={mode<2?18:y(v.phi)-13} text-anchor="end" class="copper">{v.field?'零场参考':'真空能级'} {v.phi.toFixed(1)} eV</text>
    {#if mode===3}
     {#if m.transmit}
      <path d={`M${left} 151v8m0 -4H${right}m0 -4v8`} stroke="var(--teal)" fill="none"/>
      <polyline points={m.wave.map((a,i)=>[left+(right-left)*i/120,194-31*a].join(',')).join(' ')} fill="none" stroke="var(--teal)" stroke-width="2"/>
      <text x="310" y="147" text-anchor="end" class="green">宽 {m.wall.width.toFixed(2)} nm</text>
      <path d={`M${right} 194H315`} stroke="var(--teal)" stroke-dasharray="2 4" stroke-width="2"/>
     {/if}
    {:else}
     <path d={`M10 ${energyY}H${m.pass?315:97}`} stroke="var(--teal)" stroke-width="2" stroke-dasharray="5 3"/>
     <circle cx={m.pass?phase<=.4?16+81*phase/.4:97+218*(phase-.4)/.6:16+81*(1-Math.abs(phase*2-1))} cy={energyY} r="4" fill="var(--teal)"/>
     {#if m.wall.lowering}
      <circle cx={peakX} cy={y(m.wall.peak)} r="4" fill="var(--accent)"/>
     {/if}
    {/if}
    <text x="6" y="186">费米能级</text>
    <text x="6" y="210">0 eV</text>
    <text x="97" y="226" text-anchor="middle">表面</text>
    <text x="315" y="226" text-anchor="end">向外距离 {m.span} nm</text>
   </svg>
   {#if mode===1}
    <div class="em-metric">门槛处占据率 <b>{m.tail.toExponential(2)}</b></div>
    <div class="em-metric">热发射 · 同功函数 2800 K <b>× {fmt(m.same)}</b></div>
    <div class="em-tails">
     <small>门槛以上 0.6 eV 内的高能尾部</small>
     <svg viewBox="0 0 296 60" role="img" aria-label="从真空门槛开始的占据率，虚线为 2800 K，实线为当前温度">
      <path d="M5 3V56H291" stroke="var(--rule)" fill="none"/>
      {#each [v.temperature,2800] as t,i}
       <polyline points={Array.from({length:81},(_,j)=>[5+286*j/80,56-51*occupancy(v.phi+.6*j/80,t)/tailMax].join(',')).join(' ')}
        stroke={i?'var(--dim)':'var(--teal)'} stroke-width={i?1.7:3} stroke-dasharray={i?'4 4':'none'} fill="none"/>
      {/each}
      <text x="291" y="12" text-anchor="end">实线 {v.temperature} K</text>
      <text x="291" y="30" text-anchor="end">虚线 2800 K</text>
     </svg>
     <small>两线同尺，按较高峰值放大</small>
    </div>
   {:else if mode===2}
    <div class="em-metric">势垒降低 <b>{m.wall.lowering.toFixed(3)} eV</b></div>
    <div class="em-metric">当前峰顶 <b>{m.wall.peak.toFixed(3)} eV</b></div>
    <div class="em-metric">越垒项 · 相对零场 <b>× {fmt(m.lowered)}</b></div>
   {:else if mode===3}
    <div class="em-metric">费米能级处禁阻宽度 <b>{v.field?m.wall.width.toFixed(2)+' nm':'无限延伸'}</b></div>
    <div class="em-metric">出口相对波幅 <b>{m.transmit?m.wave[m.wave.length-1].toExponential(2):'—'}</b></div>
    <div class="em-metric">WKB 透射指数因子 <b>{m.transmit?m.wall.transmission.toExponential(2):'—'}</b></div>
   {:else}
    <div class="em-metric">功函数 Φ <b>{v.phi.toFixed(1)} eV</b></div>
    <div class="em-metric">电子与门槛的能量差 <b>{(m.energy-m.wall.peak).toFixed(2)} eV</b></div>
   {/if}
   {#if mode!==3}<div class="em-status">所选电子 {m.energy.toFixed(2)} eV · {m.energy===m.wall.peak?'恰在门槛':m.pass?'可以越垒':'未越过门槛'}</div>{/if}
  </div>
 </div>
 <div class="row em-controls">
  {#if mode===0}
   <label>法向能量<input aria-label="所选电子法向能量" type="range" min="0" max="5.5" step=".05" bind:value={v.energy}/><output>{v.energy.toFixed(2)} eV</output></label>
   <button on:click={()=>v.energy=1}>低能电子</button>
   <button on:click={()=>v.energy=4.75}>高能电子</button>
  {:else if mode===1}
   <label>温度<input aria-label="热发射温度" type="range" min="1500" max="3100" step="50" bind:value={v.temperature}/><output>{v.temperature} K</output></label>
   {#each [1800,2800,3000] as t}<button aria-pressed={v.temperature===t} on:click={()=>v.temperature=t}>{t} K</button>{/each}
  {:else}
   <label>局部场<input aria-label="发射局部场" type="range" min={mode===3?1:0} max={mode===3?4:.5} step={mode===3?.1:.01} bind:value={v.field}/><output>{v.field.toFixed(2)} V/nm</output></label>
   {#each mode===3?[1.5,3,4]:[0,.1,.3] as f}
    <button aria-pressed={v.field===f} on:click={()=>v.field=f}>{f?f+' V/nm':'关场'}</button>
   {/each}
   <button aria-pressed={v.mirror} on:click={()=>v.mirror=!v.mirror}>镜像电荷{v.mirror?'开':'关'}</button>
  {/if}
 </div>
 {#if mode<2}
  <div class="row em-controls">
   <label>功函数<input aria-label="表面功函数" type="range" min="2.7" max="5" step=".1" bind:value={v.phi}/><output>{v.phi.toFixed(1)} eV</output></label>
   <button aria-pressed={v.phi===4.5} on:click={()=>v.phi=4.5}>钨 4.5 eV</button>
   <button aria-pressed={v.phi===2.7} on:click={()=>v.phi=2.7}>LaB₆ 2.7 eV</button>
   {#if mode===1}<small>同温、同前因子，相对钨 × {fmt(Math.exp((4.5-v.phi)/m.kt))}</small>{/if}
  </div>
 {/if}
 <p>{reason}</p>
 <small>{failed?'三维不可用，保留能量图。':'橙色幕面表示势垒，高度为能量，横向为位置。'}{mode===3?'青线为禁阻区内相对波幅包络。针尖和场线示意，波幅不代表飞行时间。':'亮圈对应能量图中的青点。'}{mode===1?'选定的高能电子只作越垒示例，其余发射点按通量对数示意。材料按钮只换功函数。':mode>=2?'局部场为给定值。'+(mode===2?'固定 1800 K、Φ = 2.7 eV，橙点仅示意越垒项趋势。':'固定 300 K、Φ = 4.5 eV。'):''}</small>
</div>
<style>
 .em-guide-box{font-size:14px}.em-tabs,.em-controls{border-bottom:1px solid var(--rule);padding-bottom:7px}
 .em-guide-box .row+.row{border-top:none;padding-top:0}.em-reset{margin-left:auto}
 .em-question{font-size:18px;font-family:var(--serif);padding:5px 0}
 .em-space{display:grid;grid-template-columns:minmax(0,1.64fr) minmax(0,1fr);align-items:center;gap:3%}
 .em-space.failed{display:block;max-width:420px;margin:auto}.failed .em-specimen{display:none}
 .em-view{height:clamp(315px,41cqw,485px);position:relative;touch-action:none}
 .em-view :global(canvas){width:100%;height:100%;display:block;cursor:grab}
 .em-view span{position:absolute;pointer-events:none;transform:translate(-50%,-50%);color:var(--ink);font-size:13px;white-space:nowrap;background:var(--bg)}
 .em-center{justify-content:center}.em-guide-box .em-controls{padding-block:6px}.em-reading svg{width:100%;display:block}
 text{fill:currentColor;font:13px var(--sans)}.copper,.em-status{color:var(--accent)}.green,b{color:var(--teal)}
 .em-metric{display:flex;align-items:baseline;justify-content:space-between;font-size:13px}
 b{font-size:16px;font-weight:500}
 .em-tails{margin-top:4px}
 .em-tails small{display:block;font-size:12px}
 .em-tails svg{max-height:65px}
 .em-status{margin:6px 0}.em-controls label{flex:1;min-width:210px}.em-controls input{flex:1;min-width:75px}
 p{margin:10px 0 4px;line-height:1.65}
 @container(max-width:700px){
  .em-space{display:block}.em-reading{max-width:340px;margin:auto}
  .em-view{height:clamp(175px,55cqw,300px)}
  .em-guide-box .row{gap:4px 10px;font-size:13px}
  .em-question{font-size:16px}.em-reset{margin:0}
  .em-view span{font-size:11px}
  .em-guide-box .em-tabs{gap:3px}
  .em-guide-box .em-tabs button{padding-inline:2px}
  .em-guide-box .em-center{gap:4px}
  .em-guide-box .em-center button{padding-inline:2px}
  .em-reading svg:first-child{max-height:182px}
  .em-guide-box .em-controls{gap:2px 6px}
  .em-controls label{flex-basis:100%}
 }
</style>
