<script lang="ts">
  import { chapter, transfer } from '../../stores/experiment-transfer';
  import { onMount } from 'svelte';
  import { point, width, height } from '../../data/teaching-samples/atlas01';
  import { segments } from '../../physics/chamber';
  import { setup, channels, collect, readout, gray, observe, sectorIntegrator, type Four } from '../../physics/segmented-bse';
  import { compute } from '../ch06/compute';
  import Micro from './Micro.svelte';
  import { restore, save, listen, jump } from './shared';
  export let lab: HTMLElement;
  const initial = { ...setup, channel: 4, probe: 162 * width + 42, selected: 0, seed: 501, dwell: 4 };
  let state = restore('quadrants', initial);
  let engine: ReturnType<typeof compute<'bseImage'>> | undefined;
  let pixels: Float32Array | undefined;
  let example = 3;
  const examples = [
    ['碳平面', 20, 20], ['金平面', 100, 100], ['铁平地', 50, 50],
    ['铁左坡', 80, 20], ['铁右坡', 20, 80],
  ] as const;
  $: pair = examples[example];
  $: sample = point(state.probe);
  $: base = sectorIntegrator(state.wd)(sample, state.ideal);
  $: events = collect(base, state);
  $: reading = readout(events, state);
  $: counts = observe(events, state.probe, state.dwell, state.seed);
  $: measured = readout(counts, state);
  $: selected = state.selected;
  $: engine?.request({ wd: state.wd, ideal: state.ideal });
  $: save('quadrants', state);

  function sendToSampling(event: MouseEvent) {
    // 由样品室在页内跳到反差站时，原地址仍可能指向样品室。
    // 保留同页历史长度，使浏览器后退与阅读返回都能找到发起采样的实验。
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && location.hash !== '#'+lab.id) {
      history.replaceState(history.state, '', '#' + lab.id);
    }
    transfer('sampling', { probe: state.probe, channel: state.channel, detector: state, atlas: true, hfw: 16000, nx: 320 });
  }

  function picture(data: Float32Array, settings: typeof initial, channel: number) {
    const image = new Uint8ClampedArray(width * height);
    for (let index = 0; index < image.length; index++) {
      const offset = index * 4;
      const signal: Four = [data[offset], data[offset + 1], data[offset + 2], data[offset + 3]];
      image[index] = 255 * gray(signal, channel, settings);
    }
    return image;
  }
  $: config = [state.channel, state.mask, state.gains, state.angle, state.turn, state.swap] as const;
  function render(data: Float32Array, input: typeof config) {
    const [channel, mask, gains, angle, turn, swap] = input;
    const settings = { ...initial, mask, gains, angle, turn, swap };
    return [picture(data, settings, 3), picture(data, settings, channel)];
  }
  $: images = pixels && render(pixels, config);
  onMount(() => {
    engine = compute(lab, 'bseImage', (result) => pixels = result);
    lab.classList.add('ready');
    const stop = listen(lab, (action) => {
      if (action.startsWith('ring:')) {
        const [, wd, mask, turn, probe] = action.split(':').map(Number);
        state = { ...state, wd, mask, turn, probe };
      } else state.channel = action === 'sum' ? 3 : 4;
    });
    return () => { stop(); engine?.destroy(); };
  });
</script>

<div class="row">
  <button aria-pressed={!state.ideal} on:click={() => state.ideal = false}>有限几何</button>
  <button aria-pressed={state.ideal} on:click={() => state.ideal = true}>理想分离</button>
  <label>WD <input type="range" min="5" max="12" step="0.1" bind:value={state.wd}/>{state.wd.toFixed(1)} mm</label>
  <button on:click={() => state.turn = (state.turn + 1) % 4}>样品旋转 90° · 当前 {90 * state.turn}°</button>
  <button on:click={() => { state = { ...initial }; example = 3; }}>恢复原例</button>
</div>
<div class="row">
  {#each [4,8,5,9,10] as channel}
    <button aria-pressed={state.channel === channel} on:click={() => state.channel = channel}>{channels[channel]}</button>
  {/each}
  <select aria-label="对照通道" bind:value={state.channel}>
    {#each channels as name, index}{#if index}<option value={index}>{name}</option>{/if}{/each}
  </select>
</div>
{#if state.channel === 10}
  <label>方向 <input type="range" min="0" max="360" step="5" bind:value={state.angle}/> {state.angle}°　0° 向左，90° 向后</label>
{/if}
{#if images}
  <div class="duo">
    <Micro image={images[0]} bind:probe={state.probe} label="四瓣之和 · COMPO" />
    <Micro image={images[1]} bind:probe={state.probe} label={channels[state.channel] + (state.swap ? ' · 左右已对调' : '')}/>
  </div>
{:else}
  <div class="pending" role="status">正在积分各瓣可见的出射方向…</div>
{/if}
<div class="instrument">
  <div class="dial" aria-label="沿入射束俯视，点选一瓣单独成像">
    {#each [0,2,1,3] as index}
      <button class:blocked={state.mask & (1 << index)} aria-pressed={state.channel === 11 + index}
        on:click={() => { state.selected = index; state.channel = 11 + index; }}>
        <b>{segments[index]}</b> {reading.values[index].toFixed(4)}
      </button>
    {/each}
  </div>
  <div>
    <small>沿束俯视 · 上后下前　{sample.id} {sample.material}　({sample.x.toFixed(3)}, {sample.y.toFixed(3)}) μm</small>
    <div class="readout">
      <span>和 {reading.sum.toFixed(4)}</span>
      <span>左右差 {reading.dx.toFixed(4)}</span><span>前后差 {reading.dy.toFixed(4)}</span>
      <span>左右差 / 和 {reading.horizontal?.toFixed(3) ?? '无定义'}</span>
      <span>前后差 / 和 {reading.vertical?.toFixed(3) ?? '无定义'}</span>
      {#if state.channel === 10}<span>方向差 {reading.projected.toFixed(4)}</span>{/if}
    </div>
    <div class="row">
      <button on:click={() => state.probe = initial.probe}>选铜凸脊</button>
      <button aria-pressed={state.swap} on:click={() => state.swap = !state.swap}>对调左右</button>
      <label>调节<select aria-label="调节分瓣" bind:value={state.selected}>
        {#each segments as name, index}<option value={index}>{name}</option>{/each}
      </select></label>
      <button aria-pressed={!!(state.mask & (1 << selected))} on:click={() => state.mask ^= 1 << selected}>
        {state.mask & (1 << selected) ? '打开' : '遮住'} {segments[selected]}
      </button>
    </div>
    <div class="row">
      <label>增益 {segments[selected]} <input type="range" min="0.5" max="1.5" step="0.05"
        value={state.gains[selected]} on:input={(event) => {
          const gains: Four = [...state.gains];
          gains[selected] = +event.currentTarget.value;
          state.gains = gains;
        }}/> ×{state.gains[selected].toFixed(2)}</label>
      <button on:click={() => state.mask = state.mask === 15 ? 0 : 15}>{state.mask === 15 ? '全部打开' : '全部遮住'}</button>
    </div>
  </div>
</div>
<div class="hint">点图或用方向键选点，点扇区看单瓣。图像固定在样品坐标，俯视顺时针转台。左 A+B，右 C+D，后 A+C，前 B+D。对调只交换左右读出。差值为零映为中灰，零和时归一差也用中灰占位。</div>
{#if state.ideal}
  <div class="row"><label>原文假设计数<select bind:value={example}>
    {#each examples as row, index}<option value={index}>{row[0]}</option>{/each}
  </select></label>
  <output>左 {pair[state.swap ? 2 : 1]}　右 {pair[state.swap ? 1 : 2]}　和 {pair[1] + pair[2]}　差 {(state.swap ? -1 : 1) * (pair[1] - pair[2])}</output>
  <small>独立算例，未加遮挡与增益。</small></div>
{/if}
<details class="noise">
  <summary>同一点的四路计数 · 50 pA</summary>
  <div class="row">
    <label>驻留 <input type="range" min="1" max="32" bind:value={state.dwell}/>{state.dwell} μs</label>
    <button on:click={() => state.seed++}>重拍 · 种子 {state.seed}</button>
  </div>
  <div class="readout">
    {#each counts as count, index}<span>{segments[index]}　{count}</span>{/each}
    <span>增益后和 {measured.sum.toFixed(2)}</span><span>左右差 {measured.dx.toFixed(2)}</span><span>前后差 {measured.dy.toFixed(2)}</span>
  </div>
  四路等权事件分别作泊松抽样，再乘电子学增益。上图显示期望响应，平面上的一次模拟采集也会有差分噪声。
</details>
<div class="row">
  <button on:click={(event) => jump(event.currentTarget, 'transport', 'pixel-' + sample.material)}>查看 {sample.material} 块体剖面 ↑</button>
  <button on:click={(event) => jump(event.currentTarget, 'chamber', ['ring',state.wd,state.mask,state.turn,state.probe].join(':'))}>查看收集方向 ↑</button>
  <button on:click={(event) => jump(event.currentTarget, 'counting', 'pixel:' + state.probe)}>追踪此处 SE 计数 ↓</button>
  <a class="l5-transfer" data-cross-chapter-link data-origin-anchor="ch05-contrast-lab" href={chapter(6, 'sampling')}
    on:click={sendToSampling}>沿用此处采样 ↗</a>
</div>

<style>
  .instrument {display:grid;grid-template-columns:auto 1fr;align-items:center;gap:24px;margin:16px 0}
  .dial {display:grid;grid-template-columns:1fr 1fr;gap:3px;position:relative}
  .dial::after {content:'';position:absolute;inset:42%;border-radius:50%;background:var(--bg);pointer-events:none}
  .dial button {width:84px;height:84px;background:color-mix(in srgb,var(--accent) 13%,var(--bg));font-size:13px}
  .dial b {display:block;font:600 18px Georgia}
  .dial button:nth-child(even) {background:color-mix(in srgb,var(--teal) 13%,var(--bg))}
  .dial button:nth-child(1){border-radius:100% 0 0;padding:16px 0 0 15px}
  .dial button:nth-child(2){border-radius:0 100% 0 0;padding:16px 15px 0 0}
  .dial button:nth-child(3){border-radius:0 0 0 100%;padding:0 0 16px 15px}
  .dial button:nth-child(4){border-radius:0 0 100%;padding:0 15px 16px 0}
  .dial button.blocked {text-decoration:line-through;color:var(--dim);background:var(--rule)}
  .noise {margin:12px 0}
  .pending {display:grid;place-items:center;min-height:38cqw;background:var(--bg);color:var(--dim)}
  @container(max-width:620px){.instrument{grid-template-columns:1fr;justify-items:center;gap:8px}}
</style>
