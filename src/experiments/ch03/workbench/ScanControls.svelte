<script lang="ts">
  import { cols, lastTick, stride, type ScanState } from '@/physics/scan-optics';
  let {state:s, run, input}: {
    state:ScanState;
    run:(cmd:string)=>void;
    input:(key:string,v:number)=>void;
  } = $props();
  const tick = $derived(Math.floor(s.t));
  function seek(n:number) {
    input('t', Math.min(lastTick, n));
  }
</script>
<div class="ctrl-row">
  {#if s.mode===0}
    {#each ['X','Y'] as key}
      <button type="button" aria-pressed={s.axis===key} onclick={()=>run(key)}>{key} 偏转</button>
    {/each}
    <button type="button" onclick={()=>run('reverse')}>反向</button>
  {:else if s.mode===1}
    <button type="button" data-ui="play" onclick={()=>run('play')}>{s.play?'暂停':'左右扫动'}</button>
    <button type="button" aria-pressed={!s.dual} onclick={()=>run('single')}>单偏转</button>
    <button type="button" aria-pressed={s.dual} onclick={()=>run('dual')}>双偏转</button>
    <button type="button" disabled={!s.dual} aria-pressed={s.dual && s.fan} onclick={()=>run('fan')}>保留束路</button>
  {:else}
    <button type="button" data-ui="play" onclick={()=>run('play')}>{s.play?'暂停':tick===lastTick?'重播':'播放'}</button>
    <button type="button" disabled={tick===lastTick} onclick={()=>seek(tick+1)}>单步</button>
    <button type="button" onclick={()=>seek(Math.floor((tick+stride-cols)/stride)*stride+cols-1)}>到行末</button>
    <button type="button" onclick={()=>seek(0)}>回到起点</button>
    <button type="button" aria-pressed={!!s.detail} onclick={()=>run('sample')}>{s.detail?'回到束路':'俯看样品'}</button>
  {/if}
</div>
<div class="ctrl-row">
  {#if s.mode===2}
    <label>扫描进度
      <input type="range" min="0" max={lastTick} step="1" aria-label="扫描进度" value={tick} oninput={e=>seek(+e.currentTarget.value)}/>
    </label>
  {:else}
    <label>{s.mode===0?'相对电流':'目标偏移'}
      <input type="range" min="-100" max="100" step="1" aria-label={s.mode===0?'相对电流':'目标偏移'} value={s.offset} oninput={e=>input('offset',+e.currentTarget.value)}/>
      <output>{s.offset}%</output>
    </label>
  {/if}
  {#if s.mode!==0 && !s.detail}
    <button type="button" aria-pressed={s.cut} onclick={()=>run('cut')}>剖切</button>
  {/if}
  {#if !s.detail}<button type="button" aria-pressed={s.labels} onclick={()=>run('labels')}>标注</button>{/if}
</div>
