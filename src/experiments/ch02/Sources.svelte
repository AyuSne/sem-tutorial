<script lang="ts">
  import { ids, sources } from '../../physics/source';
  import type { GunId } from '../../physics/aberration/optical-model';
  export let gun: GunId;
</script>

<div class="row">
  {#each ids as id}<button aria-pressed={gun === id} on:click={() => (gun = id)}>
      {sources[id].name}
    </button>{/each}<slot />
</div>
