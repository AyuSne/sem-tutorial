<script lang="ts">
  import {onMount} from 'svelte';
  import {chapter,transfer} from '@/stores/experiment-transfer';
  import {focusStudy,type FocusSetting} from '@/physics/aberration/focus-study';
  import {focusImage} from '@/physics/aberration/focus-image';
  import type {ProbeOpticalSpec} from '@/physics/aberration/psf';
  import {createFocusScene,type FocusTag} from './focus-scene';
  import View from '../ch06/View.svelte';

  export let setting:FocusSetting;
  export let initialRing=0.72;
  export let initialEnergy=1;
  let ring=initialRing, energy=initialEnergy;
  let yaw=-13, pitch=12, close=0, zoomed=false;
  let stage:HTMLElement;
  let scene:ReturnType<typeof createFocusScene> | undefined;
  let tags:FocusTag[]=[];
  let fallback=false;
  let cameraFrame=0;
  let animation=0;
  let running=false;
  let px=0,py=0,dragScale=0,dragStart=0;
  let worker:Worker | undefined;
  let busy=false;
  let queued: {id:number;spec:ProbeOpticalSpec}|undefined;
  let serial=0, ready=0;
  let image:ReturnType<typeof focusImage>|undefined;
  const nm=(n:number)=>+n.toFixed(2)+' nm';
  $: spherical=setting.effect==='spherical';
  $: model=focusStudy(setting);
  $: selectedZ=model.focus(spherical?ring:1,energy);
  $: selectedR=Math.abs(model.radial(setting.plane,spherical?ring:1,energy));
  $: contrast = image ? Math.max(0, 1-image.row[32]/Math.max(...image.row))*100 : 0;
  $: selectedE=setting.voltage*1000+energy*setting.spread/2;
  $: if(scene) scene.draw({...setting,ring,energy,yaw,pitch,close,section:true});
  let mounted=false;
  $: if(mounted) requestImage(model.spec);

  function pump(){
    if(!queued || busy)return;
    const job=queued;
    queued=undefined;
    if(worker){
      busy=true;
      worker.postMessage(job);
    } else {
      image=focusImage(job.spec);
      ready=job.id;
    }
  }
  function requestImage(spec:ProbeOpticalSpec){
    queued={id:++serial,spec};
    pump();
  }
  function stop(){
    cancelAnimationFrame(animation);
    running=false;
  }
  function setPlane(z:number){
    stop();
    setting.plane=+z.toFixed(4);
  }
  function sweep(){
    if(running){stop();return;}
    const start=performance.now();
    const a=spherical?-model.span:-model.span/2, b=spherical?0:model.span/2;
    running=true;
    const frame=(time:number)=>{
      if (busy) { animation=requestAnimationFrame(frame); return; }
      const t=Math.max(0,Math.min(1,(time-start)/3400));
      setting.plane=+(a+(b-a)*t).toFixed(2);
      if(t<1)animation=requestAnimationFrame(frame);
      else {setting.plane=b;running=false;}
    };
    animation=requestAnimationFrame(frame);
  }
  function changeAlpha(a:number){
    stop();
    const fraction=model.span ? setting.plane/model.span : 0;
    setting.alpha=a;
    setPlane(fraction*focusStudy(setting).span);
  }
  function changeEnergy(voltage:number,spread:number){
    stop();
    setting.voltage=voltage;
    setting.spread=spread;
    setting.plane=0;
  }
  function camera(target:boolean,front=false){
    cancelAnimationFrame(cameraFrame);
    zoomed=target;
    const start=performance.now(), from=[yaw,pitch,close];
    const to=[front?0:-13,front?0:12,target?1:0];
    function move(time:number){
      const u=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(time-start)/460);
      [yaw,pitch,close]=from.map((v,i)=>v+(to[i]-v)*u*u*(3-2*u));
      if(u<1)cameraFrame=requestAnimationFrame(move);
    }
    cameraFrame=requestAnimationFrame(move);
  }
  function turn(x:number,y:number){
    cancelAnimationFrame(cameraFrame);
    yaw=Math.max(-85,Math.min(85,yaw+x));
    pitch=Math.max(-34,Math.min(81,pitch+y));
  }
  function begin(e:PointerEvent){
    if(!(e.target instanceof HTMLCanvasElement))return;
    px=e.clientX;py=e.clientY;
    dragScale=scene?.planeDrag(e.clientY-stage.getBoundingClientRect().top)??0;
    dragStart=setting.plane;
    if(dragScale)stop();
    stage.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent){
    if(!stage.hasPointerCapture(e.pointerId))return;
    if(dragScale){
      const z=dragStart+(e.clientY-py)*dragScale;
      setPlane(Math.min(spherical?0:model.span/2,Math.max(spherical?-model.span:-model.span/2,z)));
      return;
    }
    turn((px-e.clientX)*.5,(e.clientY-py)*.5);
    px=e.clientX;py=e.clientY;
  }
  function key(e:KeyboardEvent){
    if(!e.key.startsWith('Arrow') || !(e.target instanceof HTMLCanvasElement))return;
    e.preventDefault();
    turn(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0);
  }
  onMount(()=>{
    try {
      worker=new Worker(new URL('./focus.worker.ts',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{
        busy=false;
        if(data.id===serial){image=data.result;ready=data.id;}
        pump();
      };
      worker.onerror=(e)=>{
        e.preventDefault();
        worker?.terminate();worker=undefined;busy=false;
        requestImage(model.spec);
      };
    }catch {worker=undefined;}
    try {
      scene=createFocusScene(stage,()=>{fallback=true;},items=>tags=items);
    } catch {fallback=true;}
    mounted=true;
    const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();});
    io.observe(stage);
    return ()=>{stop();cancelAnimationFrame(cameraFrame);io.disconnect();scene?.destroy();worker?.terminate();};
  });
</script>

<div class="focus-study">
  <div class="compare-title">
    <strong>{spherical?'同一能量，哪一圈先聚焦？':'同一入射环，快慢电子在哪里交汇？'}</strong>
    <small>{spherical?'10 keV · Cₛ = 2 mm':'α = 6 mrad · Cc = 4 mm'}　{fallback?'横纵异尺':zoomed?'特写按焦差取景':'横纵异尺 · 可拖样品面'}</small>
  </div>
  <div class="observation">
    <div class="lens-pane">
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="focus-stage" class:dragging={!!dragScale} on:lostpointercapture={()=>dragScale=0} bind:this={stage} on:pointerdown={begin} on:pointermove={move} on:keydown={key}>
        {#if fallback}
          <svg viewBox="0 0 300 300" role="img" aria-label="焦区纵剖">
            <path d="M150 0V300" stroke="var(--rule)" />
            {#each (spherical?[[.25,0],[1,0],[ring,0]]:[[1,0],[1,-1],[1,1]]) as [rho,e],i}
              {@const z0=spherical?-1400:-2200}
              {@const z1=spherical?440:2200}
              {#each [-1,1] as sign}
                <path d={`M${150+sign*model.radial(z0,rho,e)*5} 0L${150+sign*model.radial(z1,rho,e)*5} 300`}
                  stroke={['var(--teal)','var(--accent)','#5385cd'][i]} stroke-width="1.8"/>
              {/each}
            {/each}
            <path d={`M20 ${300*(setting.plane+(spherical?1400:2200))/(spherical?1840:4400)}H280`} stroke="var(--teal)" stroke-width="2"/>
          </svg>
        {:else}
          <svg class="leaders" role="img" aria-label="焦点与样品面定位">
            {#each tags as tag,i}
              {@const x=tag.right?stage.clientWidth-8:8}
              {@const y=Math.max(18, Math.min(stage.clientHeight-12,tag.y+(tag.right?0:i===0?-28:28)))}
              <path d={`M${tag.x} ${tag.y}L${x+(tag.right?-50:64)} ${y}H${x}`} stroke={tag.color} fill="none" opacity=".72"/>
              <text {x} y={y-5} text-anchor={tag.right?'end':'start'} fill="var(--ink)">{tag.text}</text>
            {/each}
          </svg>
        {/if}
      </div>
      <div class="views">
        {#if fallback}
          <small>无 WebGL 2 · 同步纵剖</small>
        {:else}
          <button aria-pressed={!zoomed} on:click={()=>camera(false)}>物镜全景</button>
          <button aria-pressed={zoomed} on:click={()=>camera(true)}>放大焦区</button>
          <button on:click={()=>camera(zoomed,true)}>正视</button>
          <button on:click={()=>turn(0,80)}>俯视</button>
        {/if}
      </div>
    </div>
    <div class="evidence" aria-busy={ready!==serial}>
      <div class="metric">
        <span>{spherical?'边缘比近轴提前':'半高宽两端的焦距差'}</span>
        <strong>{nm(model.span)}</strong>
      </div>
      <div class="metric">
        <span>{spherical?'当前几何包络直径':'两端外缘的包络直径'}</span>
        <strong>{nm(model.geometricDiameter)}</strong>
      </div>
      {#if image}
        <div class="images">
          <View data={image.psf} label="束斑 · 对数显示" span={32}/>
          <View data={image.image} label="双圆盘 · 固定灰度" span={32} zoom={2}/>
        </div>
        <div class="profile-caption">
          <small>双圆盘中心剖面</small>
          <small>直径 2 nm · 间隙 2 nm</small>
        </div>
        <svg class="profile" viewBox="0 0 320 67" role="img" aria-label="双圆盘理想轮廓和模拟灰度剖面">
          <path d="M0 59H100V7H140V59H180V7H220V59H320" stroke="var(--muted)" stroke-dasharray="4 3" fill="none"/>
          <polyline points={Array.from(image.row,(v,i)=>`${i*5},${67-v*68}`).join(' ')} stroke="var(--teal)" fill="none" stroke-width="2.2"/>
        </svg>
        <div class="mass"><span>D₅₀ {nm(image.d50)}</span><span>中心凹陷 {contrast.toFixed(1)}%</span><span>窗内 {(100*image.mass).toFixed(1)}%</span></div>
        {#if ready!==serial}<small class="pending">更新中</small>{/if}
      {:else}
        <div class="loading">计算束斑与标样…</div>
      {/if}
    </div>
  </div>
  <div class="selection">
    {#if spherical}
      <label>入射环
        <input type="range" aria-label="入射环半径占孔半径" min="25" max="100" value={Math.round(ring*100)} on:input={e=>ring=+e.currentTarget.value/100}/>
        <output>{Math.round(ring*100)}%</output>
      </label>
      <small class="energy-high"><i class="force-color"></i>蓝线只标出所选环</small>
    {:else}
      {#each ['低能','标称','高能'] as name,i}
        <button class={['energy-low','energy-mid','energy-high'][i]} aria-pressed={energy===i-1} on:click={()=>energy=i-1}><i class="force-color"></i>{name}</button>
      {/each}
      <output>{+selectedE.toFixed(3)} eV</output>
      <small class="energy-hint">只高亮所选能量</small>
    {/if}
    <span>焦点 {nm(selectedZ)}　落点离轴 {nm(selectedR)}</span>
  </div>
  <div class="plane-control">
    <label>样品面
      <input type="range" min={spherical?-model.span:-model.span/2} max={spherical?0:model.span/2} disabled={!model.span} step="any" aria-label="样品面相对位置" value={setting.plane} on:input={e=>setPlane(+e.currentTarget.value)}/>
      <output>{nm(setting.plane)}</output>
    </label>
    <button on:click={sweep} disabled={model.span===0}>{running?'暂停':'扫过焦区'}</button>
    <button on:click={()=>setPlane(0)}>{spherical?'近轴焦面':'标称焦面'}</button>
    {#if spherical}
      <button on:click={()=>setPlane(model.best)}>最小弥散圆</button>
      <button on:click={()=>setPlane(-model.span)}>边缘焦面</button>
    {:else}
      <button on:click={()=>setPlane(selectedZ)}>移到所选焦点</button>
    {/if}
  </div>
  <div class="parameter">
    {#if spherical}
      <label>会聚半角 α
        <input type="range" aria-label="球差会聚半角" min="6" max="18" step=".5" value={setting.alpha} on:input={e=>changeAlpha(+e.currentTarget.value)}/>
        <output>{setting.alpha} mrad</output>
      </label>
      <button on:click={()=>changeAlpha(9)}>9 mrad</button>
      <button on:click={()=>changeAlpha(18)}>18 mrad</button>
      <span>最小圆直径 dₛ = {+model.formula.toFixed(3)} nm</span>
    {:else}
      <label>能量展宽 ΔE
        <input type="range" aria-label="色差能量展宽" min="0" max=".6" step=".01" value={setting.spread} on:input={e=>changeEnergy(setting.voltage,+e.currentTarget.value)}/>
        <output>{setting.spread.toFixed(2)} eV</output>
      </label>
      {#each [1,10,20] as kv}
        <button aria-pressed={setting.voltage===kv} on:click={()=>changeEnergy(kv,setting.spread)}>{kv} kV</button>
      {/each}
      <span>色差项 dc = {nm(model.formula)}</span>
    {/if}
  </div>
  <small class="note">{spherical?'半角改变时保持样品面在两焦点间的相对位置。':'能量展宽取半高全宽。改电压或展宽回到标称焦面。'} 虚线为理想轮廓。D₅₀ 包围窗内一半通量。中心凹陷越深，两盘越容易分辨。</small>
  <a class="l5-transfer" data-cross-chapter-link data-origin-anchor="ch04-spot-lab" href={chapter(6,'resolution')}
    on:click={()=>transfer('resolution',{probeSpec:model.spec,probeLabel:spherical?'球差穿焦':'色差穿焦',keV:setting.voltage})}>带当前束斑到第六篇检查分辨率 ↗</a>
</div>
