<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  import { focusActions, focusPreset } from '@/physics/aberration/focus-study';

  let dialog:HTMLDialogElement;
  let source:HTMLButtonElement|undefined;
  let preset = focusPreset('outer');
  let Study:typeof import('./FocusStudy.svelte').default | undefined;
  let failed = false;

  function preview(kind:string, action:string, from:HTMLButtonElement) {
    if (kind!=='spot' || !focusActions.includes(action)) return false;
    source=from;
    preset=focusPreset(action);
    failed=false;
    dialog.showModal();
    dialog.scrollTop=0;
    import('./FocusStudy.svelte').then(m=>Study=m.default).catch(()=>failed=true);
    return true;
  }

  onMount(() =>
    host('第四篇', {
      spot: () => import('./SpotLab.svelte'),
      offaxis: () => import('./OffAxisLab.svelte'),
      tradeoff: () => import('./TradeoffLab.svelte'),
      deceleration: () => import('./DecelLab.svelte'),
    },preview),
  );
</script>

<dialog class="l5-dialog focus-popup" aria-label="球差与色差导览" bind:this={dialog}
  on:close={()=>{source?.focus({preventScroll:true}); source=undefined}}>
  {#if source}
    <section class="lab5 lab6 lab4 ready">
      <div class="focus-tabs">
        <button aria-pressed={preset.setting.effect==='spherical'} on:click={()=>preset=focusPreset('outer')}>球差 · 入射位置</button>
        <button aria-pressed={preset.setting.effect==='chromatic'} on:click={()=>preset=focusPreset('chromatic-1kv')}>色差 · 电子能量</button>
        <button class="return-focus" on:click={()=>dialog.close()}>返回原句</button>
      </div>
      {#if failed}
        <p>实验未载入，请关闭后查看正文原图。</p>
      {:else if Study}
        {#key preset}<svelte:component this={Study} {...preset}/>{/key}
      {:else}
        <small>正在载入三维焦区…</small>
      {/if}
    </section>
  {/if}
</dialog>
