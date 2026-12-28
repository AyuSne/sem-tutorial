<script lang="ts">
  import { withBase } from '../../data/catalog';
  import { onMount } from 'svelte';
  import { listen, restore, save } from '../ch05/shared';
  import { pumping, transmission } from '../../physics/environment/vacuum';
  import type { SemColumnController } from '../../instrument/sem-column-scene';
  export let lab: HTMLElement;
  const initial = { pressure: 80, path: 5, flow: 0.01, speed: 20, yaw: -12, topic: 'aperture' };
  const notes: Record<string, string> = {
    aperture: '缩小通道流导，再看枪区压力。限流孔仍在漏气，局部抽气维持压差。',
    ion: '枪区以离子泵捕集残余气体。降低枪区抽速，观察气体负载相同时压力的变化。',
    turbo: '分子泵把气体送到前级泵。镜筒支路和样品室分别抽气，前级提供排气背压条件。',
    rough: '粗抽时隔离枪区，前级泵先从样品室排走大量空气。切到高真空或低真空，再观察稳态压差。',
    path: '电子平均自由程取决于电子能量与气体种类。这里固定 10 keV 水蒸气散射截面，气体分子自身的碰撞截面另计。',
    skirt: '缩短含气路径，更多电子直达中心。散射电子形成裙边，可能把邻区信号带入测量。',
  };
  let state = restore('7-vacuum', initial);
  let canvas: HTMLCanvasElement;
  let scene: SemColumnController | null = null;
  function choose(topic: string) {
    state = { ...initial, topic, pressure: topic === 'rough' ? 1e5 : topic === 'path' ? 0.0001 : 80 };
  }
  onMount(() => {
    let open = true;
    lab.classList.add('ready');
    const stop = listen(lab, choose);
    import('../../instrument/sem-column-scene')
      .then(({ createSemColumnScene }) => {
        if (open) scene = createSemColumnScene(canvas);
      })
      .catch(() => (scene = null));
    return () => {
      open = false;
      stop();
      scene?.dispose();
    };
  });
  $: save('7-vacuum', state);
  $: rough = state.pressure > 100;
  $: pressures = pumping(state.pressure, state.flow, state.speed);
  $: beam = transmission(state.pressure, state.path);
  $: region = state.topic === 'ion' ? 'gun' : state.topic === 'turbo' ? 'condenser-column' : 'vacuum';
  $: if (scene)
    scene.render({
      activeRegion: region,
      configuration: 'mechanical',
      detail: false,
      yaw: (state.yaw * Math.PI) / 180,
      pitch: 0.07,
      zoom: 1.02,
      cy: 0.25,
      t: 0.5,
    });
  const electrons = Array.from({ length: 64 }, (_, index) => (((index * 37) % 64) + 0.5) / 64);
</script>

<div class="controls">
  {#each [1e5, 0.0001, 80] as pressure, index}
    <button
      aria-pressed={pressure === state.pressure}
      on:click={() => {
        state.pressure = pressure;
        state.topic = ['rough', 'path', 'skirt'][index];
      }}
    >
      {['常压起点', '高真空', '局部低真空'][index]}
    </button>
  {/each}
  <button on:click={() => choose('aperture')}>恢复原例</button>
</div>
<div class="plates still">
  <div class="machine">
    <canvas class:absent={!scene} bind:this={canvas} aria-label="电子枪、镜筒与样品室半剖"></canvas>
    {#if !scene}<img class="flat" src={withBase('images/home/sem-column-still.png', import.meta.env.BASE_URL)} alt="枪室、聚光与物镜、样品室静态剖面" />{/if}
  </div>
  <svg class="chart" viewBox="0 0 265 310" role="img" aria-label="限流孔两侧的稳态压力和抽气路径">
    <defs>
      <marker id="pump-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0 0L6 3L0 6Z" fill="var(--teal)" />
      </marker>
    </defs>
    <g fill="none" stroke="currentColor" stroke-width="1.4">
      <path d="M46 78H16V9H138V78H108M46 88H16V166H46M108 88H138V166H108M46 176H6V263H148V176H108" />
      {#each [81, 169] as height}
        <path
          d={'M16 ' + height + 'h' + (rough ? 122 : 57) + ' M138 ' + height + 'h-57'}
          stroke-width="5"
        />
      {/each}
    </g>
    <g stroke="var(--teal)" stroke-width="1.6" fill="none" marker-end="url(#pump-arrow)">
      <path d="M138 42h37" /><path d="M138 123h37" />
      {#if !rough}<path d="M148 220h27" /><path d="M83 192v-40" /><path d="M83 104V65" /><path
          d="M217 239v29"
        /><path d="M217 142v59" />{:else}<path d="M124 263v24h51" />{/if}
      <path d="M250 287h13" />
    </g>
    {#if !rough}<path d="M72 66V204" stroke="var(--accent)" stroke-dasharray="2 3" />{/if}
    {#each ['枪区', '镜筒', '样品室'] as label, index}
      <g text-anchor="middle" transform={'translate(76 ' + (32 + index * 93) + ')'}>
        <rect x="-56" y="-17" width="112" height="44" fill="var(--bg)" />
        <text fill="var(--ink)" font-size="15">{label}</text>
        <text y="20" fill="var(--teal)" font-size="12">
          {rough && index < 2
            ? '隔离'
            : [pressures.gun, pressures.column, state.pressure][index].toExponential(1) + ' Pa'}
        </text>
      </g>
    {/each}
    {#each ['离子泵', '分子泵', '分子泵', '前级泵'] as label, index}
      <g
        transform={'translate(213 ' + [42, 123, 220, 287][index] + ')'}
        opacity={rough && index === 2 ? 0.35 : 1}
      >
        <rect x="-36" y="-17" width="72" height="34" fill="none" rx="5" stroke="var(--teal)" />
        <text y="5" text-anchor="middle" fill="var(--ink)">{label}</text>
      </g>
    {/each}
    <text x="106" y="291" text-anchor="end" fill="var(--teal)">气体流向</text>
  </svg>
  <div class="study">
    {#if rough}
      <b>样品室预抽</b><output>
        10⁵ Pa → 粗真空
      </output>此处只演示泵路。预抽时间需要腔体体积、泵曲线和放气数据。
    {:else}
      <b>气体层中的 64 条代表轨迹</b>
      <svg class="chart" viewBox="0 0 260 165" aria-label="电子穿过水蒸气层，部分散射离开主束">
        {#each Array(88) as _, index}
          {#if index < state.pressure * 0.88}<circle
              cx={12 + ((index * 103) % 236)}
              cy={27 + ((index * 71) % 112)}
              r="1.8"
              fill="var(--teal)"
              opacity=".44"
            />{/if}
        {/each}
        {#each electrons as draw, index}
          {@const offset = draw > beam.fraction ? (index % 2 ? -1 : 1) * (18 + ((index * 29) % 70)) : 0}
          <path
            d={'M' +
              (120 + (index % 21)) +
              ' 8L130 ' +
              (23 + ((index * 17) % 78)) +
              'L' +
              (130 + offset) +
              ' 138'}
            fill="none"
            stroke={offset ? 'var(--accent)' : 'var(--teal)'}
            opacity={offset ? 0.7 : 0.12}
            stroke-width="1.5"
          />
        {/each}
        <path d="M8 140H252" stroke="currentColor" stroke-width="3" />
        <text x="130" y="161" fill="currentColor" text-anchor="middle">样品表面</text>
      </svg>
      <output>未散射比例 {(100 * beam.fraction).toFixed(2)}%</output>
      电子平均自由程 {beam.freePath >= 1
        ? beam.freePath.toPrecision(3) + ' m'
        : (1000 * beam.freePath).toFixed(2) + ' mm'}<br />
      分子数密度 {beam.density.toExponential(2)} m⁻³
    {/if}
  </div>
</div>
<div class="controls">
  {#if scene}<label>转动剖面<input type="range" min="-90" max="90" bind:value={state.yaw} /></label>{/if}
  {#if !rough}
    {#if state.pressure >= 1}<label>
        室压<input type="range" min="10" max="100" bind:value={state.pressure} />{state.pressure} Pa
      </label>{/if}
    <label>含气路径<input type="range" min="1" max="15" bind:value={state.path} />{state.path} mm</label>
    <label>
      流导<input
        type="range"
        min=".001"
        max=".06"
        step=".001"
        bind:value={state.flow}
      />{state.flow.toFixed(3)} L/s
    </label>
    <label>
      枪区抽速<input type="range" min="2" max="80" bind:value={state.speed} />{state.speed} L/s
    </label>
  {/if}
</div>
<div class="controls">
  {#each ['rough', 'turbo', 'ion', 'aperture', 'path', 'skirt'] as key, index}
    <button aria-pressed={state.topic === key} on:click={() => choose(key)}>
      {['前级泵', '分子泵', '离子泵', '限流孔', '自由程', '电子裙边'][index]}
    </button>
  {/each}
</div>
<div class="hint">{notes[state.topic]}</div>

<style>
  .machine {
    position: relative;
    aspect-ratio: 0.84;
  }
  .machine canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
  .absent {
    visibility: hidden;
  }
  .flat {
    position: absolute;
    inset: 0; width: 100%; height: 100%; object-fit: contain;
    display: grid;
    place-items: center;
    line-height: 2;
    text-align: center;
    border-block: 1px solid var(--rule);
  }
</style>
