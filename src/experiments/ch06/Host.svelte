<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第六篇', {
      resolution: () => import('./Resolution.svelte'),
      sampling: () => import('./Sampling.svelte'),
      scan: () => import('./Scan.svelte'),
      budget: () => import('./Budget.svelte'),
      metrology: () => import('./Metrology.svelte'),
    }),
  );
</script>
