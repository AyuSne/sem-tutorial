<script lang="ts">
  import { chapter, transfer } from '../../stores/experiment-transfer';
  import { onMount } from 'svelte';
  import { defaultProbe, point } from '../../data/teaching-samples/atlas01';
  import { field, signals, intensity, mix } from '../../physics/detector-response';
  import Micro from './Micro.svelte';
  import { restore, save, listen, jump } from './shared';
  export let lab: HTMLElement;
  const initial = { ideal: true, swap: false, channel: 3, probe: defaultProbe };
  let v = restore('contrast', initial),
    example = 0;
  const examples = [
    ['碳平面', 20, 20],
    ['金平面', 100, 100],
    ['铁平地', 50, 50],
    ['铁左坡', 80, 20],
    ['铁右坡', 20, 80],
  ] as const;
  $: pair = examples[example];
  $: exampleLeft = pair[v.swap ? 2 : 1];
  $: exampleRight = pair[v.swap ? 1 : 2];
  const fields = [field(false), field(true)];
  $: data = fields[+v.ideal];
  function picture(f: ReturnType<typeof field>, ch: number, swap: boolean) {
    return Uint8ClampedArray.from(f.left, (_, i) => 255 * intensity(f, i, ch, swap));
  }
  $: se = picture(data, 0, false);
  $: bse = picture(data, v.channel, v.swap);
  $: p = point(v.probe);
  $: l = data[v.swap ? 'right' : 'left'][v.probe];
  $: r = data[v.swap ? 'left' : 'right'][v.probe];
  $: total = mix(l, r);
  $: save('contrast', v);
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, (a) => {
      v.channel = a === 'sum' ? 3 : 4;
    });
  });
</script>

<div class="row">
  {#each signals as signal, i}{#if i > 0}<button
        aria-pressed={v.channel === i}
        on:click={() => (v.channel = i)}
      >
        {signal}
      </button>{/if}{/each}
</div>
<div class="duo">
  <Micro image={se} bind:probe={v.probe} label="SE · 左侧收集" />
  <Micro
    image={bse}
    bind:probe={v.probe}
    label={'BSE · ' + signals[v.channel] + (v.swap ? ' · 已对调' : '')}
  />
</div>
<div class="readout">
  <span>{p.id} · {p.material}</span><span>高 {p.h.toFixed(2)} μm</span><span>
    左 {l.toFixed(3)}　右 {r.toFixed(3)}
  </span><span>和 {total.sum.toFixed(3)}　差 {total.diff.toFixed(3)}</span><span>
    差 / 和 {total.ratio?.toFixed(3) ?? '—'}
  </span>
</div>
<div class="row">
  <svg width="60" height="60" viewBox="-30 -30 60 60" aria-label="左半 A 与 B，右半 C 与 D">
    {#each ['A', 'C', 'B', 'D'] as name, i}
      <path
        d="M-1 -27 A27 27 0 0 0 -27 -1 L-7 -1 A7 7 0 0 1 -1 -7Z"
        transform={'scale(' + (i % 2 ? -1 : 1) + ' ' + (i > 1 ? -1 : 1) + ')'}
        fill={i % 2 ? 'var(--teal)' : 'var(--accent)'}
      />
      <text x={i % 2 ? 8 : -16} y={i > 1 ? 16 : -7} font-size="12" fill="var(--bg)">{name}</text>
    {/each}
  </svg>
  <button aria-pressed={v.ideal} on:click={() => (v.ideal = true)}>理想分离</button>
  <button aria-pressed={!v.ideal} on:click={() => (v.ideal = false)}>考虑几何</button>
  <button aria-pressed={v.swap} on:click={() => (v.swap = !v.swap)}>对调左右</button>
  <button
    on:click={() => {
      v = { ...initial };
      example = 0;
    }}
  >
    恢复原例
  </button>
</div>
{#if v.ideal}
  <div class="row">
    <label>
      原文假设计数<select bind:value={example}>
        {#each examples as row, k}<option value={k}>{row[0]}</option>{/each}
      </select>
    </label><output>
      {exampleLeft} + {exampleRight} = {exampleLeft + exampleRight}　{exampleLeft} − {exampleRight} = {exampleLeft -
        exampleRight}
    </output>
  </div>
{/if}
<div class="hint">
  上排 C · Si · Cu · Au 同形嵌片，下排 Cu 凸脊、平台与凹坑。点图或按方向键选点。L = A+B，R =
  C+D；和看材质，差以中灰为零。读数为相对响应。
</div>
<div class="row">
  <button on:click={(e) => jump(e.currentTarget, 'transport', 'pixel-' + p.material)}>
    查看 {p.material} 块体剖面 ↑
  </button>
  <button
    on:click={(e) =>
      jump(e.currentTarget, 'chamber', v.channel === 3 || v.channel === 4 ? 'ring' : 'positive')}
  >
    查看收集方向 ↑
  </button>
  <button on:click={(e) => jump(e.currentTarget, 'counting', 'pixel:' + v.probe)}>
    追踪此处 SE 计数 ↓
  </button>
</div>

<a
  class="l5-transfer"
  data-cross-chapter-link
  data-origin-anchor="ch05-contrast-lab"
  href={chapter(6, 'sampling')}
  on:click={() =>
    transfer('sampling', {
      probe: v.probe,
      channel: v.channel,
      swap: v.swap,
      ideal: v.ideal,
      atlas: true,
      hfw: 16000,
      nx: 320,
    })}
>
  沿用此处采样 ↗
</a>
