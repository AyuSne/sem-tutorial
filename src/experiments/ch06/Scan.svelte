<script lang="ts">
  import { onMount } from 'svelte';
  import { take,chapter,transfer } from '../../stores/experiment-transfer';
  import { point } from '../../data/teaching-samples/atlas01';
  import { standard, integrate, region, type Series } from '../../physics/imaging/scan';
  import { schedule, type Mode } from '../../physics/imaging/schedule';
  import { listen, save, restore, jump } from '../ch05/shared';
  import { compute } from './compute';
  import { keep } from './selected';
  import View from './View.svelte';
  import Curve from './Curve.svelte';
  export let lab: HTMLElement;
  const initial = { ...standard, probe: -1 };
  const carry = take<typeof initial>('scan');
  let v = { ...restore('6-scan', initial), ...carry };
  if (carry) v = { ...initial, ...carry, pattern: 'atlas', speed: 0 };
  let engine: ReturnType<typeof compute<'acquire'>> | undefined;
  let series: Series | undefined,
    progress = 1,
    playing = false,
    average = true,
    interval: ReturnType<typeof setInterval>,
    visible = false;
  const modes: Mode[] = ['slow', 'line', 'frame', 'dcfi'];
  const names = ['慢扫', '线平均', '帧平均', 'DCFI'];
  function switchMode(m: Mode) {
    v.mode = m;
    v.passes = m === 'line' ? 8 : m === 'slow' ? 1 : 16;
    average = true;
  }
  function preset(a: string) {
    if (a.startsWith('budget:')) {
      const [, m, t, p, k] = a.split(':');
      average = true;
      v = { ...initial, mode: m as Mode, total: +t, pA: +p, passes: +k };
    } else {
      v = { ...initial };
      if (a === 'line') switchMode('line');
      if (a === 'ghost' || a === 'sum') switchMode('frame');
      average = a !== 'sum';
    }
  }
  onMount(() => {
    engine = compute(lab, 'acquire', (data) => {
      series = data;
      progress = 1;
      playing = false;
    });
    const io = new IntersectionObserver((entries) => {
      visible = entries.at(-1)!.isIntersecting;
      if (!visible) playing = false;
    });
    io.observe(lab);
    lab.classList.add('ready');
    const stop = listen(lab, preset);
    return () => {
      stop();
      io.disconnect();
      clearInterval(interval);
      engine?.destroy();
    };
  });
  $: save('6-scan', v);
  $: cfg = v.pattern === 'atlas' ? { ...v, nx: 320, ny: 240, pitch: 50 } : v;
  $: loc = region(cfg);
  $: engine?.request(cfg);
  $: clock = schedule(cfg);
  $: max = 128 * clock.visits;
  $: cursor = Math.max(0, Math.round(progress * max) - 1);
  $: row = v.mode === 'line' ? Math.floor(cursor / clock.visits) : cursor % 128;
  $: k = v.mode === 'line' ? cursor % clock.visits : Math.floor(cursor / 128);
  $: time = clock.time(loc.px, loc.oy + row, k);
  $: first = clock.time(loc.px, loc.py, 0);
  $: visited =
    v.mode === 'line'
      ? row < loc.py - loc.oy
        ? 0
        : row === loc.py - loc.oy
          ? k + 1
          : clock.visits
      : k + Number(row >= loc.py - loc.oy);
  $: shift = series?.shifts[k];
  $: truth = series?.truth[k];
  $: if (playing) {
    clearInterval(interval);
    interval = setInterval(() => {
      if (visible && playing) {
        progress = Math.min(1, progress + 1 / 96);
        if (progress === 1) playing = false;
      }
    }, 60);
  } else clearInterval(interval);
  function step(amount: number) {
    playing = false;
    progress = Math.max(1 / max, Math.min(1, (cursor + 1 + amount) / max));
  }
  function partial(s: Series, k: number, row: number, aligned: boolean, average: boolean, mode: Mode) {
    if (mode === 'line') {
      const values = s.frames[0].map((_, i) => {
        const y = Math.floor(i / 128);
        const count = y < row ? s.frames.length : y === row ? k + 1 : 0;
        let sum = 0;
        for (let j = 0; j < count; j++) sum += s.frames[j][i];
        return sum / s.scale / (average ? Math.max(1, count) : 1);
      });
      return { image: values, used: k + 1, coverage: null };
    }
    const count = k + 1;
    const result = integrate(s, count, aligned, average);
    if (row < 127) {
      const previous = k ? integrate(s, k, aligned, average) : null;
      const dy = aligned ? s.shifts[k].y : 0;
      for (let i = 0; i < result.image.length; i++)
        if (Math.ceil(Math.floor(i / 128) + dy) > row) result.image[i] = previous?.image[i] ?? 0;
    }
    return result;
  }
  $: raw = series && partial(series, k, row, false, average, v.mode);
  $: aligned = series && partial(series, k, row, true, average, v.mode);
  $: paths = series && [
    Float64Array.from(series.truth, (p) => 0.1 + p.x / 45),
    Float64Array.from(series.shifts, (p) => (p.ok ? 0.1 + p.x / 45 : 0)),
  ];
  function inspect(e: MouseEvent) {
    if (!aligned) return;
    keep(
      aligned.image.map((x) => Math.min(1, Math.max(0, x))),
      cfg.pitch,
      names[modes.indexOf(v.mode)],
      cfg.pattern === 'atlas' ? region(cfg).index : undefined,
    );
    jump(e.currentTarget, 'metrology', 'inspect');
  }
</script>

<div class="row">
  {#each modes as mode, i}<button aria-pressed={v.mode === mode} on:click={() => switchMode(mode)}>
      {names[i]}
    </button>{/each}
  <select aria-label="配准纹理" bind:value={v.pattern}>
    {#if v.probe >= 0}<option value="atlas">样品 01</option>{/if}<option value="gold">
      Au on C
    </option><option value="flat">平坦区</option><option value="bars">周期条纹</option>
  </select>
  <button on:click={() => preset('reset')}>恢复原例</button>
</div>
{#if v.probe >= 0}<small>
    沿用样品 01 · {point(v.probe).id}（{point(v.probe).x.toFixed(3)}, {point(v.probe).y.toFixed(3)} µm）的计数条件 · {v.pattern === 'atlas'
      ? '原位置，50 nm/px'
      : '已切至纳米测试区'}
  </small>{/if}
<div class="row">
  <label>
    总驻留<input type="range" min=".1" max="32" step=".1" bind:value={v.total} />{v.total.toFixed(1)} μs
  </label>
  <a data-cross-chapter-link data-origin-anchor="ch06-scan-lab" href={chapter(7,'motion')} on:click={()=>transfer('motion',cfg)}>沿用扫描条件观察环境扰动 ↗</a>
  {#if v.gun}<a data-cross-chapter-link data-origin-anchor="ch06-scan-lab" href={chapter(2,'compare')} on:click={()=>transfer('compare',{gun:v.gun,currentPa:v.pA,voltageKv:v.voltageKv,alphaMrad:v.alphaMrad,mode:0,dwell:v.total,ripple:v.ripple,detail:v.ripple?'flash':''})}>追溯电子源 ↗</a><small>发射波动 ±{v.ripple??0}%</small>{/if}
  <label>束流<input type="range" min="1" max="100" step="any" bind:value={v.pA} />{+v.pA.toPrecision(4)} pA</label>
  {#if v.mode !== 'slow'}<select aria-label="重复访问次数" bind:value={v.passes}>
      {#each [1, 2, 4, 8, 16, 32] as count}<option value={count}>{count} 遍</option>{/each}
    </select>{/if}
  <label>
    漂移 X<input type="range" min="0" max="3" step=".1" bind:value={v.speed} />{v.speed} nm/s
  </label>
</div>
{#if series && aligned && raw && shift && truth}
  <div class="sheet">
    <div class="strip">
      <View
        label={'第 ' + (k + 1) + ' 遍 · 完整读出'}
        data={series.frames[k]}
        factor={1 / series.scale}
        span={128 * cfg.pitch}
        marker={row}
      >
        <svg viewBox="0 0 128 128">
          <circle
            cx={loc.px - loc.ox + 0.5}
            cy={loc.py - loc.oy + 0.5}
            r="2.3"
            stroke="#65c5b7"
            fill="none"
            stroke-width=".65"
          />
        </svg>
      </View>
      <View
        label={v.mode === 'line' ? '逐行累积' : '直接叠加'}
        data={raw.image}
        span={128 * cfg.pitch}
      />
      <View
        label={v.mode === 'dcfi' ? '配准后 · ' + aligned.used + ' 帧' : '静止参考 · 无噪声'}
        data={v.mode === 'dcfi' ? aligned.image : series.expected}
        span={128 * cfg.pitch}
      />
    </div>
    {#if v.mode === 'dcfi' && paths && v.passes > 1}
      <Curve lines={paths} labels={['选点 X 真值', '配准估计 · 虚线，拒绝帧落底']} dots />
    {/if}
  </div>
  <div class="row">
    <button
      on:click={() => {
        if (progress === 1) progress = 1 / max;
        playing = !playing;
      }}
    >
      {playing ? '暂停' : '播放'}
    </button>
    <button on:click={() => step(-1)}>上一行</button><input
      class="timeline"
      aria-label="采集时间轴"
      type="range"
      min={1 / max}
      max="1"
      step={1 / max}
      bind:value={progress}
      on:input={() => (playing = false)}
    />
    <button on:click={() => step(1)}>下一行</button><button on:click={() => step(max)}>末尾</button>
  </div>
  {#if v.mode === 'dcfi' || v.mode === 'frame'}<div class="thumbs">
      {#each series.frames as _, i}<button
          aria-pressed={i === k}
          class:bad={!series.shifts[i].ok}
          on:click={() => {
            playing = false;
            progress = (i + 1) / clock.visits;
          }}
        >
          {i + 1}{series.shifts[i].ok ? '' : ' ×'}
        </button>{/each}
    </div>{/if}
  <div class="readout">
    第 {loc.oy + row + 1} 行 · 列 {loc.px + 1}　{(time / 1e6).toFixed(4)} s / {(
      clock.elapsed / 1e6
    ).toFixed(4)} s　单次 {+clock.dwell.toFixed(4)} μs　{clock.revisit
      ? '重访间隔 ' + (clock.revisit / 1000).toFixed(3) + ' ms'
      : '选点访问 ' + (first / 1e6).toFixed(4) + ' s'}
  </div>
  {#if v.mode === 'dcfi'}
    <div class="readout">
      真值 ({truth.x.toFixed(2)}, {truth.y.toFixed(2)}) px
      {#if k === 0}首帧参考{:else if shift.ok}
        估计 ({shift.x.toFixed(2)}, {shift.y.toFixed(2)}) px　残差 {Math.hypot(
          shift.x - truth.x,
          shift.y - truth.y,
        ).toFixed(3)} px
      {:else}<span class="bad">配准不可靠，已排除本帧</span>{/if}
      {#if k > 0}峰 / 旁瓣 RMS {shift.score.toFixed(1)}{/if}
      {#if progress === 1 && aligned.coverage}共同覆盖 {(
          (aligned.coverage.filter((n) => n === aligned.used).length / 16384) *
          100
        ).toFixed(1)}%{/if}
    </div>
  {/if}
  <div class="readout">
    选点 ({loc.px + 1}, {loc.py + 1}) · {visited
      ? '第 ' + visited + ' 遍时刻 ' + (clock.time(loc.px, loc.py, visited - 1) / 1e6).toFixed(6) + ' s'
      : '尚未到达'} · 原始累计 {+series.frames
      .slice(0, visited)
      .reduce((sum, a) => sum + a[loc.index], 0)
      .toFixed(2)} e⁻
  </div>
  {#if v.hz || v.curved}<div class="bad">
      整帧平移无法消除帧内弯曲。相关峰通过也可能留有局部误差。
    </div>{/if}
  {#if series.outside}<small>运动超出标样，缺失区置零。</small>{/if}
{:else}<div style="min-height:310px">正在按像素访问时刻采集…</div>{/if}
<div class="row">
  <button aria-pressed={!average} on:click={() => (average = !average)}>
    {average ? '平均 → 直接积分' : '积分 → 平均'}
  </button>
  <label>
    工频<select bind:value={v.hz}>
      <option value={0}>关</option><option value={50}>50 Hz</option><option value={60}>60 Hz</option>
    </select>
  </label>
  <label>
    读噪<select bind:value={v.read}>
      <option value={0}>关</option><option value={3}>3 e⁻</option><option value={10}>10 e⁻</option>
    </select>
  </label>
  <label><input type="checkbox" bind:checked={v.curved} />非线性漂移</label>
  <button disabled={!series || progress !== 1} on:click={inspect}>测量合成结果 ↓</button>
</div>
<small>
  {cfg.nx} × {cfg.ny} · {cfg.pitch} nm/px · 时间轴回放局部各行。左图预览该遍读出，配准使用完整局部帧。灰度按单遍满量程显示，积分可截断。{v.mode ===
  'dcfi'
    ? '排除帧不计入平均，只有首帧时保留原图。'
    : '切至 DCFI 查看位移估计。'}
</small>
