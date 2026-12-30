<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  import TipRatio from './TipRatio.svelte';
  let from:HTMLButtonElement|undefined;
  let dialog:HTMLDialogElement;
  function preview(kind:string,key:string,source:HTMLButtonElement){
    if(kind!=='barrier'||key!=='radius')return false;
    from=source;dialog.showModal();return true;
  }
  onMount(() =>
    host('第二篇', {
      assembly: () => import('./Gun.svelte'),
      barrier: () => import('./Barrier.svelte'),
      wehnelt: () => import('./Wehnelt.svelte'),
      anodes: () => import('./Anodes.svelte'),
      origin: () => import('./Origin.svelte'),
      compare: () => import('./Compare.svelte'),
    },preview),
  );
</script>

<dialog bind:this={dialog} class="l5-dialog" aria-label="两球等势与尖端增强" on:close={()=>{from?.focus({preventScroll:true});from=undefined}}>
 {#if from}
  <section class="lab5 lab2 ready">
   <div class="l5-head"><b>两球等势，哪一侧的场更强？</b><button on:click={()=>dialog.close()}>返回原句</button></div>
   <TipRatio/>
  </section>
 {/if}
</dialog>
