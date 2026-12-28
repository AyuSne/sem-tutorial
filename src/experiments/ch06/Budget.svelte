<script lang="ts">
  import { onMount } from 'svelte';
  import { basic, exposure, type Mode } from '../../physics/imaging/schedule';
  import { listen, save, restore, jump } from '../ch05/shared';
  export let lab: HTMLElement;
  const options = [
    { name: '导电硬样品', mode: 'line', pA: 50, hfw: 2000, nx: 1024, passes: 8, goal: 5 },
    { name: '易荷电样品', mode: 'frame', pA: 8, hfw: 3000, nx: 1024, passes: 16, goal: 10 },
    { name: '纳米暗缝', mode: 'dcfi', pA: 15, hfw: 1000, nx: 1024, passes: 16, goal: 2 },
  ];
  let v = restore('6-budget', { ...options[2], budget: 10 });
  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, () => (v = { ...options[2], budget: 10 }));
  });
  $: save('6-budget', v);
  $: total = (v.budget * 1e6) / (v.nx * v.nx * 0.75);
  $: a = exposure(
    { ...basic, mode: v.mode as Mode, nx: v.nx, ny: v.nx * 0.75, passes: v.passes, total },
    v.hfw,
    v.pA,
  );
  let items: [string, number, string][];
  $: items = [
    ['目标跨格', v.goal / a.pitch / 4, (v.goal / a.pitch).toFixed(2) + ' 格'],
    ['像素 SNR', Math.sqrt(0.1 * a.incident) / 40, Math.sqrt(0.1 * a.incident).toFixed(1)],
    ['连续驻留', a.dwell / 30, +a.dwell.toFixed(4) + ' μs'],
    ['重访间隔', a.revisit / 1e6, a.revisit ? (a.revisit / 1000).toFixed(2) + ' ms' : '单次'],
    ['面积剂量', a.dose / 5000, +a.dose.toFixed(1) + ' e⁻/nm²'],
  ];
</script>

<div class="row">
  {#each options as opt}<button
      aria-pressed={v.name === opt.name}
      on:click={() => (v = { ...opt, budget: v.budget })}
    >
      {opt.name}
    </button>{/each}
</div>
<div class="row">
  <label>预算<input type="range" min="1" max="24" bind:value={v.budget} />{v.budget} s</label>
  <label>束流<input type="range" min="1" max="100" bind:value={v.pA} />{v.pA} pA</label>
  <select bind:value={v.nx} aria-label="预算像素数">
    {#each [1024, 2048, 4096] as x}<option value={x}>{x} px</option>{/each}
  </select>
  <select bind:value={v.mode} aria-label="预算策略">
    <option value="slow">慢扫</option><option value="line">线平均</option><option value="frame">
      帧平均
    </option><option value="dcfi">DCFI</option>
  </select>
</div>
<div class="sheet">
  <div class="chart-labels">
    <span>目标 {v.goal} nm　HFW {v.hfw} nm　{a.pitch.toFixed(3)} nm/px</span><span>
      每点 {a.visits} 次 · 累计 {total.toFixed(3)} μs
    </span>
  </div>
  {#each items as item}<div class="budget-row">
      <span>{item[0]}</span>
      <div class="track"><i style:width={Math.min(100, 100 * item[1]) + '%'}></i></div>
      <output>{item[2]}</output>
    </div>{/each}
  <small>各行满刻度依次为 4 格、40、30 μs、1 s、5000 e⁻/nm²。超过刻度看读数。</small>
</div>
<div class="row">
  <span>
    {v.name === '易荷电样品'
      ? '比较连续驻留与泄放间隔。'
      : v.name === '纳米暗缝'
        ? '固定时间，提高像素数会减少每格计数。'
        : '比较重访间隔与工频周期。'}
  </span>
  <button
    disabled={total < 0.1 || total > 32}
    on:click={(e) => jump(e.currentTarget, 'scan', ['budget', v.mode, total, v.pA, a.visits].join(':'))}
  >
    用此驻留和束流试扫 ↑
  </button>
</div>
<small>
  {total < 0.1 || total > 32
    ? '总驻留超出试扫范围 0.1～32 μs。'
    : '试扫沿用剂量条件，采用 512 × 384 测试区，整帧时间另计。'}实际硬件另受读出带宽限制。
</small>
