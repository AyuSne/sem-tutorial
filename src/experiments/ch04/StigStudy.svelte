<script lang="ts">
 import {onMount} from 'svelte';
 import {example,compensation,stigStudy} from '@/physics/aberration/stig-study';
 import {createStigScene,type Pin} from './stig-scene';
 export let action='astig-early';
 let {field,angle,defect,x,y,z}=example(action);
 let isolate=0;
 let yaw=field?0:-41,pitch=field?89.99:27;
 let stage:HTMLElement,screen:HTMLCanvasElement,spot:HTMLCanvasElement;
 let scene:ReturnType<typeof createStigScene>|undefined;
 let fallback=false,pins:Pin[]=[];
 let frame=0,running=false,dx=0,dy=0,scale=0;
 const mm=(v:number)=>(10.1+.1*v).toFixed(3);
 const slices=['欠焦','中间','过焦'];
 $: model=stigStudy(defect,angle,x,y);
 $: squeeze=(Math.atan2(y,x)*90/Math.PI+180)%180;
 $: current=model.slice(z);
 $: direction=current.long===null?'圆斑':current.long===90?'竖向':current.long===0?'横向':Math.round(current.long)+'°';
 $: if(scene)scene.draw({isolate,field,model,z,x,y,yaw,pitch});
 $: if(screen&&spot){paint(screen,model,z,true);paint(spot,model,z,false)}
 // Fixed scale and peak-normalised Gaussians for the same point targets.
 function paint(canvas:HTMLCanvasElement,m:ReturnType<typeof stigStudy>,depth:number,sample:boolean){
  const ctx=canvas.getContext('2d')!;
  const {u,v}=m.slice(depth);
  const points=sample?[[.14,.2],[.47,.15],[.78,.27],[.32,.47],[.64,.54],[.12,.76],[.44,.82],[.85,.83]]:[[.5,.5]];
  ctx.fillStyle='#131c22';ctx.fillRect(0,0,320,320);
  ctx.globalCompositeOperation='lighter';
  for(const [a,b] of points){
   ctx.save();ctx.translate(320*a,320*b);ctx.rotate(-m.theta);
   const radius=(w:number)=>sample?Math.hypot(14,31*w):Math.hypot(10,60*w);
   ctx.scale(radius(u),radius(v));
   const g=ctx.createRadialGradient(0,0,0,0,0,1);
   for(let i=0;i<=20;i++)g.addColorStop(i/20,'rgba(241,244,236,'+Math.exp(-i*i/80)+')');
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.globalCompositeOperation='source-over';
 }
 function stop(){cancelAnimationFrame(frame);running=false}
 function setZ(v:number){stop();z=Math.max(-1,Math.min(1,v))}
 function sweep(){
  if(running){stop();return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setZ(z<0?0:z<1?1:-1);return}
  const from=z>=.999?-1:z;
  const start=performance.now();
  running=true;
  function tick(time:number){
    const t=Math.max(0,(time-start)/1800);
    const d=from+t;
    z=Math.min(1,from<0&&d>=0?Math.max(0,d-.32):d);
    if(z<1)frame=requestAnimationFrame(tick);else stop();
  }
  frame=requestAnimationFrame(tick);
 }
 function view(top:boolean,oblique=false){
  isolate=0;field=top;yaw=top?0:-41;pitch=top?(oblique?43:89.99):27;
 }
 function reset(name:string){
  stop();({angle,defect,x,y,z}=example(name));view(example(name).field);
 }
 function adjust(channel:number,value:number){
  const target=compensation(defect,angle)[channel];
  const drive=Math.abs(target-value)<.05?target:value;
  if(channel===0)x=drive;else y=drive;
 }
 function tune(both:boolean){
  stop();const values=compensation(defect,angle);
  x=values[0];y=both?values[1]:0;
 }
 function turn(a:number,b:number){
  yaw+=a;pitch=Math.min(89.99,Math.max(field?18:-40,pitch+b));
 }
 function begin(e:PointerEvent){
  if(!(e.target instanceof HTMLCanvasElement))return;
  stage.setPointerCapture(e.pointerId);dx=e.clientX;dy=e.clientY;
  scale=scene?.drag(dy-stage.getBoundingClientRect().top)??0;
  if(scale)stop();
 }
 function move(e:PointerEvent){
  if(!stage.hasPointerCapture(e.pointerId))return;
  if(scale)setZ(z+(e.clientY-dy)*scale);
  else turn((dx-e.clientX)*.5,(e.clientY-dy)*.5);
  dx=e.clientX;dy=e.clientY;
 }
 function key(e:KeyboardEvent){
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  turn(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0);
 }
 onMount(()=>{
  try{scene=createStigScene(stage,()=>fallback=true,p=>pins=p)}catch{fallback=true}
  const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()});
  io.observe(stage);
  return ()=>{io.disconnect();stop();scene?.destroy()};
 });
</script>

<div class="focus-study stig">
 <div class="compare-title">
  <strong>{field?'两组四极场怎样把焦线拉到一起？':!model.r?'共焦后，穿焦还有拉丝吗？':model.theta===0?'X 先聚焦，为什么留下竖线？':'焦线转了，拉丝方向怎么变？'}</strong>
  <button on:click={()=>reset(action)}>恢复原例</button>
 </div>
 <div class="observation">
  <div>
   <!-- svelte-ignore a11y_no_static_element_interactions -->
   <div class="focus-stage" bind:this={stage} on:pointerdown={begin} on:pointermove={move} on:keydown={key}>
    {#if fallback}
     <svg viewBox="0 0 300 300" role="img" aria-label="两主轴的焦区纵剖">
      {#each [-1,1] as s}
       {#each [-1,1] as a}
        <path d={`M${150+s*25*(2.6+a*model.r)} 0L${150+s*25*(-2.6+a*model.r)} 300`} stroke={a<0?'#d46c26':'#417fd1'} stroke-width="2"/>
       {/each}
      {/each}
      <path d={`M10 ${150+z*150/2.6}h280`} stroke="var(--teal)" stroke-width="3"/>
     </svg>
    {:else}
     <svg class="leaders" aria-hidden="true">
      {#if field}
       <g transform="translate(31 32)" fill="var(--dim)">
        {#each ['X','Y'] as axis,i}
         {@const t=(90*i-yaw)*Math.PI/180}
         {@const a=Math.cos(t)}
         {@const b=-Math.sin(t)*Math.sin(pitch*Math.PI/180)}
         <path d={`M0 0L${16*a} ${16*b}`} stroke="currentColor"/>
         <text x={24*a} y={24*b+4} text-anchor="middle">{axis}</text>
        {/each}
       </g>
      {/if}
      {#each pins as pin,i}
       {#if field}
        <circle cx={pin.x} cy={pin.y} r="10" fill={pin.color}/>
        <text x={pin.x} y={pin.y+4} text-anchor="middle" fill="white">{pin.label}</text>
       {:else}
        {@const h=Math.max(22,Math.min(stage.clientHeight-10,pin.y+(i?25:-25)))}
        <path d={`M${pin.x} ${pin.y} L64 ${h} H8`} stroke={pin.color} fill="none"/>
        <text x="8" y={h-6} fill="var(--ink)">{pin.label}</text>
       {/if}
      {/each}
     </svg>
    {/if}
   </div>
   <div class="guide">
    {#if fallback}两主轴纵剖 · 三维不可用
    {:else if field}
     {#if x||y}
      <span style="color:var(--teal)">磁场 B</span> ⟂ <span class="blue">受力 F</span>　沿 {Math.round(squeeze)}° 挤，沿 {Math.round((squeeze+90)%180)}° 放
     {:else}两路均断电 · 无校正场{/if}
    {:else if model.r}
     <button class="orange" aria-pressed={isolate===1} on:click={()=>isolate=isolate===1?0:1}>只看先聚射线</button>
     <button class="blue" aria-pressed={isolate===2} on:click={()=>isolate=isolate===2?0:2}>只看后聚射线</button>
    {:else}两组射线同时收拢{/if}
   </div>
   <div class="views">
    <button aria-pressed={!field} on:click={()=>view(false)}>焦区全景</button>
    <button aria-pressed={field} on:click={()=>view(true)}>{fallback?'调节八极':'俯看八极'}</button>
    {#if !fallback}<button on:click={()=>view(true,true)}>斜看绕组</button>{/if}
   </div>
  </div>
  <div class="result">
   <div class="metric"><span>两焦线间距</span><strong>{model.r&&model.r<.00025?'＜0.1':(200*model.r).toFixed(1)} μm</strong></div>
   <div class="metric"><span>样品面 {mm(z)} mm</span><strong>{direction}</strong></div>
   <div class="images">
    <div><canvas bind:this={spot} width="320" height="320" aria-label="俯视束斑"></canvas>俯视束斑</div>
    <div><canvas bind:this={screen} width="320" height="320" aria-label="同一组模拟颗粒"></canvas>同一组颗粒</div>
   </div>
   <div class="slices">
    {#each slices as label,i}
     {@const s=model.slice(i-1)}
     <button aria-pressed={z===i-1} on:click={()=>setZ(i-1)}>
      <svg viewBox="0 0 96 62" aria-hidden="true">
       <path d="M48 1V61M8 31H88" stroke="var(--rule)" stroke-dasharray="3 3"/>
       <ellipse cx="48" cy="31" rx={Math.hypot(2,8.6*s.u)} ry={Math.hypot(2,8.6*s.v)} transform={`rotate(${-model.theta*180/Math.PI} 48 31)`} fill="currentColor" fill-opacity=".26" stroke="currentColor" stroke-width="1.75"/>
      </svg>
      {label} {(10+i*.1).toFixed(1)}
     </button>
    {/each}
   </div>
   <div class="reason">
    {#if field && model.r && angle===30 && Math.abs(x+50)<.0001 && y===0 && defect===100}
     只调 X，斜向分量还在。把 Y 调到 −86.6% 附近，再检查三个截面。
    {:else if !model.r}
     两方向在 10.1 mm 同时聚焦。从这里向任一侧离焦，颗粒都均匀变糊。
    {:else if field && !defect}
     物镜原本共焦。单独加四极场反而产生像散，断电再看。
    {:else if field && !x && !y}
     {angle===0?'X 聚得太早。试着减小 Stig X，让 X 放松、Y 收紧。':'先点「只调 X」，再试「双路抵消」，比较两焦线间距。'}
    {:else if field && x && !y && angle===0 && defect+x>0}
     斜放的四个磁极沿水平和竖直方向施力。把 X 调到 {-defect}% 让两焦线重合。
    {:else if model.r<.005}
     焦线已很近。点「双路抵消」可消除余量，再回焦区检查。
    {:else if current.long===null}
     两方向一样宽，焦线仍分开。试试两侧，圆斑又会拉长。
    {:else if angle===0 && !x && !y}
     {z<0?'X 收得更窄，Y 还张着，颗粒竖着拉长。':'Y 收得更窄，X 已散开，颗粒横着拉长。'}
    {:else}
     先聚方向为 {Math.round(model.theta*180/Math.PI)}°。穿过中面，长短轴互换，拉丝转过 90°。
    {/if}
   </div>
  </div>
 </div>
 <div class="plane-control">
  <label>调焦 <input aria-label="像散穿焦" type="range" min="-1" max="1" step=".01" value={z} on:input={e=>setZ(+e.currentTarget.value)}/><output>{mm(z)} mm</output></label>
  <button on:click={sweep}>{running?'暂停':'穿焦观察'}</button>
  <button on:click={()=>{stop();defect=x=y=0;view(false)}}>纯离焦</button>
  <button on:click={()=>reset('astig-early')}>原文三截面</button>
 </div>
 <div class="parameter">
  {#if field}
   <label class="blue">Stig X <input aria-label="八极 Stig X" type="range" min="-100" max="100" step=".1" value={x} on:input={e=>adjust(0,+e.currentTarget.value)}/><output>{x.toFixed(1)}%</output></label>
   <label class="orange">Stig Y <input aria-label="八极 Stig Y" type="range" min="-100" max="100" step=".1" value={y} on:input={e=>adjust(1,+e.currentTarget.value)}/><output>{y.toFixed(1)}%</output></label>
  {:else}
   <label>物镜焦距差 <input aria-label="物镜两方向焦距差" type="range" min="0" max="100" bind:value={defect}/><output>{defect*2} μm</output></label>
  {/if}
  <label>强轴 <input aria-label="物镜强轴角度" type="range" min="0" max="179" bind:value={angle}/><output>{angle}°</output></label>
 </div>
 <div class="parameter">
  {#if field}
   <button on:click={()=>{x=y=0}}>断电</button>
   <button on:click={()=>tune(false)}>只调 X</button>
   <button on:click={()=>tune(true)}>双路抵消</button>
   <button on:click={()=>reset('stigmator')}>试 30° 像散</button>
   <button on:click={()=>{view(false);setZ(0)}}>回焦区复查</button>
  {:else}
   <button on:click={()=>view(true)}>调八极消像散器 →</button>
   <span>Stig X {x.toFixed(1)}%　Y {y.toFixed(1)}%</span>
  {/if}
 </div>
 <small class="note">
  {#if field && !fallback}
   <b>俯视时电子向里 ⊗</b>　橙点为电子，<b style="color:var(--teal)">绿箭头为磁场 B</b>，<b class="blue">蓝箭头为受力 F</b>。{x||y?'看蓝箭头，一轴向内挤，垂直轴向外放。':'两路都已断电。拖动 Stig X 观察受力。'}
  {:else}
   极靴不圆或局部污染会让两方向聚焦力不同。{#if !fallback}青环为样品面。拖动旋转，沿轴拖动青环穿焦。选线只改变三维显示。{/if}
  {/if}
  {#if field}{#if !fallback}蓝圈 X 与橙圈 Y 相差 45°，箭头示方向。{/if}电流为相对值，最接近抵消的刻度会吸附到精确值。{:else}焦区横向放大。{/if} 原文毫米算例，近轴等斜率。束斑和颗粒用高斯示意，固定视野、峰值归一。
 </small>
</div>
<style>
 .guide{display:flex;justify-content:center;align-items:center;gap:5px;font-size:13px;min-height:32px}
 .guide button[aria-pressed=true]{text-decoration:underline;text-underline-offset:4px}
 .stig .result{font-size:13px;text-align:center;color:var(--dim)}
 .result canvas{display:block;width:100%;margin-bottom:4px}
 .slices{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
 .slices button{display:block;padding:0 0 4px;font-size:13px;border-bottom:2px solid var(--rule)}
 .slices button[aria-pressed=true]{color:var(--teal);border-color:currentColor}
 .slices svg{width:100%;margin:auto;display:block;max-height:68px}
 .reason{margin-top:10px;min-height:3.5em;text-align:left;font-size:14px;color:var(--ink);line-height:1.65}
 .stig .parameter label{flex:1;display:flex;min-width:210px}
 .stig .parameter input{flex:1;min-width:52px;width:0}
 .stig .parameter output{min-width:4em;text-align:right}
 .blue{color:#386eb1}
 :global(body.night) .blue{color:#92bbff}
 .orange{color:var(--accent)}
 .stig .focus-stage{touch-action:none}
 @container(max-width:720px){
  .result{max-width:390px;margin:auto}
  .stig .images{max-width:228px;margin:4px auto}
  .stig .metric{display:flex}
  .reason{font-size:13px;min-height:0;margin:4px 0}
  .slices svg{max-height:50px}
  .slices button{font-size:12px}
 }
</style>
