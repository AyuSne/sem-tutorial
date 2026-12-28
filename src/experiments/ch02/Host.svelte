<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第二篇', {
      assembly: () => import('./Gun.svelte'),
      barrier: () => import('./Barrier.svelte'),
      wehnelt: () => import('./Wehnelt.svelte'),
      anodes: () => import('./Anodes.svelte'),
      origin: () => import('./Origin.svelte'),
      compare: () => import('./Compare.svelte'),
    }),
  );
</script>
