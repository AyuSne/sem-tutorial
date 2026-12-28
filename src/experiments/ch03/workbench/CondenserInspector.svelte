<script lang="ts">
  import type { CondenserOpticsResult } from '@/physics/condenser-optics';
  import type { CondenserStationState } from '../scenes/condenser-scene';

  interface Props {
    state: CondenserStationState;
    metrics: CondenserOpticsResult | null;
  }

  let { state: s, metrics: info }: Props = $props();
  const percent = (ratio: number) => (ratio * 100).toLocaleString('zh-CN', { maximumSignificantDigits: 3 }) + '%';
  const sy = (z: number) => 14 + z * 0.55;
</script>

{#if info}
  {@const spray = sy(152)}
  {@const y1 = sy(0)}
  {@const yc1 = sy(100)}
  {@const yd2 = sy(info.zD2)}
  {@const yc2 = sy(210)}
  {@const yd3 = sy(info.zD3)}
  {@const yap = sy(262)}
  {@const ylock = sy(info.zLock)}
  <b>总缩小倍数</b>
  <div class="primary">{info.mTotal.toFixed(1)}×</div>
  <div class="outer">
    {#if s.mode === 1}
      {Math.abs(info.drift) < 0.05
        ? 'd₃ 锁死在 232 mm · 物镜不失焦'
        : `d₃ 漂移 ${info.drift > 0 ? '+' : ''}${info.drift.toFixed(1)} mm · 物镜失焦`}
    {:else}
      两道光阑后剩余 {percent(info.transRatio)}
    {/if}
  </div>
  <svg class="mini" viewBox="0 0 220 176" role="img" aria-label="两级聚光镜轴向束腰位置与比例">
    <path d="M110 8V170" stroke="var(--rule)" stroke-dasharray="3 3" />
    <path d={`M62 ${yc1}H158 M62 ${yc2}H158`} stroke="var(--stroke)" stroke-width="2.5" />
    <path d={`M55 ${yap}H102 M118 ${yap}H165`} stroke="var(--ink)" stroke-width="3" />
    {#if s.mode === 1}
      <path d={`M48 ${ylock}H172`} stroke="var(--teal)" stroke-width="1.3" stroke-dasharray="4 3" />
    {/if}
    <path d={`M55 ${spray}H96 M124 ${spray}H165`} stroke="var(--ink)" stroke-width="3" />
    {#each info.tracks as track}
      <polyline points={track.segs.map(([axial, radius]) => {
        const aperture = axial === 152 ? 50 : axial === 262 ? 15 : 0;
        const open = axial === 152 ? 14 : 8;
        const extent = aperture
          ? Math.abs(radius) < aperture ? open * Math.abs(radius) / aperture
            : open + (42 - open) * (1 - aperture / Math.abs(radius))
          : 40 * Math.tanh(Math.abs(radius) / 48);
        return (110 + Math.sign(radius) * Math.sign(track.cs) * extent) + ',' + sy(axial);
      }).join(' ')} stroke={track.passed ? 'var(--accent)' : 'var(--dim)'}
        stroke-opacity={track.passed ? 0.55 : 0.24} fill="none" />
    {/each}
    <circle cx="110" cy={yd2} r="3.5" fill="var(--teal)" />
    <circle cx="110" cy={yd3} r="3.8" fill="var(--accent)" />
    <g font-size="10.5" fill="var(--dim)">
      <text x="16" y={y1 + 4}>d₁</text>
      <text x="16" y={yc1 + 4}>C1</text>
      <text x="16" y={yc2 + 4}>C2</text>
      <text x="4" y={spray + 4}>喷射光阑</text>
      <text x="4" y={yap + 4}>物镜光阑</text>
      <text x="172" y={yd2 + 4} fill="var(--teal)">d₂</text>
      <text x="172" y={yd3 + 4} fill="var(--accent)">d₃</text>
    </g>
  </svg>
  <div class="components">
    <div>喷射孔后　{percent(info.sprayRatio)}</div>
    <div>物镜孔后　{percent(info.transRatio)}</div>
    <div>C1 缩小　{info.m1.toFixed(1)}×</div>
    <div>C2 缩小　{info.m2.toFixed(1)}×</div>
    <div>d₂ 束腰　{+info.d2.toPrecision(3)} μm</div>
    <div>d₃ 束腰　{+info.d3.toPrecision(3)} μm</div>
  </div>
  <p>
    {#if s.mode === 1}
      {s.zoomLock
        ? '调 C1 改变束流时，C2 同步补偿让 d₃ 高度纹丝不动。'
        : '关闭联动后，改 C1 会让下游 d₃ 上下漂移导致物镜失焦。'}
    {:else}
      两处占比均以入射电流为基准。射线按区间加权，条数不代表电流。
    {/if}
  </p>
{/if}
