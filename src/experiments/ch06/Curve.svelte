<script lang="ts">
  export let lines: Float64Array[];
  export let labels: string[];
  export let scale = 1;
  export let crossings: number[] = [];
  export let dots = false;
  const colors = ['var(--teal)', 'var(--accent)', 'var(--stroke)'];
  function d(a: Float64Array, y: number) {
    return Array.from(
      a,
      (v, i) => (i ? 'L' : 'M') + (i * 800) / (a.length - 1) + ',' + (110 - v * y * 100),
    ).join('');
  }
</script>

<div class="chart-labels">
  {#each labels as name, i}<span style:color={colors[i]}>{name}</span>{/each}
</div>
<svg class="chart" viewBox="0 0 800 120" preserveAspectRatio="none" aria-label={labels.join(' 与 ')}>
  <path d="M0 10H800M0 60H800M0 110H800" stroke="var(--rule)" fill="none" />
  {#each crossings as x}<path
      d={'M' + 800 * x + ' 0v120'}
      stroke="var(--accent)"
      stroke-dasharray="5 4"
    />{/each}
  {#each lines as a, k}
    <path
      d={d(a, scale)}
      stroke={colors[k]}
      fill="none"
      vector-effect="non-scaling-stroke"
      stroke-width="1.6"
      stroke-dasharray={k === 1 ? '6 3' : 'none'}
    />
    {#if dots && k === 0}{#each a as v, i}<circle
          cx={(i * 800) / (a.length - 1)}
          cy={110 - v * scale * 100}
          r="3"
          fill="var(--teal)"
        />{/each}{/if}
  {/each}
</svg>
