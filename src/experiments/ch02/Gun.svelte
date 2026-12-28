<script lang="ts">
  import { onMount } from 'svelte';
  import { listen, restore, save, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  function connect(change: (action: string) => void) {
    lab.classList.add('ready');
    return listen(lab, change);
  }

  import { withBase } from '../../data/catalog';
  import { ids, sources, thermal } from '../../physics/source';
  import type { GunId } from '../../physics/aberration/optical-model';
  import type { scene, Label } from './scene';
  import Sources from './Sources.svelte';
  const init = { gun: 'tungsten' as GunId, yaw: -14, pitch: 12, section: true, zoom: 1, expand: 0 };
  let state = restore('2-assembly', init),
    host: HTMLDivElement,
    stage: ReturnType<typeof scene> | undefined,
    failed = false;
  let labels: Label[] = [];
  let start = 0,
    angle = 0;
  function refresh() {
    if (stage) labels = stage.draw(state);
  }
  onMount(() => {
    const stop = connect(
      (action) =>
        (state = {
          ...init,
          gun: ids.find((id) => id === action) ?? 'tungsten',
          zoom: action === 'tip' ? 3 : 1,
          expand: action === 'insulator' ? 75 : 0,
        }),
    );
    let alive = true;
    const observer = new ResizeObserver(refresh);
    observer.observe(host);
    import('./scene')
      .then((module) => {
        if (alive) {
          stage = module.scene(host, () => (failed = true), refresh);
          refresh();
        }
      })
      .catch(() => (failed = true));
    return () => {
      alive = false;
      observer.disconnect();
      stage?.destroy();
      stop();
    };
  });
  $: save('2-assembly', state);
  $: if (stage) labels = stage.draw(state);
  $: source = sources[state.gun];
</script>

<Sources bind:gun={state.gun}><button on:click={() => (state = { ...init })}>复位</button></Sources>
<div
  class="machine"
  role="img"
  aria-label="枪芯剖面，横向拖动可旋转"
  on:pointerdown={(event) => {
    start = event.clientX;
    angle = state.yaw;
    host.setPointerCapture(event.pointerId);
  }}
  on:pointermove={(event) => {
    if (host.hasPointerCapture(event.pointerId))
      state.yaw = Math.max(-180, Math.min(180, Math.round(angle + (event.clientX - start) * 0.55)));
  }}
  bind:this={host}
>
  {#if failed}<img
      src={withBase('images/ch02/' + state.gun + '.png', import.meta.env.BASE_URL)}
      alt={source.feature}
    />
  {:else}<svg>
      {#each labels as mark}
        <path
          d={'M' +
            mark.left +
            ' ' +
            mark.top +
            'L' +
            (mark.edge + mark.left) / 2 +
            ' ' +
            mark.line +
            'H' +
            mark.edge}
          fill="none"
          stroke="var(--dim)"
          stroke-width=".8"
        />
        <circle cx={mark.left} cy={mark.top} r="2.6" fill="var(--accent)" />
        <text
          x={mark.edge}
          y={mark.line - 5}
          font-size="13"
          stroke="var(--bg)"
          stroke-width="3"
          paint-order="stroke"
          text-anchor={mark.edge < 20 ? 'start' : 'end'}
          fill="currentColor"
        >
          {mark.name}
        </text>
      {/each}
    </svg>{/if}
</div>
{#if !failed}<div class="row">
    <button aria-pressed={state.section} on:click={() => (state.section = !state.section)}>
      剖切
    </button>
    <button
      on:click={() => {
        state.pitch = 0;
        state.yaw = 0;
      }}
    >
      正视
    </button>
    <button
      on:click={() => {
        state.pitch = -89;
        state.yaw = 0;
      }}
    >
      沿孔看
    </button>
    <button
      aria-pressed={state.zoom > 1}
      on:click={() => {
        state.zoom = state.zoom === 1 ? 3 : 1;
        state.pitch = 4;
        state.section = true;
        state.yaw = 0;
      }}
    >
      尖端 ×3
    </button>
    <label>旋转<input type="range" min="-180" max="180" bind:value={state.yaw} /></label>
    <label>拆解<input type="range" min="0" max="100" bind:value={state.expand} /></label>
  </div>{/if}
<div><output>{source.tip}　{source.temperature} K　{source.vacuum}</output>　{source.feature}</div>
<small>
  枪室为毫米级结构示意，尖端横向夸张。真空列出参考工况。{failed ? '此处使用同构静帧。' : ''}
</small>
<div class="row">
  <button
    on:click={(event) =>
      jump(
        event.currentTarget,
        'barrier',
        thermal(state.gun)
          ? state.gun === 'lab6'
            ? 'lab6'
            : 'hot'
          : state.gun === 'schottky'
            ? 'schottky'
            : 'cold',
      )}
  >
    查看对应发射条件 ↗
  </button><button on:click={(event) => jump(event.currentTarget, 'origin', state.gun)}>
    定位有效源 ↗
  </button>
</div>
