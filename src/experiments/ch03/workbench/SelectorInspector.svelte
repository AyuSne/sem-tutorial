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
  {@const angleText = info.exitAngleMrad ? `出口斜角 ${info.exitAngleMrad} mrad ⚠` : '出口归轴 θ = 0 ✓'}
  {@const posText = info.exitR
    ? `入物镜偏心 ${info.exitR > 0 ? '+' : ''}${info.exitR} μm ⚠`
    : '磁轴重合 Δr = 0 ✓'}
  {@const halfW = 26}
  {@const thickPx = clamp(s.thick * 0.42, 10, 48)}
  {@const yTop = 44 - thickPx / 2}
  {@const yBot = 44 + thickPx / 2}
  {@const shiftPx = info.tanHolePhys
    ? clamp((info.overlap.delta / info.hole.um) * halfW * 2, 0, halfW * 2.2)
    : 0}
  {@const xTopC = 110 - shiftPx / 2}
  {@const xBotC = 110 + shiftPx / 2}
  {@const effL = Math.max(110 - halfW, xBotC - halfW)}
  {@const effR = Math.min(110 + halfW, xTopC + halfW)}
  {@const rC = 26}
  {@const off = Math.min(rC * 2.1, (info.overlap.delta / info.hole.um) * rC * 2)}
  {@const cx1 = 110 - off / 2}
  {@const cx2 = 110 + off / 2}
  {@const clipId = `sc-${seed}-${s.diskHole}`}

  <b>有效通孔率</b>
  <div class="primary">{pct.toFixed(1)}%</div>
  <div class="outer">
    {#if s.mode === 2}
      {posText} · {angleText}
    {:else if info.stages === 4 || !info.hole.ring}
      垂直穿孔 · 完整圆斑
    {:else if info.blocked}
      斜穿被厚钼片完全截断 ⚠
    {:else}
      斜穿削成椭圆 · 刮壁散射
    {/if}
  </div>
  <svg class="mini" viewBox="0 0 220 170" role="img" aria-label="孔道纵剖放大与出射束斑截形">
    <g font-size="10" fill="var(--dim)">
      <text x="8" y="13">孔道纵剖放大（t = {s.thick} μm）</text>
      <text x="8" y="102">出射束斑形状</text>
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
    <polygon
      points={`${(xTopC - halfW).toFixed(1)},16 ${(xTopC + halfW).toFixed(1)},16 ${(xBotC + halfW).toFixed(1)},${yBot.toFixed(1)} ${(xBotC - halfW).toFixed(1)},${yBot.toFixed(1)}`}
      fill="#d44528"
      opacity={shiftPx > 0.5 ? 0.22 : 0}
    />
    {#if effR > effL}
      <polygon
        points={`${(effL - shiftPx).toFixed(1)},16 ${effR.toFixed(1)},16 ${(effR + shiftPx).toFixed(1)},86 ${effL.toFixed(1)},86`}
        fill="var(--accent)"
        opacity=".28"
      />
    {/if}
    <path
      d={`M${(110 - shiftPx * 0.9).toFixed(1)} 16L${(110 + shiftPx * 0.9).toFixed(1)} 86`}
      stroke="var(--accent)"
      stroke-width="2"
      stroke-dasharray={info.blocked ? '4 4' : undefined}
    />
    <defs>
      <clipPath id={clipId}>
        <circle cx={cx1.toFixed(1)} cy="134" r={rC} />
      </clipPath>
    </defs>
    <circle
      cx={cx1.toFixed(1)}
      cy="134"
      r={rC}
      fill="none"
      stroke="var(--rule)"
      stroke-dasharray="3 2"
    />
    <circle
      cx={cx2.toFixed(1)}
      cy="134"
      r={rC}
      fill="none"
      stroke="var(--rule)"
      stroke-dasharray="3 2"
    />
    <circle
      cx={cx2.toFixed(1)}
      cy="134"
      r={rC}
      clip-path={`url(#${clipId})`}
      fill={info.stages === 4 || !info.hole.ring ? 'var(--teal)' : 'var(--accent)'}
      opacity=".72"
    />
    <text x="162" y="138" font-size="11" fill="var(--dim)">
      {info.blocked ? '完全截断' : shiftPx < 0.5 ? '完整正圆' : '削成椭圆'}
    </text>
  </svg>
  <div class="components">
    <div>目标孔　{info.hole.label}</div>
    <div>板厚 t　{s.thick} μm</div>
    <div>孔内倾角　{info.tanHolePhys ? Math.round(info.tanHolePhys * 1000) : 0} mrad</div>
    <div>入口归轴　{info.exitR === 0 && info.exitAngleMrad === 0 ? '对正 ✓' : '失准 ⚠'}</div>
  </div>
  <p>
    {s.mode === 2
      ? '选非中心孔不叫偏心；只要下游归轴 Δr = 0、θ = 0，Wobble 就不会晃。'
      : info.hole.ring
        ? '三级斜穿随板厚增加急剧削扁束斑；四级垂直穿孔始终 100% 完整圆斑。'
        : '主力孔居中零偏转，避开离轴像差与偏转色散。'}
  </p>
{/if}
