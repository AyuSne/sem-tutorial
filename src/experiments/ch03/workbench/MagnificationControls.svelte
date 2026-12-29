<script lang="ts">
  import type { ScanState } from '@/physics/scan-optics';
  let {state:s, run, input}: {
    state: ScanState;
    run: (cmd:string)=>void;
    input: (key:string,v:number)=>void;
  } = $props();
  // Equal travel per decade. Use a real current percentage in state and ARIA.
  const exponent = $derived(Math.round(100*Math.log10(s.drive)));
</script>

<div class="ctrl-row">
  <label>扫描电流幅度
    <input type="range" aria-label="扫描电流幅度" min="-70" max="200" step="1" value={exponent}
      aria-valuetext={s.drive+'%'} oninput={e=>input('drive',+(10**(+e.currentTarget.value/100)).toPrecision(3))}/>
    <output>{s.drive}%</output>
  </label>
  <div class="widths">
  {#each [100,10,1,.2] as drive}
    <button type="button" aria-pressed={s.drive===drive} onclick={()=>run('width:'+drive)}>{drive} μm</button>
  {/each}
  </div>
</div>
<div class="ctrl-row">
  <button type="button" data-ui="play" onclick={()=>run('play')}>{s.play?'暂停':'演示扫描'}</button>
  <span>束斑 FWHM</span>
  {#each [50,2] as spot}
    <button type="button" aria-pressed={s.spotNm===spot} onclick={()=>input('spotNm',spot)}>{spot} nm</button>
  {/each}
</div>

<style>
  .widths { display:flex; gap:clamp(10px,1.7vw,20px); align-items:center; }
  @media (max-width:735px) { .widths { justify-content:center; flex-basis:100%; } }
</style>
