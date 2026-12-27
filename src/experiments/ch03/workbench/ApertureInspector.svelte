<script lang="ts">
  import type { ApertureMetrics } from '@/physics/aperture-optics';
  import type { ApertureStationState } from '../scenes/aperture-scene';

  interface Props {
    state: ApertureStationState;
    metrics: ApertureMetrics | null;
  }

  let { state: s, metrics: info }: Props = $props();
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(n, min));

  const uCurvePts = Array.from({ length: 60 }, (_, i) => {
    const a = 0.4 + i * 0.11;
    const dDiff = 1.4 / a;
    const dCs = 0.18 * Math.pow(a / 1.8, 3);
    const tot = Math.hypot(dDiff, dCs);
    return `${(24 + i * 3.0).toFixed(1)} ${(124 - Math.min(102, tot * 26)).toFixed(1)}`;
  }).join(' L ');
</script>

{#if info}
  <b>{s.mode === 1 ? '对中状态' : '物镜光阑'}</b>
  {#if s.mode === 1}
    {@const bx = 110 + clamp(info.residualUm, -38, 38) * 1.35}
    {@const tx = bx + s.tilt * 2.6}
    <div class="primary">
      {info.aligned ? '已精准对中 ✓' : !info.centerPassed ? '束被钼片截断' : '偏心 / 斜入射'}
    </div>
    <div class="outer">
      过孔偏移 {info.residualUm > 0 ? '+' : ''}{info.residualUm} μm · 倾角 {s.tilt > 0 ? '+' : ''}{s.tilt.toFixed(1)} mrad
    </div>
    <svg class="mini" viewBox="0 0 220 148" role="img" aria-label="光阑对中靶心示意">
      <g stroke="var(--rule)" fill="none">
        <circle cx="110" cy="74" r="54" />
        <circle cx="110" cy="74" r="24" />
        <path d="M44 74H176M110 14V134" />
      </g>
      <circle
        cx="110"
        cy="74"
        r="24"
        fill="var(--teal)"
        opacity=".10"
        stroke="var(--teal)"
        stroke-width="1.6"
      />
      <circle
        cx={bx.toFixed(1)}
        cy="74"
        r="7"
        fill={info.centerPassed ? 'var(--accent)' : '#c93524'}
        opacity=".85"
      />
      {#if Math.abs(s.tilt) > 0.2}
        <path d={`M${bx.toFixed(1)} 74H${tx.toFixed(1)}`} stroke="var(--accent)" stroke-width="2.4" />
      {/if}
      <g font-size="10.5" fill="var(--dim)">
        <text x="110" y="144" text-anchor="middle">绿环：30 μm 光阑孔　橙点：束心位置</text>
      </g>
    </svg>
    <div class="components">
      <div>Shift　{s.shift > 0 ? '+' : ''}{s.shift} μm</div>
      <div>Tilt　{s.tilt > 0 ? '+' : ''}{s.tilt.toFixed(1)} mrad</div>
      <div>穿孔状态　{info.centerPassed ? '通过' : '截断'}</div>
      <div>物镜磁轴　{info.aligned ? '重合' : '偏移'}</div>
    </div>
    <p>先用纯平移（Shift）把电子束送入孔心，再用纯倾角（Tilt）贴合物镜磁轴。</p>
  {:else}
    {@const curX = 24 + clamp((info.alpha_mrad - 0.4) / 0.11, 0, 59) * 3.0}
    {@const curY = 124 - Math.min(102, Math.hypot(1.4 / info.alpha_mrad, 0.18 * Math.pow(info.alpha_mrad / 1.8, 3)) * 26)}
    <div class="primary">{info.hole.um} μm 孔</div>
    <div class="outer">会聚半角 α ≈ {info.alpha_mrad.toFixed(2)} mrad</div>
    <svg class="mini" viewBox="0 0 220 148" role="img" aria-label="光阑孔径与球差衍射 U 型权衡曲线">
      <path d="M22 126H204 M22 16V126" stroke="var(--rule)" fill="none" />
      <path d={`M ${uCurvePts}`} fill="none" stroke="var(--teal)" stroke-width="2.1" />
      <circle cx={curX.toFixed(1)} cy={curY.toFixed(1)} r="5" fill="var(--accent)" />
      <g font-size="10.5" fill="var(--dim)">
        <text x="26" y="24">衍射主导</text>
        <text x="200" y="24" text-anchor="end">球差主导</text>
        <text x="112" y="143" text-anchor="middle">会聚半角 α（随孔径增大）</text>
      </g>
    </svg>
    <div class="components">
      <div>相对束流　{info.relCurrent.toFixed(2)}×</div>
      <div>相对球差　{info.relCs.toFixed(2)}×</div>
      <div>相对衍射　{info.relDiff.toFixed(2)}×</div>
      <div>景深估算　{info.dof_um.toFixed(1)} μm</div>
    </div>
    <p>
      {info.hole.um <= 20
        ? '小孔切净边缘电子、景深极大，但束流小且衍射上升。'
        : info.hole.um >= 60
          ? '大孔束流充沛适合 EDS 分析，但球差骤增、景深变浅。'
          : '30 μm 是日常高分辨与信噪比的均衡档位。'}
    </p>
  {/if}
{/if}
