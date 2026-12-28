<script lang="ts">
  import { onMount } from 'svelte';
  import { solidAngle, activeAngle, defaultWD, clearance, segments, mount, radians } from '../../physics/chamber';
  import { point, width } from '../../data/teaching-samples/atlas01';
  import { jump } from './shared';
  import { replay } from './replay';
  import SignalDetail from './SignalDetail.svelte';
  import { trajectories } from '../../physics/chamber-flight';
  import { frame as chamberFrame } from './chamber-camera';
  import { chamber } from './chamber-scene';
  import { restore, save, listen } from './shared';
  export let lab: HTMLElement | undefined = undefined;
  export let href = '';
  let selected = restore('chamberTrack', { index: 2 }).index;
  $: save('chamberTrack', { index: selected });
  let playing = false, phase = 1, slow = false, failed = false;
  let available = false, frame = 0, last = 0;
  function advance(now: number) {
    frame = 0;
    if (!playing || !available || document.hidden) return;
    phase = (phase + Math.min(60, now - last) / (slow ? 14800 : 4900)) % 1;
    last = now;
    schedule();
  }
  function schedule() {
    if (!frame && available && playing && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }
  const initial = { wd: defaultWD, zoom: 1, field: 21, extraction: 10, bias: 250, mode: 0, yaw: 12, pitch: 4, tilt: 0, turn: 0,
    mask: 0, inserted: true, eds: true, probe: 162 * width + 42 };
  let v = restore('chamber2', initial),
    host: HTMLDivElement,
    stage: ReturnType<typeof chamber> | undefined;
  export function framing(panel: HTMLElement) {
    if (!stage || failed || !host.clientHeight || !host.clientWidth) return;
    return {
      ...chamberFrame(v, host.clientWidth, host.clientHeight),
      yaw: v.yaw, pitch: v.pitch, height: host.clientHeight,
      top: host.getBoundingClientRect().top - panel.getBoundingClientRect().top,
    };
  }
  function seek(position: number) {
    phase = position;
    playing = false;
    const trace = tracks.flights[selected];
    v.zoom = position >= .65 && (trace?.path.at(-1)?.[0] ?? 0) <= -mount.grid ? 1.85 : 1;
    v.yaw = 12;
    v.pitch = 4;
  }
  function turn(x: number, y: number) {
    v.yaw = ((v.yaw + x + 540) % 360) - 180;
    v.pitch = Math.max(-65, Math.min(80, v.pitch + y));
  }
  let reveal: Animation | undefined;
  function updateControls(node: HTMLDivElement, mode: number) {
    let height = node.offsetHeight;
    return {
      update(next: number) {
        const before = height;
        height = node.offsetHeight;
        if (mode === next || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        mode = next;
        reveal?.cancel();
        reveal = node.animate([
          {height: before + 'px', opacity: .1, transform: 'translateY(5px)'},
          {height: height + 'px', opacity: 1, transform: 'translateY(0)'},
        ], {duration: 440, easing: 'cubic-bezier(.22,.65,.25,1)'});
      },
      destroy() { reveal?.cancel(); },
    };
  }
  function switchTo(mode: number) {
    v.mode = mode;
    v.zoom = 1;
    if (mode === 3) v.eds = true;
    v.pitch = mode === 2 ? -35 : 6;
    v.inserted = mode !== 1;

    v.yaw = mode === 2 ? 0 : 10;
  }
  onMount(() => {
    function fallback() {
      failed = true;
      playing = false;
      lab?.classList.remove('ready');
    }
    try {
      stage = chamber(host, fallback);
    } catch {
      fallback();
      return;
    }
    lab?.classList.add('ready');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function preference() {
      playing = !motion.matches;
      phase = playing ? 0 : 1;
      schedule();
    }
    preference();
    motion.addEventListener('change', preference);
    const observer = new IntersectionObserver(([entry]) => {
      available = entry.isIntersecting;
      schedule();
    });
    observer.observe(host);
    const repaint = () => stage?.draw({ ...v }, tracks);
    document.addEventListener('atlas-themechange', repaint);
    document.addEventListener('visibilitychange', schedule);
    const stop = listen(lab ?? host, (a) => {
      if (a.startsWith('ring:')) {
        const [, wd, mask, turn, probe] = a.split(':').map(Number);
        switchTo(2);
        v.tilt = 0;
        v = { ...v, wd, mask, turn, probe };
        return;
      }
      switchTo(a === 'lens' ? 1 : a === 'ring' ? 2 : 0);
      v.bias = a === 'negative' ? -50 : 250;
    });
    const key = (e: KeyboardEvent) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      turn(
        e.key === 'ArrowLeft' ? -8 : e.key === 'ArrowRight' ? 8 : 0,
        e.key === 'ArrowUp' ? 6 : e.key === 'ArrowDown' ? -6 : 0,
      );
    };
    host.addEventListener('keydown', key);
    host.onpointerdown = (e) => host.setPointerCapture(e.pointerId);
    host.onpointermove = (e) => {
      if (host.hasPointerCapture(e.pointerId)) turn(-e.movementX * 0.5, e.movementY * 0.4);
    };
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('atlas-themechange', repaint);
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', preference);
      stage?.destroy();
      stop();
      host.removeEventListener('keydown', key);
    };
  });
  let previousKey = '';
  let tracks = trajectories(v);
  $: {
    const { yaw, pitch, zoom, ...parameters } = v;
    const key = JSON.stringify(parameters);
    if (key !== previousKey) {
      previousKey = key;
      tracks = trajectories(parameters);
    }
  }
  $: if (stage) stage.draw({ ...v }, tracks);
  $: if (stage) stage.animate(phase);
  $: if (playing && stage) schedule();
  $: save('chamber2', v);
  $: gap = clearance(v.wd, v.tilt, v.inserted);
  $: edsAngle = Math.atan2(v.wd - defaultWD + mount.edsDistance * Math.sin(mount.edsAngle * radians),
    mount.edsDistance * Math.cos(mount.edsAngle * radians)) / radians;
  $: low = tracks.flights.filter(flight => flight.energy === 4);
  $: hits = low.filter(flight => flight.result === '击中闪烁体').length;
  $: fast = tracks.flights.find(flight => flight.energy === 15000);
  $: first = low.find(flight => flight.path.length > 1);
  $: end = first?.path.at(-1);
  $: sum = tracks.values.reduce((total, value) => total + value, 0);
  $: scalePercent = Math.max(5, Math.ceil(Math.max(...tracks.values) * 20) * 5);
  $: difference = tracks.values[0] + tracks.values[1] - tracks.values[2] - tracks.values[3];
  $: if (stage) stage.select(v.mode === 0 ? selected : -1);
</script>

{#if failed}
  <p>当前无法显示三维场景。<a href={href}>查看第五篇剖面</a></p>
{/if}
<div class="row modes">
  {#each ['侧装 ET', '镜筒内 In-lens', '环状分瓣 BSE', 'X 射线 EDS'] as name, index}
    <button aria-pressed={v.mode === index} on:click={() => switchTo(index)}>{name}</button>
  {/each}
  <button on:click={() => {selected = 2; v = { ...initial }}}>恢复原例</button>
</div>
<div class="chamber" bind:this={host}></div>
<div class="row playback">
  <button on:click={() => playing = !playing}>{playing ? '暂停' : '播放'}</button>
  <button aria-pressed={slow} on:click={() => slow = !slow}>慢放</button>
  <input aria-label="回放进度" type="range" min="0" max="1" step=".001" bind:value={phase} on:input={() => playing = false}/>
  <span>{replay(phase, v.mode === 0 ? tracks.flights[selected] : undefined).name}</span>
  <button on:click={() => {v.yaw = 0; v.pitch = 0}}>正视</button>
  <button on:click={() => {v.yaw = 0; v.pitch = -32}}>仰视</button>
  <button aria-pressed={v.zoom < 1} on:click={() => v.zoom = v.zoom < 1 ? 1 : 0.8}>全景</button>
  <button aria-pressed={v.zoom > 1} on:click={() => v.zoom = v.zoom > 1 ? 1 : 1.85}>{['看读出','看孔口','看分瓣','看窗口'][v.mode]}</button>
</div>
<div class="signal-controls" use:updateControls={v.mode}>
{#if gap <= 0}
  <output class="collision">台缘可能干涉 · 暂停收集，请减小倾角、退出探头或增加 WD</output>
{:else if v.mode === 0}
  <div class="row">
    {#each [250, -50] as bias}
      <button aria-pressed={v.bias === bias} on:click={() => v.bias = bias}>{bias > 0 ? '+250 V' : '−50 V'}</button>
    {/each}
    <output>SE 穿网 {low.filter(item => item.passed).length}/4 · 命中 {hits}/4</output>
    <span>BSE {fast?.result}</span>
  </div>
  <div class="row track">
    <span>追踪</span>
    {#each tracks.flights as flight, index}
      <button aria-pressed={selected === index} on:click={() => selected = index}>{index === 4 ? 'BSE' : 'SE ' + (index+1)}</button>
    {/each}
  </div>
  <SignalDetail flight={tracks.flights[selected]} lens={false} {phase} {seek}/>
  <small>青色 4&nbsp;eV，棕色 15&nbsp;keV。试 −50&nbsp;V，再用 +250&nbsp;V、WD&nbsp;8.8&nbsp;mm 追踪 SE&nbsp;3。</small>
{:else if v.mode === 1}
  <div class="row">
    <label>磁场 <input type="range" min="12" max="42" bind:value={v.field}/>{v.field} mT</label>
    <label>抽取场 <input type="range" min="4" max="20" bind:value={v.extraction}/>{v.extraction} V/mm</label>
    <output>{end ? '半径 ' + Math.hypot(end[0], end[2]).toFixed(3) + ' mm · ' + first?.result : '样品平面阻挡'}</output>
  </div>
  <SignalDetail flight={first ?? low[0]} lens={true} {phase}/>
{:else if v.mode === 2}
  {#if v.inserted}
    <div class="sectors">
      {#each segments as name, index}
        <button aria-label={(v.mask & (1 << index) ? '打开 ' : '遮住 ') + name} aria-description={'响应 ' + (tracks.values[index] * 100).toFixed(2) + '%'} aria-pressed={!!(v.mask & (1 << index))} on:click={() => v.mask ^= 1 << index}>
          {v.mask & (1 << index) ? '打开' : '遮住'} {name}
          <span class="meter" aria-hidden="true"><i style:width={10000 * tracks.values[index] / scalePercent + '%'}></i></span>
          {(tracks.values[index] * 100).toFixed(2)}%
        </button>
      {/each}
    </div>
    <div class="readout">
      <span>各瓣量程 0–{scalePercent}%</span>
      <span>每百个入射电子合计 {(sum * 100).toFixed(2)} · 左右归一差 {sum ? (difference / sum).toFixed(3) : '—'}</span>
      <span>整环 {solidAngle(v.wd).toFixed(3)} sr · 扣缝与遮片 {activeAngle(v.wd,v.mask).toFixed(3)} sr</span>
    </div>
    {#if lab}
      {#if v.tilt}<small>整帧对比使用水平样品。这里保留 {v.tilt}° 倾角。</small>{/if}
      <button on:click={(event) => jump(event.currentTarget,'contrast',['ring',v.wd,v.mask,v.turn,v.probe].join(':'))}>
      {v.tilt ? "按 0° " : "在" + point(v.probe).id}比较四瓣 ↓</button>{/if}
    <small>沿束俯视左 A、B，右 C、D。青箭头为选点法线，线条仅抽示方向。试转台 90°。</small>
  {:else}<output>探头已退出</output>{/if}
{:else}
  <output>{v.eds ? '窗口中心 · 相对台面出射角 ' + (edsAngle + v.tilt > 90 ? 180 - edsAngle - v.tilt : edsAngle + v.tilt).toFixed(1) + '° · ' + tracks.flights[0]?.result : 'EDS 已退出'}</output>
  <small>紫线表示 X 射线中心视线。改变 WD 观察瞄准偏移，输运实验仍固定 35°。</small>
{/if}
</div>
<div class="row">
  <label>WD <input type="range" min="5" max="12" step=".1" bind:value={v.wd} />{v.wd} mm</label>
  <label>倾转 <input type="range" min="0" max="70" step="5" bind:value={v.tilt}/>{v.tilt}°</label>
  <button on:click={() => v.turn = (v.turn + 1) % 4}>转台 {v.turn * 90}° ↻</button>
  {#if v.mode !== 1}<button on:click={() => v.inserted = !v.inserted}>{v.inserted ? '退出' : '插入'} BSE</button>{/if}
  <button class="mobile-reset" on:click={() => {selected = 2; v = { ...initial }}}>恢复原例</button>
  <button on:click={() => v.eds = !v.eds}>{v.eds ? '退出' : '插入'} EDS</button>
</div>
<div class="hint">
  {#if gap > 0}台缘至{v.inserted ? '探头' : '极靴护圈'}轴向余量 {gap.toFixed(2)} mm · {/if}
  {v.zoom >= 1 && Math.abs(v.yaw) <= 38 ? '局部剖切 · 全景查看支承与附件' : '拖动或方向键旋转'} · 飞行时间逐条归一，读出示意。
</div>
{#if href}<a class="continue" href={href}>带当前条件进入第五篇 →</a>{/if}

<style>
  .sectors {display:grid;gap:6px;margin:8px 0;text-align:center;font-size:13px}
  .sectors button {display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:5px;padding:4px 2px;text-align:left}
  .track {font-size:13px}
  .row.modes {margin:0 0 8px;border-bottom:1px solid var(--rule);padding-bottom:6px}
  .row.playback {margin:6px 0}
  .row.track {margin:4px 0;padding-top:4px}
  .row button[aria-pressed=true] {font-weight:600}
  .row.modes button {min-height:34px}
  .row.modes button:last-child {font-size:13px;color:var(--dim)}
  .row.modes button[aria-pressed=true] {text-decoration-thickness:2px}
  @container (max-width:560px) {
    .row.modes {display:grid;grid-template-columns:1fr 1fr;gap:3px 8px}
    .row.modes button {text-align:left}
    .row.modes button:last-child {display:none}
    .playback span {min-width:2em}
    .row.playback {display:grid; grid-template-columns:auto auto 1fr auto}
    .row.playback input {width:100%}
    .row.track {justify-content:space-between}
  }
  @container (min-width:561px) {
    .row .mobile-reset {display:none}
  }
  .row :is(button,label) {white-space:nowrap}
  .row button {padding:0;border:none}
  .row label {font-variant-numeric:tabular-nums}
  @container (max-width:480px) {
    .row.modes, .row.playback, .row.track {gap:5px 12px;font-size:13px}
    .row.playback input {width:100%}
  }
  .sectors {grid-template-columns:repeat(4,1fr)}
  .sectors .meter {display:block;width:100%;background:var(--rule)}
  .sectors i {height:5px;display:block;background:var(--teal)}
  .playback input {flex:1;min-width:68px}
  .continue {display:block;margin-top:10px;color:var(--accent)}
  .modes button:last-child {margin-left:auto}
  .signal-controls {display:flow-root;overflow:clip}
  .row.modes button:not(:last-child) {position:relative;text-decoration:none;transition:color .22s}
  .row.modes button:not(:last-child)::after {
    content:'';position:absolute;bottom:0;left:0;width:100%;height:2px;
    background:var(--accent);transform:scaleX(0);transition:transform .28s ease;
  }
  .row.modes button[aria-pressed=true]::after {transform:scaleX(1)}
  @media(prefers-reduced-motion:reduce) {
    .row.modes button:not(:last-child),.row.modes button:not(:last-child)::after {transition:none}
  }
  .chamber :global(.chamber-notes),.chamber :global(.l5-tag) {opacity:var(--note-opacity,1)}
  .chamber :global(canvas.channel-blend) {position:absolute;inset:0;pointer-events:none}
  .chamber :global(.l5-tag[hidden]) {display:none}
  .collision {color:var(--accent);font-weight:600}
  .chamber {
    position: relative;
    width: 100%;
    height: clamp(295px, 56cqw, 540px);
    touch-action: pan-y;
  }
  .chamber :global(.chamber-notes) {
    position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;
  }
  .chamber :global(canvas) {
    position: static;
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
  }
</style>
