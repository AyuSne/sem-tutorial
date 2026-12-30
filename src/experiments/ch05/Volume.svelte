<script lang="ts">
 import {onMount} from 'svelte';
 import {layersZ,plane,side} from '@/physics/electron-transport/volume';
 import {type Accumulator,measures} from '@/physics/electron-transport/statistics';
 import {createVolumeScene,mapPixels,type Pin} from './volume-scene';
 import {nm} from './shared';
 export let stats:Accumulator;
 export let fixed:boolean;
 export let tilt:number;
 let stage:HTMLElement,heat:HTMLCanvasElement;
 let scene:ReturnType<typeof createVolumeScene>|undefined;
 let fallback=false,pins:Pin[]=[],unit=0;
 let yaw=-21,pitch=17,cut=14,show=true,clip=false;
 let running=false,frame=0,px=0,py=0,drag=0,startCut=0;
 $: volume=stats.volume!;
 $: depth=stats.span/layersZ;
 $: span=fixed?7000:stats.span;
 $: limit=Math.min(layersZ-1,Math.floor(.78*span/depth-.5));
 $: if(cut>limit)cut=limit;
 $: totals=measures(stats);
 $: slab=plane(volume,cut);
 $: maxWeight=maximum(volume.energy);
 $: if(heat)paint(heat,slab,maxWeight,stats.span/span);
 $: if(scene)scene.draw({stats,yaw,pitch,tilt,fixed,cut,show,clip});
 $: scaleBar=unit?Math.pow(10,Math.floor(Math.log10(78*unit))):0;
 $: bar=scaleBar*(scaleBar*5<78*unit?5:scaleBar*2<78*unit?2:1);
 function maximum(v:Float32Array){let max=0;for(const w of v)max=Math.max(max,w);return max}
 function paint(canvas:HTMLCanvasElement,data:Float32Array,peak:number,ratio:number){
  const image=document.createElement('canvas');
  image.width=image.height=side;
  const ctx=image.getContext('2d')!,im=ctx.createImageData(side,side);
  im.data.set(mapPixels(data,peak));ctx.putImageData(im,0,0);
  const target=canvas.getContext('2d')!;
  target.fillStyle='#0e2026';target.fillRect(0,0,400,400);
  const w=400*ratio/.61;
  target.imageSmoothingEnabled=false;
  target.drawImage(image,200-w/2,200-w/2,w,w);
  target.strokeStyle='#f4f9f871';target.lineWidth=1.5;
  target.beginPath();target.moveTo(200,0);target.lineTo(200,400);target.moveTo(0,200);target.lineTo(400,200);target.stroke();
 }
 function stop(){cancelAnimationFrame(frame);running=false}
 function slice(i:number){stop();cut=Math.min(limit,Math.max(0,Math.round(i)))}
 function replay(){
  if(running){stop();return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   slice(cut<14?14:cut<Math.min(29,limit)?Math.min(29,limit):0);
   return;
  }
  const start=performance.now(),from=(cut>=limit?0:cut/limit);
  running=true;
  function tick(time:number){
   const t=Math.min(1,from+Math.max(0,time-start)/5100);
   cut=Math.round(t*limit);
   if(t<1)frame=requestAnimationFrame(tick);else stop();
  }
  frame=requestAnimationFrame(tick);
 }
 function turn(x:number,y:number){yaw+=x;pitch=Math.min(89.99,Math.max(-25,pitch+y))}
 function down(e:PointerEvent){
  if(!(e.target instanceof HTMLCanvasElement))return;
  stage.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY;
  drag=scene?.drag(py-stage.getBoundingClientRect().top)??0;startCut=cut;
  if(drag)stop();
 }
 function move(e:PointerEvent){
  if(!stage.hasPointerCapture(e.pointerId))return;
  if(drag){slice(startCut+(e.clientY-py)*drag);return}
  turn((px-e.clientX)*.45,(e.clientY-py)*.45);px=e.clientX;py=e.clientY;
 }
 function key(e:KeyboardEvent){
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();turn(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0);
 }
 onMount(()=>{
  try{scene=createVolumeScene(stage,()=>fallback=true,(p,u)=>{pins=p;unit=u})}catch{fallback=true}
  const io=new IntersectionObserver(([item])=>{if(!item.isIntersecting)stop()});
  io.observe(stage);
  return ()=>{io.disconnect();stop();scene?.destroy()};
 });
</script>
<div class="volume">
 <div class="study">
  <div>
   <!-- svelte-ignore a11y_no_static_element_interactions -->
   <div class="stage" bind:this={stage} on:pointerdown={down} on:pointermove={move} on:keydown={key}>
    {#if fallback}
     <svg viewBox="0 0 320 260" role="img" aria-label="样品纵剖投影">
      <path d="M0 32H320" stroke="var(--dim)"/>
      {#each stats.traces as t}
        <polyline points={t.map(p=>[160+p[0]*240/span,32+p[2]*240/span].join(',')).join(' ')} stroke="var(--teal)" fill="none" opacity=".22"/>
      {/each}
      <path d={`M0 ${32+(cut+.5)*depth*240/span}h320`} stroke="var(--accent)" stroke-width="2"/>
     </svg>
    {:else}
     <svg class="pins" aria-hidden="true">
      {#each pins as pin}
       {@const x=pin.right?stage.clientWidth-8:8}
       {@const y=Math.max(20,Math.min(stage.clientHeight-16,pin.y+(pin.right?28:-26)))}
       <path d={`M${pin.x} ${pin.y} L${x+(pin.right?-65:48)} ${y}H${x}`} stroke="var(--teal)" fill="none"/>
       <text x={x} y={y-5} text-anchor={pin.right?'end':'start'} fill="var(--ink)">{pin.label}</text>
      {/each}
     </svg>
     {#if unit}<small class="scale" style:width={bar/unit+'px'}>{nm(bar)}</small>{/if}
    {/if}
   </div>
   <div class="views">
    {#if fallback}<small>三维不可用 · 纵剖投影</small>
    {:else}
     <button on:click={()=>{pitch=17;yaw=-21}}>斜视</button>
     <button on:click={()=>{pitch=0;yaw=0}}>正视</button>
     <button on:click={()=>{pitch=89.99;yaw=0}}>俯视</button>
     <button aria-pressed={show} on:click={()=>show=!show}>抽样轨迹</button>
     <button aria-pressed={clip} on:click={()=>{clip=!clip;if(clip)show=false}}>剖去上层</button>
    {/if}
   </div>
  </div>
  <div class="panel">
   <div class="metric">切片中心深度 <strong>{nm((cut+.5)*depth)}</strong></div>
   <div class="metric">本层沉积占比 <strong>{(100*slab.reduce((x,y)=>x+y,0)/stats.deposited).toFixed(2)}%</strong></div>
   <canvas bind:this={heat} width="400" height="400" aria-label="水平截面能量沉积"></canvas>
   <small>沉积横截面 · 俯视宽 {nm(span*1.22)}</small>
   <p>{fixed && stats.span<span*.15?'当前作用区远小于锁定视野。取消锁定标尺，放大观察。':cut===0?'十字中心是入射点。试着把切面向下移，观察能量往哪里散开。':cut*depth>totals.D?'切面已越过 D90，大部分能量沉积在上方。':'上下拖动切面，比较表层和内部的沉积分布。十字中心对准入射点。'}</p>
  </div>
 </div>
 <div class="row actions">
   <label>切面<input type="range" aria-label="沉积切面深度" min="0" max={limit} value={cut} on:input={e=>slice(+e.currentTarget.value)}/></label>
   <output>{nm((cut+.5)*depth)}</output>
  <button on:click={replay}>{running?'暂停':'逐层扫过'}</button>
   <button on:click={()=>slice(0)}>表层</button>
   <button on:click={()=>slice(14)}>内部</button>
   <button on:click={()=>slice(totals.D/depth-.5)} disabled={totals.D>(limit+1)*depth}>到 D90</button>
 </div>
 <small class="legend">
  {fallback?'纵剖叠加前 48 颗，':'青雾为整批沉积，'}切片厚 {nm(depth)}，各层共用色阶。D90 是包含 90% 沉积能量的深度。
  {!fallback&&show?'细线抽绘前 48 颗，蓝线为出射类。':''} 方框为观察窗。{fixed?'锁尺仅显示窗内部分，读数统计整层。':'随射程自动取景。'}
 </small>
</div>
<style>
 .volume{font-size:14px}
 .study{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);align-items:center;gap:3%}
 .stage{position:relative;height:clamp(340px,49cqw,510px);touch-action:none}
 .stage :global(canvas),.stage svg{display:block;width:100%;height:100%}
 .stage :global(canvas){cursor:grab}
 .pins,.scale{position:absolute;pointer-events:none}
 .pins{inset:0;font-size:13px}
 .scale{bottom:4%;left:4%;text-align:center;white-space:nowrap;border-bottom:2px solid var(--ink)}
 .views{display:flex;justify-content:center;gap:15px;flex-wrap:wrap;color:var(--dim)}
 .metric{display:flex;justify-content:space-between;align-items:baseline}
 .metric strong{font:500 19px var(--sans);color:var(--teal)}
 .panel canvas{display:block;width:min(80%,240px);margin:10px auto 4px}
 .panel small{display:block;text-align:center}
 .panel p{min-height:3.2em;line-height:1.6;margin:8px 0 0}
 .volume .actions{border-top:1px solid var(--rule);padding-top:8px}
 .volume .actions input{width:clamp(110px,23cqw,300px)}
 .legend{display:block;line-height:1.75}
 @container(max-width:700px){
  .study{display:block}.stage{height:clamp(230px,74cqw,360px)}
  .volume,.pins{font-size:12px}.views{gap:8px}
  .panel{display:grid;grid-template-columns:1fr 1.24fr;gap:3px 10px;align-items:center;margin-top:6px}
  .panel canvas{grid-column:1;grid-row:1/4;width:100%;margin:0}
  .panel .metric{display:block;grid-column:2}
  .metric strong{display:block;font-size:16px}
  .panel small{grid-column:1;grid-row:4;font-size:11px}
  .panel p{grid-column:1/-1;min-height:0}
  .volume .actions{gap:3px 10px}
 }
</style>
