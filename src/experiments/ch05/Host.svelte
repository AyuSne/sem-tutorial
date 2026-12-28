<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第五篇', {
      transport: () => import('./Transport.svelte'),
      chamber: () => import('./Chamber.svelte'),
      contrast: () => import('./Contrast.svelte'),
      counting: () => import('./Counting.svelte'),
    }),
  );
</script>
