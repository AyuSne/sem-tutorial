<script lang="ts">
  import type { SelectorOpticsResult } from '@/physics/deflector-selector';
  import type { SelectorStationState } from '../scenes/selector-scene';

  interface Props {
    seed: number;
    state: SelectorStationState;
    metrics: SelectorOpticsResult | null;
  }

  let { seed, state: s, metrics: info }: Props = $props();
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(n, min));
</script>

{#if info}
  {@const pct = info.overlap.trans * 100}
  {@const aligned = info.exitR === 0 && info.exitAngleMrad === 0}
  {@const halfW = 26}
  {@const thickPx = clamp(s.thick * 0.42, 10, 48)}
  {@const yTop = 44 - thickPx / 2}
  {@const yBot = 44 + thickPx / 2}
  {@const shiftPx = (info.overlap.delta / info.hole.um) * halfW * 2}
  {@const rC = 26}
  {@const off = Math.min(rC * 2.1, (info.overlap.delta / info.hole.um) * rC * 2)}
  {@const cx1 = 110 - off / 2}
  {@const cx2 = 110 + off / 2}
  {@const clipId = `sc-${seed}-${s.diskHole}`}

  <b>{info.stages === 4 ? '四级' : info.stages === 3 ? '三级' : '两级'} · 有效开口面积比</b>
  <div class="primary">{pct > 0 && pct < 0.1 ? '<0.1' : pct.toFixed(1)}%</div>
  <div class="outer">
    {#if info.blocked}
      完全截断 · 无出射束
    {:else if !info.tanHolePhys}
      垂直穿孔 · 完整圆斑
    {:else}
      斜穿孔道 · 部分截断
    {/if}
  </div>
  <svg class="mini" viewBox="0 0 220 196" role="img" aria-label="孔道纵剖放大与出射束斑截形">
    <g font-size="10" fill="var(--dim)">
      <text x="8" y="13">孔道纵剖放大（t = {s.thick} μm）</text>
      <text x="8" y="94">出射截面</text>
    </g>
    <rect
      x="18"
      y={yTop.toFixed(1)}
      width={110 - halfW - 18}
      height={thickPx.toFixed(1)}
      fill="var(--iron)"
      stroke="var(--stroke)"
    />
    <rect
      x={110 + halfW}
      y={yTop.toFixed(1)}
      width={202 - (110 + halfW)}
      height={thickPx.toFixed(1)}
      fill="var(--iron)"
      stroke="var(--stroke)"
    />
    {#each Array.from({ length: 13 }, (_, index) => (index + 0.5) / 13) as fraction}
      {@const start = 110 - halfW + fraction * halfW * 2}
      {@const travel = Math.min(shiftPx, 110 + halfW - start)}
      {@const end = shiftPx ? yTop + thickPx * travel / shiftPx : yBot}
      <line x1={start} y1={yTop} x2={start + travel} y2={end}
        stroke={travel < shiftPx ? 'var(--dim)' : 'var(--accent)'} stroke-width="1.5" />
      {#if travel < shiftPx}
        <circle cx={110 + halfW} cy={end} r="1.5" fill="var(--accent)" />
      {/if}
    {/each}
    <g transform={`rotate(${info.hole.ang * 180 / Math.PI} 110 141)`}>
    <defs>
      <clipPath id={clipId}>
        <circle cx={cx1.toFixed(1)} cy="141" r={rC} />
      </clipPath>
    </defs>
    <circle
      cx={cx1.toFixed(1)}
      cy="141"
      r={rC}
      fill="none"
      stroke="var(--rule)"
      stroke-dasharray="3 2"
    />
    <circle
      cx={cx2.toFixed(1)}
      cy="141"
      r={rC}
      fill="none"
      stroke="var(--rule)"
      stroke-dasharray="3 2"
    />
    <circle
      cx={cx2.toFixed(1)}
      cy="141"
      r={rC}
      clip-path={`url(#${clipId})`}
      fill={info.stages === 4 || !info.hole.ring ? 'var(--teal)' : 'var(--accent)'}
      opacity=".72"
    />
    </g>
    <text x="169" y="145" font-size="11" fill="var(--dim)">
      {info.blocked ? '完全截断' : shiftPx < 0.5 ? '完整正圆' : '双圆交集'}
    </text>
  </svg>
  <div class="components">
    <div>目标孔　{info.hole.label}</div>
    <div>横移　{+info.overlap.delta.toFixed(2)} μm</div>
    <div>入口偏移　{info.exitR === null ? '—' : info.exitR + ' μm'}</div>
    <div>近轴角　{info.exitAngleMrad === null ? '—' : info.exitAngleMrad + ' mrad'}</div>
  </div>
  <p>
    {info.blocked
      ? (s.detail ? '射线在孔壁终止，物镜入口没有出射束。' : '物镜入口不适用。虚线只表示几何延长。')
      : !aligned
        ? info.stages === 2 ? '束心曾越过光轴，到物镜入口时已再次偏离。' : '出射方向平行于轴，但位置仍有偏差。'
        : '物镜入口已归轴，位置偏差和倾角均为零。'}
    {s.detail ? '横移 = 厚度 × |tan θ|。按孔口交叠面积计算，示踪线条数不代表电流。' : s.mode === 2 ? '调整下游回正量不会改变孔内横移。' : '孔内 tan θ = ' + info.tanHolePhys + '。仅在均匀平行照明下，重叠面积比才等于入孔后的电流通过率。'}
  </p>
{/if}
