<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement | undefined = undefined;
  import type { GunId } from '../../physics/aberration/optical-model';
  export let onGun: ((id: GunId) => void) | undefined = undefined;
  export let chapterHref = '';
  let inset: HTMLElement;
  let axial = false;
  let focus: Part | undefined;
  let frame = 0;
  let moving = false;
  let reduced = false;
  function connect(change: (action: string) => void) {
    if (!lab) return () => {};
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import { withBase } from '../../data/catalog';
  import { ids, sources, thermal } from '../../physics/source';
  import { defaultGun as init, gunPose, interpolate, stations, type Part, type GunState } from './gun-view';
  import type { scene, Label } from './scene';
  import {flight,frameCount,flightView} from './gun-flight';
  import GunField from './GunField.svelte';
  import Surface from './Surface.svelte';
  import {baseline,surfaceModel} from './surface-emission';
  import FlightLayer from './FlightLayer.svelte';
  import FlightReadout from './FlightReadout.svelte';
  import Sources from './Sources.svelte';

  let state = restore('2-assembly', init),
    host: HTMLDivElement,
    stage: ReturnType<typeof scene> | undefined,
    failed = false;
  if (state.pitch < -64) state = {...init,gun:state.gun};
  let scrutinize:Part|undefined;
  let resumeAt:number|undefined;
  let previousTrial=false;
  let running=false, playing=false, compare=false, mapping=false;
  let playFrame=0, last=0, cursor=0, visible=true;
  let controls=Object.fromEntries(ids.map(id=>[id,baseline(id)]));
  const intro=76, end=frameCount+intro;
  $: index=Math.max(0,Math.floor(cursor)-intro);
  $: onSurface=running && cursor<intro;
  $: surface=surfaceModel(state.gun,controls[state.gun]);
  $: entry=reduced ? 1 : Math.min(1,cursor/15);
  $: progress=Math.max(0, Math.min(1,(cursor-14)/49));
  $: opacity=reduced || !playing ?1:Math.min(1,Math.max(0,(cursor-10)/10),Math.max(0,(intro-cursor)/12));
  function play(now:number){
    playFrame=0;
    if(!running || !playing || !visible || document.hidden)return;
    if(last) cursor=Math.min(end,cursor+Math.min(100,now-last)*(cursor<intro?0.018:0.029));
    last=now;
    if(cursor===end)playing=false;
    else playFrame=requestAnimationFrame(play);
  }
  function schedule(){
    cancelAnimationFrame(playFrame);
    last=0;
    if(running && playing && visible && !document.hidden)playFrame=requestAnimationFrame(play);
  }
  function seek(value:number){
    playing=false;cursor=value;schedule();
  }
  function toggle(){
    if(cursor===end)seek(0);
    playing=!playing;schedule();
  }
  function launch(){
    if(mapping && resumeAt!==undefined && previousTrial===compare){
      running=true;mapping=false;seek(resumeAt);resumeAt=undefined;return;
    }
    resumeAt=undefined;
    running=!running;
    mapping=false;
    seek(0);
    if (running && !reduced) toggle();
  }
  function showField(){
    resumeAt=running?cursor:undefined;
    previousTrial=compare;
    scrutinize=running?(onSurface?'base':model?.blocked?'guard':index>=125?'anode':model?.hot?'guard':'extractor'):selected?.part;
    mapping=!mapping;
    playing=false;
    running=false;
    schedule();
  }
  function chooseExample(alternative:boolean) {
    compare=alternative;
    seek(intro);
    if (!reduced) toggle();
  }
  function switchGun(id:GunId){
    focus=undefined;resumeAt=undefined;scrutinize=undefined;
    controls[id]=baseline(id);
    compare=false;
    if(running){const replay=playing;seek(replay?0:43);if(replay && !reduced)toggle()}
  }
  $: activeId=state.gun;
  $: switchGun(activeId);
  $: model = running ? flight(state.gun,compare) : undefined;
  let rendered = {...state};
  let labels: Label[] = [];
  $: framing = model ? flightView(index,model.blocked,reduced,entry) : undefined;
  function update(to: GunState, part: Part | undefined, framingNow?:ReturnType<typeof flightView>) {
    cancelAnimationFrame(frame);
    if(framingNow){
      moving=false;
      rendered={...init,gun:to.gun,pitch:0,yaw:0};
      stage?.draw(rendered,undefined,framingNow);
      return;
    }
    const from = rendered;
    const duration = reduced ? 0 : Math.abs(from.pitch-to.pitch)>20 ? 690
      : from.zoom !== to.zoom ? 460 : Math.abs(from.yaw-to.yaw)>25 ? 350 : 0;
    const startTime = performance.now();
    function draw(now: number) {
      const t = duration ? Math.min(1, Math.max(0,(now-startTime)/duration)) : 1;
      moving = t < 1;
      rendered = moving ? interpolate(from,to,t) : to;
      if (stage) labels=stage.draw(rendered,axial ? undefined : part);
      if (moving) frame = requestAnimationFrame(draw);
    }
    draw(startTime);
  }
  function reset() { mapping=false; running=false;seek(0);compare=false;focus=undefined; state = {...init}; axial = false; }
  function tip() {
    state = {...state, zoom: !axial && state.zoom === 3 ? 1 : 3,
      expand: 0, pitch: 4, section: true, yaw: 0};
    axial = false;
  }
  let start = 0,
    angle = 0;
  function refresh() {
    if (stage) labels = stage.draw(rendered,axial || running ? undefined : selected?.part,framing);
  }
  onMount(() => {
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    function preference(){reduced=motion.matches;if(reduced)seek(cursor)}
    preference();
    motion.addEventListener('change',preference);
    const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; schedule()});
    viewport.observe(host);
    document.addEventListener('visibilitychange',schedule);
    if (lab) {
      const source = new URLSearchParams(location.search).get('gunSource');
      const id = ids.find(key=>key===source);
      if (id && id!==state.gun) state={...init,gun:id};
    }
    const stop = connect(
      (action) => { reset();
        state = {
          ...init,
          gun: ids.find((id) => id === action) ?? 'tungsten',
          zoom: action === 'tip' ? 3 : 1,
          expand: action === 'insulator' ? 75 : 0,
        }; },
    );
    let alive = true;
    const observer = new ResizeObserver(refresh);
    observer.observe(host);
    observer.observe(inset);
    import('./scene')
      .then((module) => {
        if (alive) {
          stage = module.scene(host, inset, () => (failed = true), refresh);
          refresh();
        }
      })
      .catch(() => { if (alive) { failed=true; } });
    return () => {
      alive = false;
      cancelAnimationFrame(playFrame);
      viewport.disconnect();
      motion.removeEventListener('change',preference);
      document.removeEventListener('visibilitychange',schedule);
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage?.destroy();
      stop();
    };
  });
  $: save('2-assembly', state);
  $: onGun?.(state.gun);
  $: steps = stations(activeId);
  $: selected = steps.find(step => step.part===focus);
  $: if (stage && !mapping) update(gunPose({...state},axial),selected?.part,framing);
  $: source = sources[state.gun];
</script>

<Sources bind:gun={state.gun}><button on:click={reset}>复位</button>
  {#if !failed}
    <button class="field-link" aria-pressed={mapping} on:click={showField}>{mapping?'← 看装配':'空间电场'}</button>
    <button class="flight-link" aria-pressed={running} on:click={launch}>{running?'← 看装配':mapping && resumeAt!==undefined && previousTrial===compare?'回到行程':'▷ 电子行程'}</button>{/if}
</Sources>
{#if mapping && !failed}
  {#key state.gun}
    <GunField gun={state.gun} bind:compare initial={scrutinize==='base'?'source':scrutinize??(thermal(state.gun)?'guard':'extractor')}/>
  {/key}
{/if}
<div class="bench" hidden={mapping && !failed} class:failed>
<div
  class="machine"
  role={running?'group':'img'}
  aria-label={running ? "枪芯纵剖与电子行程" : "枪芯剖面，横向拖动可旋转"}
  on:pointerdown={(event) => {
    if (running || axial || failed) return;
    start = event.clientX;
    angle = state.yaw;
    host.setPointerCapture(event.pointerId);
  }}
  on:pointermove={(event) => {
    if (host.hasPointerCapture(event.pointerId))
      state.yaw = Math.max(-180, Math.min(180, Math.round(angle + (event.clientX - start) * 0.55)));
  }}
  bind:this={host}
>
  {#if failed}<img
      src={withBase('images/ch02/' + state.gun + '.png', import.meta.env.BASE_URL)}
      alt={source.feature}
    />
  {:else if model && onSurface}
    <div class="surface-wrap" inert={opacity<.95} style:opacity={opacity} style:transform={'scale('+(reduced?1:.26+.74*opacity)+')'}>
      <Surface gun={state.gun} {progress} interactive={!playing} m={surface} bind:value={controls[state.gun]}/>
    </div>
  {:else if model && framing && entry===1}<FlightLayer {model} {compare} {framing} {index} tip={source.tip}/>
  {:else if !moving && !model}<svg>
      {#each labels as mark}
        <path
          d={'M' +
            mark.left +
            ' ' +
            mark.top +
            'L' +
            (mark.edge + mark.left) / 2 +
            ' ' +
            mark.line +
            'H' +
            mark.edge}
          fill="none"
          stroke="var(--dim)"
          stroke-width=".8"
        />
        <circle cx={mark.left} cy={mark.top} r="2.6" fill="var(--accent)" />
        <text
          x={mark.edge}
          y={mark.line - 5}
          font-size="13"
          stroke="var(--bg)"
          stroke-width="3"
          paint-order="stroke"
          text-anchor={mark.edge < 20 ? 'start' : 'end'}
          fill="currentColor"
        >
          {mark.name}
        </text>
      {/each}
    </svg>{/if}
</div>
  <aside hidden={failed} class:surface-mode={onSurface}>
    {#if onSurface}
      <div class="locator" aria-hidden="true">
        <svg viewBox="0 0 152 74">
          {#if state.gun==='tungsten'}
            <path d="M30 7L67 44Q76 54 85 44L122 7" fill="none" stroke="var(--accent)" stroke-width="7"/>
          {:else}
            <path d={state.gun==='lab6'?'M52 4H100V23L82 48H70L52 23Z':'M69 4H83L76 48Z'} fill="var(--dim)"/>
          {/if}
          <circle cx="76" cy="49" r="13" fill="none" stroke="var(--teal)" stroke-width="1.8"/>
          <path d="M63 49H12m6 -4l-6 4l6 4" stroke="var(--teal)" fill="none"/>
          <circle cx="76" cy="49" r="3" fill="var(--accent)"/>
        </svg>
      </div>
    {/if}
    {#if onSurface}
      <div class="surface-note" data-gun={state.gun}>
        <small>表面 · 纳米尺度</small>
        {#if surface.hot}
          <b>× {surface.relative.toPrecision(3)}</b>
          相对 {baseline(state.gun)} K 的热发射电流密度。升温使更多电子有足够的能量越过势垒。
        {:else if surface.cold}
          <b>{surface.wall.width.toFixed(2)} nm</b>
          强场压薄势垒。电子在另一侧有透射概率，图中示意一次成功隧穿。
        {:else}
          <b>降低 {surface.wall.lowering.toFixed(2)} eV</b>
          针尖强场降低势垒顶，受热电子更容易越过。
        {/if}
      </div>
    {:else if model}<FlightReadout {model} {index} gun={state.gun} {compare}/>{/if}
    <button hidden={running} class="inset" on:click={() => axial ? axial=false : tip()} aria-label={axial ? '返回纵剖' : state.zoom > 1 ? '返回全枪' : '放大发射端'}>
      <span class="window" bind:this={inset}></span>
      <span>{axial || state.zoom > 1 ? '合装纵剖' : '发射端'} ↗</span>
    </button>
    <div hidden={running} class="guide-text" aria-live="polite">
      <b>{axial ? '从阳极孔望向枪尖' : selected?.label ?? source.tip}</b>
      {#if axial}
        外圈为阳极孔，内侧可见{thermal(state.gun) ? '韦内尔特杯孔' : '引出极孔'}。再次按沿孔看，回到原视角。
      {:else}
        {selected?.note ?? source.feature}
        {#if selected}
          {#if selected.part==='base'}
            <button class="follow" on:click={()=>{launch();seek(43)}}>看表面发射 →</button>
          {:else}
            <button class="follow" on:click={showField}>看这里的电场 →</button>
          {/if}
        {/if}
      {/if}
    </div>
  </aside>
</div>
{#if model && !failed}
<div class="runbar">
  <button on:click={toggle}>{playing?'暂停':index===frameCount?'重播':'播放'}</button>
  <input type="range" min="0" max={end} step="1" aria-label="电子行程进度" value={Math.floor(cursor)} on:input={e=>seek(+e.currentTarget.value)} />
  {#each model.steps as step,i}
    <button aria-pressed={index>=step[1] && index<(model.steps[i+1]?.[1]??frameCount+1)} on:click={()=>seek(i===0?43:intro+step[1])}>{step[0]}</button>
  {/each}
</div>
<div class="row trial">
  <button class="origin" on:click={()=>seek(intro)}>发射端近景</button>
  <span>{model.hot?'阳极 10 kV · 杯极偏压':'引出 4 kV · 出枪电压'}</span>
  <button aria-pressed={!compare} on:click={()=>chooseExample(false)}>{model.hot?'−200 V':'20 kV'}</button>
  <button aria-pressed={compare} on:click={()=>chooseExample(true)}>{model.hot?'−500 V':'1 kV'}</button>
</div>
<small class="scope">{#if onSurface}纵轴是能量，金属表面朝右，图中亮点不代表数量。表面参数独立于枪室。{playing?'暂停后可改变表面条件。':'按播放继续到枪室。'}{:else}{model.hot?'轴对称等效发射面 · 代表射线与近轴动能':'双间隙等效电势 · 轴向动能，射线张角示意'}。电压以阴极为零。分段慢放，横向放大，粒子数不表示电流。{/if}</small>
{:else if !failed && !mapping}
<div class="row path" aria-label="枪芯部件" role="group">
  {#each steps as step, index}
    {#if index}<span aria-hidden="true">·</span>{/if}
    <button aria-pressed={!axial && selected===step} on:click={() => {
      focus = !axial && selected===step ? undefined : step.part;
      axial = false;
      state = {...state, yaw:-10, pitch:6, zoom:1, section:true};
    }}>{step.label}</button>
  {/each}
</div>
<div class="row views">
  <button aria-pressed={state.section && !axial} on:click={() => {
    if (axial) { axial=false; state.section=true; }
    else {state.section=!state.section; if (!state.section) state.zoom=1;}
  }}>剖切</button>
  <button on:click={() => { axial=false; state={...state,pitch:0,yaw:0,zoom:1,section:true}; }}>正视</button>
  <button aria-pressed={axial} on:click={() => axial=!axial}>沿孔看</button>
  <button aria-pressed={!axial && state.zoom > 1} on:click={tip}>尖端 ×3</button>
  <label>旋转<input disabled={axial} type="range" min="-180" max="180" bind:value={state.yaw} /></label>
  <label>拆解<input disabled={axial || state.zoom>1} type="range" min="0" max="100" bind:value={state.expand} /></label>
</div>
{/if}
<div hidden={mapping || running} class="facts"><output>{source.tip}　{source.temperature} K　{source.vacuum}</output>
  <small>结构示意，尖端横向夸张，真空为参考工况。{failed ? source.feature + ' 静态剖面。' : ''}</small>
</div>
{#if chapterHref}
  <a class="continue" href={chapterHref}>带此枪型进入第二篇 →</a>
{:else}
<div class="row">
  <button
    on:click={(event) =>
      jump(
        event.currentTarget,
        'barrier',
        thermal(state.gun)
          ? state.gun === 'lab6'
            ? 'lab6'
            : 'hot'
          : state.gun === 'schottky'
            ? 'schottky'
            : 'cold',
      )}
  >
    查看对应发射条件 ↗
  </button><button on:click={(event) => jump(event.currentTarget, 'origin', state.gun)}>
    定位有效源 ↗
  </button>
</div>
{/if}

<style>
  .bench:has(:global(.layer)) .machine,.bench:has(.surface-wrap) .machine{cursor:default}
  .guide-text .follow{display:block;color:var(--accent);font-size:13px;padding:0}
  .field-link{margin-left:auto}
  .bench[hidden],.facts[hidden]{display:none}
  .surface-wrap{position:absolute;inset:0;z-index:3;transform-origin:50% 45%}
  .locator{width:100%;max-width:155px;margin:0 auto 10px}
  .locator svg{display:block;width:100%}
  .surface-note{font:14px/1.75 var(--sans)}
  .surface-note b{display:block;color:var(--teal);font:600 clamp(17px,3cqw,23px) Georgia,serif;margin:8px 0}
  .surface-note small{color:var(--dim)}
  .flight-link{color:var(--accent)}
  @container(max-width:560px){
    .locator{width:23%;flex:none;margin:0;transform:rotate(90deg)}
    .surface-note{font-size:13px;line-height:1.65}
    .surface-note b{display:inline-block;margin:0 8px}
    .field-link{margin-left:0}
  }
  .flight-link[aria-pressed=true]{text-decoration:none}
  .bench [hidden]{display:none}
  .runbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .runbar input{margin:0;flex:1;min-width:82px;width:auto;accent-color:var(--accent)}
  .runbar button,.trial button{text-decoration:none;white-space:nowrap;padding:0 4px}
  .trial,.scope{font-size:13px;color:var(--dim)}
  .row.trial{gap:2px 9px;margin:4px 0}
  .trial button{padding-inline:2px}
  @container(max-width:374px){.row.trial{font-size:12px;gap:2px 4px}}
  .trial button{color:var(--ink)}
  @container(max-width:450px){
    .runbar{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font-size:13px}
    .runbar input{width:100%;grid-column:2/-1}
    .flight-link{margin-left:0}
  }
  .bench{display:grid;grid-template-columns:minmax(0,1fr) 26%;align-items:stretch;background:#f5f4ed}
  .bench.failed{grid-template-columns:1fr}
  :global(body.night) .bench{background:#1b2225}
  aside{display:flex;flex-direction:column;justify-content:center;padding:12px;border-left:1px solid var(--rule)}
  aside[hidden]{display:none}
  .inset{position:relative;display:block;width:100%;padding:0}
  .inset .window{display:block;padding:0;position:relative;aspect-ratio:1;overflow:hidden;border-radius:50%;border:1px solid color-mix(in srgb,var(--dim) 45%,transparent)}
  .inset :global(canvas){position:absolute;inset:0;width:100%;height:100%}
  .inset span{display:block;text-align:center;padding:5px 0;font-size:13px;color:var(--accent)}
  .guide-text{color:var(--dim);font-size:13px;line-height:1.75;margin-top:9px}
  .guide-text b{display:block;color:var(--ink);font-weight:550}
  .facts{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:baseline}
  .facts small{color:var(--dim)}
  .bench :global(canvas){display:block}
  .path{gap:4px 8px;align-items:center}
  .path span{color:var(--dim)}
  .path button{font-weight:500}
  .path button[aria-pressed=true],.views button[aria-pressed=true]{text-decoration:none}
  .views input{width:clamp(64px,11cqw,124px)}
  .views label:has(:disabled){opacity:.55}
  .continue{color:var(--accent)}
  @container (max-width: 560px){
    .bench{grid-template-columns:1fr}
    .bench .machine{height:clamp(235px,80cqw,365px)}
    aside{border:0;border-top:1px solid var(--rule);flex-direction:row;align-items:center;gap:16px;padding:8px}
    .inset{width:90px;flex:none}
    .inset span{padding:0}
    .guide-text{margin:0}
  }
</style>
