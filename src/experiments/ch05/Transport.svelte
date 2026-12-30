<script lang="ts">
  import { point } from '../../data/teaching-samples/atlas01';
  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import { onMount } from 'svelte';
  import {
    baseline,
    materials,
    modelVersion,
    transportNote,
    type ElementId,
  } from '../../physics/electron-transport/model';
  import {
    channels,
    measures,
    depthAt,
    quantile,
    type Accumulator,
  } from '../../physics/electron-transport/statistics';
  import { accept, protocolVersion, type Job, type Result } from '../../workers/transport-protocol';
  import { jump, listen, nm, save, restore } from './shared';
  import { plot } from './projection';
  import Volume from './Volume.svelte';
  export let lab: HTMLElement;
  let origin: ReturnType<typeof point> | undefined;
  const initial = { ...baseline, mode: 0, layer: 0, az: 0, fixed: false, surface: false, step: 1 };
  const carry = take<typeof initial>('transport');
  let volumeView = !carry;
  let v = carry ? { ...initial, ...carry } : restore('mc', initial),
    canvas: HTMLCanvasElement,
    stats: Accumulator | undefined,
    worker: Worker | undefined,
    job: Job,
    revision = 0,
    timer: ReturnType<typeof setTimeout>,
    busy = true,
    error = '',
    visible = false;
  const instanceId = 'mc-' + performance.now();
  function run(target = 4096) {
    clearTimeout(timer);
    job = {
      volume: true,
      protocolVersion,
      modelVersion,
      instanceId,
      revision: ++revision,
      input: { element: v.element, keV: v.keV, seed: v.seed, tilt: v.tilt },
      target,
    };
    busy = true;
    stats = undefined;
    error = '';
    worker?.postMessage(null);
    if (visible) timer = setTimeout(() => worker?.postMessage(job), 85);
  }
  function fail() {
    lab.classList.remove('ready');
    const msg = lab.querySelector('.l5-fallback small')!;
    msg.textContent = '计算不可用，显示 Si 20 keV 正入射预计算剖面。';
  }
  onMount(() => {
    try {
      worker = new Worker(new URL('../../workers/electron-transport.worker.ts', import.meta.url), {
        type: 'module',
      });
    } catch {
      fail();
      return;
    }
    worker.onerror = fail;
    worker.onmessage = ({ data }: MessageEvent<Result>) => {
      if (!job || !accept(job, data, stats?.count ?? 0)) return;
      if (data.phase === 'error') {
        error = data.message;
        busy = false;
        return;
      }
      stats = data.stats;
      busy = data.phase !== 'complete';
    };
    const stop = listen(lab, (a) => {
      volumeView = ['cloud', 'low', 'high', 'C', 'Au'].includes(a);
      origin = undefined;
      v = { ...initial };
      if (a === 'low' || a === 'high') {
        v.keV = a === 'low' ? 1 : 20;
        v.fixed = true;
      }
      if (a === 'C' || a === 'Au') {
        v.element = a;
        v.fixed = true;
      }
      if (a === 'se1' || a === 'se2') v.layer = a === 'se1' ? 1 : 2;
      if (a === 'x') {
        v.element = 'Cu';
        v.layer = 4;
      }
      if (a.startsWith('pixel-')) v.element = a.slice(6) as ElementId;
      if (a.startsWith('origin:')) {
        origin = point(Number(a.split(':')[1]));
        v = { ...initial, element: origin.material, layer: 1 };
      }
      run();
    });
    const observer = new ResizeObserver(() => {
      if (!volumeView && stats && canvas) plot(canvas, stats, v.layer, v.mode, v.step, v.az, v.fixed, v.surface, v.tilt);
    });
    observer.observe(lab);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && busy) run(job?.target);
      else if (!visible && busy) {
        clearTimeout(timer);
        worker?.postMessage(null);
        if (job) job = { ...job, revision: ++revision };
      }
    });
    io.observe(lab);
    lab.classList.add('ready');
    return () => {
      clearTimeout(timer);
      stop();
      observer.disconnect();
      io.disconnect();
      worker?.terminate();
    };
  });
  $: save('mc', v);
  $: if (!volumeView && stats && canvas) plot(canvas, stats, v.layer, v.mode, v.step, v.az, v.fixed, v.surface, v.tilt);
  $: m = stats && measures(stats);
  $: l = stats?.layers[v.layer];
  $: trace = stats?.traces[0];
  $: end = trace?.length ? trace.length - 1 : 1;
  $: hit = trace?.[Math.min(end, v.step)];
  $: mat = materials[v.element];
  $: metrics =
    trace &&
    trace.slice(0, Math.min(end, v.step) + 1).reduce(
      (a, p, i) => {
        if (!i) return a;
        const prev = trace![i - 1],
          next = trace![i + 1];
        const dist = Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
        let angle = '终点';
        if (next) {
          const h = Math.hypot(next[0] - p[0], next[1] - p[1], next[2] - p[2]);
          const cos =
            [0, 1, 2].reduce((sum, k) => sum + (next[k] - p[k]) * (p[k] - prev[k]), 0) / (dist * h);
          angle = ((Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI).toFixed(1) + '°';
        }
        return { length: a.length + dist, loss: prev[3] - p[3], angle };
      },
      { length: 0, loss: 0, angle: '入射' },
    );
</script>

<div class="row transport-tabs">
  <button aria-pressed={volumeView} on:click={()=>volumeView=true}>三维作用体积</button>
  <button aria-pressed={!volumeView} on:click={()=>volumeView=false}>统计剖面与信号</button>
</div>
<div class="row transport-inputs">
  {#if origin}
    <small>选点 {origin.id} · {origin.material}（{origin.x.toFixed(3)}, {origin.y.toFixed(3)} µm）。下图用均匀块体解释信号范围，无法还原单个像素的真实轨迹。</small>
    <button on:click={(event)=>jump(event.currentTarget,'counting','focus')}>回到计数 ↓</button>
  {/if}
  {#each Object.keys(materials) as el}<button
      aria-pressed={v.element === el}
      on:click={() => {
        v.element = el as ElementId;
        run();
      }}
    >
      {el}
    </button>{/each}
  <label>
    着陆能量 <input
      type="range"
      min="1"
      max="30"
      step="0.01"
      value={v.keV}
      on:input={(e) => {
        v.keV = +e.currentTarget.value;
        run();
      }}
    />{+v.keV.toFixed(6)} keV
  </label>
  <label>
    倾角 <input
      type="range"
      min="0"
      max="70"
      step="5"
      value={v.tilt}
      on:input={(e) => {
        v.tilt = +e.currentTarget.value;
        run();
      }}
    />{v.tilt}°
  </label>
  {#if volumeView}
    <label><input style="width:auto" type="checkbox" bind:checked={v.fixed}/>锁定标尺</label>
  {/if}
  <button
    on:click={() => {
      v = { ...initial };
      run();
    }}
  >
    恢复原例
  </button>
</div>
{#if volumeView}
  <div aria-busy={busy} class="volume-wrap">
    {#if stats?.volume}
      <Volume {stats} fixed={v.fixed} tilt={v.tilt}/>
    {:else}
      <div class="waiting">{error||'正在计算散射路径与沉积分布…'}</div>
    {/if}
  </div>
{:else}
<div class="row">
  {#each channels as ch, k}<button
      aria-pressed={v.layer === k}
      on:click={() => {
        v.layer = k;
        v.mode = 0;
      }}
    >
      {k === 4 ? mat.line + ' X 射线' : ch}
    </button>{/each}
  <select aria-label="轨迹视图" bind:value={v.mode}>
    <option value={0}>统计剖面</option><option value={1}>单颗追踪</option><option value={2}>
      三维轨迹云
    </option>
  </select>
  <label>
    <input style="width:auto" type="checkbox" bind:checked={v.fixed} disabled={v.surface} />锁定标尺
  </label>
  <button aria-pressed={v.surface} on:click={() => (v.surface = !v.surface)}>表层 50 nm</button>
</div>
<div style="position:relative" aria-busy={busy}>
  <canvas
    class="plot"
    width="1000"
    height="430"
    bind:this={canvas}
    style:visibility={stats ? 'visible' : 'hidden'}
    aria-label="抽样轨迹、能量或信号权重与深度分布"
  ></canvas>
  {#if !stats}<div style="position:absolute;inset:42% 0;text-align:center">
      {error || '正在重算散射…'}
    </div>{/if}
</div>
{#if v.mode === 1 && hit}
  <div class="row">
    <label>
      碰撞序号<input type="range" min="0" max={end} bind:value={v.step} />{Math.min(v.step, end)} / {end}
    </label>
    <button on:click={() => (v.step = Math.max(0, Math.min(v.step, end) - 1))}>上一步</button><button
      on:click={() => (v.step = Math.min(end, v.step + 1))}
    >
      下一步
    </button>
    <output>深 {nm(hit[2])} · 余能 {hit[3].toFixed(1)} eV</output>{#if metrics}<small>
        程长 {nm(metrics.length)} · 段损 {metrics.loss.toFixed(1)} eV · {metrics.angle}
      </small>{/if}
  </div>
{:else if v.mode === 2}<label>
    投影方位<input type="range" min="-180" max="180" bind:value={v.az} />{v.az}°
  </label>{/if}
{/if}
{#if transportNote(v.element, v.keV)}<div class="hint">{transportNote(v.element, v.keV)}</div>{/if}
{#if stats && m && l}
  <div class="readout">
    <span>沉积 D90　{nm(m.D)}</span><span>
      {v.tilt ? '径向 R90' : '宽度 W90'}　{nm(m.R * (v.tilt ? 1 : 2))}
    </span><span>背散射 η　{(m.eta * 100).toFixed(1)}%</span><span>
      统计 {stats.count.toLocaleString()} 颗{busy ? ' · 预览' : ''}
    </span>
  </div>
  {#if !volumeView && v.layer > 0}<div class="readout">
      {v.layer === 3 ? '最深处 / 末散射' : '产生 / 逃逸'} D90　{nm(depthAt(l.source, stats.span))} / {nm(
        depthAt(l.emitted, stats.span),
      )}　{v.layer === 3 ? '出射点' : '贡献'} R90　{nm(
        v.layer === 1 || v.layer === 2 ? depthAt(l.radial, stats.span) : quantile(l.radial, stats.span),
      )}
    </div>{/if}
{/if}
{#if !volumeView}
{#if v.layer === 4}<div>
    {v.element}
    {mat.line} · 激发阈值 {mat.edge / 1000} keV · {v.keV * 1000 <= mat.edge
      ? '未达阈值'
      : '过压比 ' + ((v.keV * 1000) / mat.edge).toFixed(2)}
  </div>{/if}
<div class="hint">
  {#if v.layer === 2}回返出射轨迹的近表面能损贡献。对照 SE1 的横向半径。{:else if v.layer === 3}剖面按末散射深度与出射横坐标联合分箱。{:else if v.layer === 0 && v.mode === 0 && !v.surface}虚线标出沉积
    D90 与正入射下的 ±R90。{/if}橙线为{v.mode === 1
    ? '第 1 颗'
    : v.layer === 2 || v.layer === 3
      ? '前 48 颗中的出射轨迹'
      : '前 48 颗'}，青色为{v.mode === 2
    ? '深度分布'
    : '统计权重'}。深度曲线按各自峰值归一。落点符号放大，采用点入射。
</div>
{/if}
<div class="row">
  <button disabled={busy} on:click={() => run(16384)}>精算 16,384 颗</button><button
    on:click={() => {
      v.seed++;
      run();
    }}
  >
    另取样本
  </button><small>种子 {v.seed} · {modelVersion}</small>
</div>

{#if !volumeView && v.layer >= 1 && v.layer <= 3}<a
    class="l5-transfer"
    data-cross-chapter-link
    data-origin-anchor="ch05-transport-lab"
    href={chapter(6, 'resolution')}
    on:click={() =>
      transfer('resolution', {
        element: v.element,
        keV: v.keV,
        seed: v.seed,
        channel: v.layer === 3 ? 3 : v.layer === 2 ? 2 : 1,
        fromTilt: v.tilt,
      })}
  >
    观察信号扩散 ↗
  </a>{/if}
{#if v.keV <= 5}<a
    class="l5-transfer"
    data-cross-chapter-link
    data-origin-anchor="ch05-transport-lab"
    href={chapter(4, 'deceleration')}
    on:click={() => transfer('deceleration', { element: v.element, keV: v.keV, seed: v.seed })}
  >
    对比第四篇 {+v.keV.toFixed(6)} keV 束减速方案{v.tilt ? "（改用正入射）" : ""} ↗
  </a>{/if}

<style>
 .transport-tabs{font-size:15px}
 .transport-inputs{font-size:14px}
 .waiting{height:clamp(410px,58cqw,620px);display:grid;place-content:center;color:var(--dim)}
 @container(max-width:650px){
   .transport-tabs,.transport-inputs{font-size:13px;gap:3px 10px}
   .transport-tabs button{padding:0}
   .transport-inputs label{gap:4px}
 }
</style>
