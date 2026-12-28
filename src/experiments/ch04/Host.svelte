<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第四篇', {
      spot: () => import('./SpotLab.svelte'),
      offaxis: () => import('./OffAxisLab.svelte'),
      tradeoff: () => import('./TradeoffLab.svelte'),
      deceleration: () => import('./DecelLab.svelte'),
    }),
  );
</script>
