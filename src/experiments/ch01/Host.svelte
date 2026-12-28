<script lang="ts">
  import { onMount } from 'svelte';
  import { host } from '../host';
  onMount(() =>
    host('第一篇', {
      scale: () => import('./Scale.svelte'),
      room: () => import('./Room.svelte'),
      birth: () => import('./Birth.svelte'),
      relief: () => import('./Relief.svelte'),
      zoom: () => import('./Zoom.svelte'),
    }),
  );
</script>
