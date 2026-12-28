<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第七篇', {
      vacuum: () => import('./Vacuum.svelte'),
      charge: () => import('./Charge.svelte'),
      motion: () => import('./Motion.svelte'),
      surface: () => import('./Surface.svelte'),
      diagnosis: () => import('./Diagnosis.svelte'),
    }),
  );
</script>
