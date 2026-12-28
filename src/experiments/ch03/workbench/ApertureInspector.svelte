<script lang="ts">
  import type { ApertureMetrics } from '@/physics/aperture-optics';
  import type { ApertureStationState } from '../scenes/aperture-scene';

  interface Props {
    state: ApertureStationState;
    metrics: ApertureMetrics | null;
  }

  let { state: s, metrics: info }: Props = $props();
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(n, min));

  const curveY = (angle: number) =>
    124 - Math.log1p(Math.hypot(1.4 / angle, 0.18 * (angle / 1.8) ** 3)) * 40;
  const uCurvePts = Array.from({ length: 60 }, (_, index) => {
    const angle = 0.4 + index * 0.11;
    return `${(24 + index * 3.0).toFixed(1)} ${curveY(angle).toFixed(1)}`;
  }).join(' L ');
</script>

{#if info}
  <b>{s.mode === 1 ? '对中状态' : '物镜光阑'}</b>
  {#if s.mode === 1}
    {@const bx = 110 + info.residualUm * 1.6}
    {@const tx = clamp(bx + s.tilt * 2.6, 4, 216)}
    <div class="primary">
      {info.clipping === 'blocked' ? '完全截断' : info.clipping === 'partial' ? '部分截断' : info.aligned ? '已精准对中 ✓' : '整束通过 · 待对中'}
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
        r={info.beamRadiusUm * 1.6}
        fill={info.centerPassed ? 'var(--accent)' : '#c93524'}
        opacity=".85"
      />
      <circle cx={bx} cy="74" r="1.6" fill="var(--paper)" />
      {#if Math.abs(s.tilt) > 0.2}
        <path d={`M${bx.toFixed(1)} 74H${tx.toFixed(1)}`} stroke="var(--accent)" stroke-width="2.4" />
      {/if}
      <g font-size="10.5" fill="var(--dim)">
        <text x="110" y="144" text-anchor="middle">孔径 30 μm　束径 8 μm</text>
      </g>
    </svg>
    <div class="components">
      <div>Shift　{s.shift > 0 ? '+' : ''}{s.shift} μm</div>
      <div>Tilt　{s.tilt > 0 ? '+' : ''}{s.tilt.toFixed(1)} mrad</div>
      <div>束心　{info.centerPassed ? '通过' : '截断'}</div>
      <div>物镜磁轴　{info.clipping === 'blocked' ? '不适用' : info.aligned ? '重合' : '未对正'}</div>
    </div>
    <p>薄片近似。先平移到孔心，再调倾角。束心过孔时，边缘仍可能被挡住。</p>
  {:else}
    {@const curX = 24 + clamp((info.alpha_mrad - 0.4) / 0.11, 0, 59) * 3.0}
    {@const curY = curveY(info.alpha_mrad)}
    <div class="primary">{info.hole.um} μm 孔</div>
    <div class="outer">会聚半角 α ≈ {info.alpha_mrad.toFixed(2)} mrad</div>
    <svg class="mini" viewBox="0 0 220 148" role="img" aria-label="光阑孔径与球差衍射 U 型权衡曲线">
      <path d="M22 126H204 M22 16V126" stroke="var(--rule)" fill="none" />
      <path d={`M ${uCurvePts}`} fill="none" stroke="var(--teal)" stroke-width="2.1" />
      <circle cx={curX.toFixed(1)} cy={curY.toFixed(1)} r="5" fill="var(--accent)" />
      <g font-size="10.5" fill="var(--dim)">
        <text x="26" y="18">衍射主导</text>
        <text x="200" y="18" text-anchor="end">球差主导</text>
        <text x="112" y="143" text-anchor="middle">会聚半角 α →　趋势示意</text>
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
          : '30 μm 为本例比较基准。最佳孔径还取决于电压和像差。'}
    </p>
  {/if}
{/if}
