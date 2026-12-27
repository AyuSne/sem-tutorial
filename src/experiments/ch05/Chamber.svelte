<script lang="ts">
  import { onMount } from 'svelte';
  import { solidAngle } from '../../physics/detector-response';
  import { lensPath } from '../../physics/collection';
  import { chamber } from './chamber-scene';
  import { restore, save, listen } from './shared';
  export let lab: HTMLElement;
  const initial = { wd: 8.5, bias: 250, mode: 0, yaw: 22, pitch: 12 };
  let v = restore('chamber', initial),
    host: HTMLDivElement,
    stage: ReturnType<typeof chamber> | undefined;
  function turn(x: number, y: number) {
    v.yaw = ((v.yaw + x + 540) % 360) - 180;
    v.pitch = Math.max(-44, Math.min(80, v.pitch + y));
  }
  function switchTo(mode: number) {
    v.mode = mode;
    v.pitch = mode === 2 ? -18 : 10;
    v.yaw = mode === 1 ? 8 : 22;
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
  $: save('chamber', v);
  $: end = lensPath(v.wd, 0).at(-1)!;
</script>

<div class="row">
  {#each ['侧装 ET', '镜筒内 In-lens', '环状分瓣 BSE'] as name, i}
    <button aria-pressed={v.mode === i} on:click={() => switchTo(i)}>{name}</button>{/each}
  <button on:click={() => (v = { ...initial })}>恢复原例</button>
</div>
<div class="chamber" bind:this={host}></div>
<div class="row">
  {#if v.mode === 0}
    {#each [250, -50] as bias}<button aria-pressed={v.bias === bias} on:click={() => (v.bias = bias)}>
        {bias > 0 ? '+250 V' : '−50 V'}
      </button>{/each}
  {:else if v.mode === 2}
    <output>
      Ω = {solidAngle(v.wd).toFixed(3)} sr · 上半球 {((100 * solidAngle(v.wd)) / (2 * Math.PI)).toFixed(
        1,
      )}%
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
<div class="hint">
  拖动或方向键旋转 · 微区放大，橙色主束向下。{v.mode === 0
    ? '青色为 4 eV 电子，棕色为 15 keV 对照。左侧栅网后为闪烁体和光导。'
    : v.mode === 1
      ? '青色为轴向场中的螺旋路径。中心孔半径 0.11 mm，过孔时未被环面截获。'
      : '仰视极靴下方左右半环，黄铜色为左半，青色为右半。射线只标出接收方向，数量不代表强度。'}
</div>

<style>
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
