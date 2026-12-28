<script lang="ts">
  import { onMount } from 'svelte';
  import { solidAngle, activeAngle, defaultWD, clearance, segments, mount, radians } from '../../physics/chamber';
  import { point, width } from '../../data/teaching-samples/atlas01';
  import { jump } from './shared';
  import { lensPath } from '../../physics/collection';
  import { chamber } from './chamber-scene';
  import { restore, save, listen } from './shared';
  export let lab: HTMLElement;
  const initial = { wd: defaultWD, bias: 250, mode: 0, yaw: 12, pitch: 4, tilt: 0, turn: 0,
    mask: 0, inserted: true, eds: true, probe: 162 * width + 42 };
  let v = restore('chamber2', initial),
    host: HTMLDivElement,
    stage: ReturnType<typeof chamber> | undefined;
  function turn(x: number, y: number) {
    v.yaw = ((v.yaw + x + 540) % 360) - 180;
    v.pitch = Math.max(-65, Math.min(80, v.pitch + y));
  }
  function switchTo(mode: number) {
    v.mode = mode;
    v.pitch = mode === 2 ? -35 : 6;
    v.inserted = mode !== 1;
    v.tilt = 0;
    v.yaw = mode === 2 ? 0 : 10;
  }
  onMount(() => {
    function fallback() {
      lab.classList.remove('ready');
    }
    try {
      stage = chamber(host, fallback);
    } catch {
      fallback();
      return;
    }
    lab.classList.add('ready');
    const stop = listen(lab, (a) => {
      if (a.startsWith('ring:')) {
        const [, wd, mask, turn, probe] = a.split(':').map(Number);
        switchTo(2);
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
      stage?.destroy();
      stop();
      host.removeEventListener('keydown', key);
    };
  });
  $: if (stage) stage.draw({ ...v });
  $: save('chamber2', v);
  $: gap = clearance(v.wd, v.tilt, v.inserted);
  $: edsAngle = Math.atan2(v.wd - defaultWD + mount.edsDistance * Math.sin(mount.edsAngle * radians),
    mount.edsDistance * Math.cos(mount.edsAngle * radians)) / radians;
  $: end = lensPath(v.wd, 0).at(-1)!;
</script>

<div class="row">
  {#each ['侧装 ET', '镜筒内 In-lens', '环状分瓣 BSE'] as name, i}
    <button aria-pressed={v.mode === i} on:click={() => switchTo(i)}>{name}</button>{/each}
  <button on:click={() => (v = { ...initial })}>恢复原例</button>
</div>
<div class="chamber" bind:this={host}></div>
<div class="row">
  {#if v.tilt}
    <output>倾转只看装配 · 回到 0° 恢复信号</output>
  {:else if v.mode === 0}
    {#each [250, -50] as bias}<button aria-pressed={v.bias === bias} on:click={() => (v.bias = bias)}>
        {bias > 0 ? '+250 V' : '−50 V'}
      </button>{/each}
  {:else if v.mode === 2}
    <output>
      {#if v.inserted}整环 Ω = {solidAngle(v.wd).toFixed(3)} sr · 扣缝与遮片 {activeAngle(v.wd,v.mask).toFixed(3)} sr{:else}探头已退出{/if}
    </output>
  {:else}<output>
      逆行 SE 抵达环面半径 {Math.hypot(end[0], end[2]).toFixed(2)} mm · {Math.hypot(end[0], end[2]) <
      0.11
        ? '穿过中心孔'
        : '击中环面'}
    </output>{/if}
  <label>WD <input type="range" min="5" max="12" step=".5" bind:value={v.wd} />{v.wd} mm</label>
  <button
    on:click={() => {
      v.yaw = 0;
      v.pitch = 0;
    }}
  >
    正视
  </button><button
    on:click={() => {
      v.yaw = 0;
      v.pitch = -32;
    }}
  >
    仰视
  </button>
</div>
<div class="row">
  <label>倾转 <input type="range" min="0" max="70" step="5" bind:value={v.tilt}/>{v.tilt}°</label>
  <button on:click={() => v.turn = (v.turn + 1) % 4}>转台 {v.turn * 90}° ↻</button>
  {#if v.mode !== 1}<button on:click={() => v.inserted = !v.inserted}>{v.inserted ? '退出' : '插入'} BSE</button>{/if}
  <button on:click={() => v.eds = !v.eds}>{v.eds ? '退出' : '插入'} EDS</button>
</div>
<div class="readout">
  <span class:collision={gap <= 0}>{gap <= 0 ? '干涉预警 · 请退出探头或增加 WD' : '台缘至' + (v.inserted ? '探头' : '极靴护圈') + '轴向余量 ' + gap.toFixed(2) + ' mm'}</span>
  {#if v.eds && !v.tilt}<span>EDS 出射角 {edsAngle.toFixed(1)}°</span>{/if}
</div>
{#if v.mode === 2 && v.inserted}
  <div class="row">
    {#each segments as name, index}
      <button aria-pressed={!!(v.mask & (1 << index))} on:click={() => v.mask ^= 1 << index}>{v.mask & (1 << index) ? '打开' : '遮住'} {name}</button>
    {/each}
    {#if !v.tilt}<button on:click={(event) => jump(event.currentTarget,'contrast',['ring',v.wd,v.mask,v.turn,v.probe].join(':'))}>
      在{point(v.probe).id}比较四瓣 ↓</button>{/if}
  </div>
{/if}
<div class="hint">
  拖动或方向键旋转 · 微区放大 · {v.mode === 0
    ? '青色 4 eV，棕色 15 keV。仅追踪至栅前或绘图边界，未判穿网与闪烁体命中。'
    : v.mode === 1
      ? '镜筒内参考构型，已撤下 BSE。匀场螺旋仅代表一种初态。'
      : '沿束俯视左 A、B，右 C、D。仰视前后翻转。青箭头为选点法线，细线只示无遮挡方向。选点移至轴心，台面为位置示意。'}
</div>

<style>
  .collision {color:var(--accent);font-weight:600}
  .chamber {
    position: relative;
    width: 100%;
    height: clamp(285px, 52cqw, 530px);
    touch-action: pan-y;
  }
  .chamber :global(canvas) {
    position: static;
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
  }
</style>
