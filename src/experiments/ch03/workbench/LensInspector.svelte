<script lang="ts">
  import { type LensFieldDataset, sampleLensField } from '@/physics/lens-field';
  import type { RaySample } from '@/physics/lens-ray';
  import type { LensCalcOutput, LensStationState, SliceHit } from '../scenes/lens-scene';

  interface Props {
    state: LensStationState;
    fieldData: LensFieldDataset | null;
    calcOut: LensCalcOutput | null;
    now: RaySample | null;
    pairNow: RaySample | null;
    hits: SliceHit[];
    onProbeChange: (probeMm: number) => void;
    onVectorToggle: (vecIdx: number) => void;
  }

  let {
    state: s,
    fieldData,
    calcOut,
    now,
    pairNow,
    hits,
    onProbeChange,
    onVectorToggle,
  }: Props = $props();

  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(n, min));
  const xOf = (mm: number) => 130 + mm * 11.6;
  const fmt = (x: number) => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));

  // Mode 1: 轴上磁场曲线与探针读数
  let fieldCurve = $derived.by(() => {
    if (!fieldData || s.mode !== 1) return { path: '', probeVal: 0 };
    const I = s.I * s.sign;
    const peak = 0.25;
    let d = '';
    for (let i = 0; i <= 200; i++) {
      const bz = sampleLensField(fieldData, 0, (i - 100) / 10, I)[0];
      d += `${i ? 'L' : 'M'}${(14 + i * 1.16).toFixed(2)} ${(72 - (bz / peak) * 58).toFixed(2)}`;
    }
    const probeVal = sampleLensField(fieldData, 0, s.probe, I)[0];
    return { path: d, probeVal };
  });

  // Mode 2 / Mode 3 俯视轨迹路径
  let polarPaths = $derived.by(() => {
    if (!calcOut) return { main: '', pair: '', startX: 0 };
    const pts = calcOut.dataset.out;
    const main = pts
      .map(({ x, y }, i) => `${i ? 'L' : 'M'}${(x * 58).toFixed(2)} ${(y * 58).toFixed(2)}`)
      .join('');
    const pair =
      s.mode === 2 && s.pair && calcOut.pairDataset
        ? calcOut.pairDataset.out
            .map(({ x, y }, i) => `${i ? 'L' : 'M'}${(x * 58).toFixed(2)} ${(y * 58).toFixed(2)}`)
            .join('')
        : '';
    return { main, pair, startX: pts[0] ? pts[0].x * 58 : 0 };
  });

  // Mode 2 俯视 2D 矢量箭头与 ⊗/⊙ 符号
  let polarVectors = $derived.by(() => {
    if (s.mode !== 2 || !now || !calcOut || !fieldData) return [];
    const scale = calcOut.dataset.speed * 1.602176634e-4;
    const peakB = Math.max(0.02, Math.abs(sampleLensField(fieldData, 0, 0, s.I * s.sign)[0]));
    const specs = [
      { px: now.br * now.ux, py: now.br * now.uy, az: now.bz, col: 'var(--teal)' },
      { px: now.a, py: now.b, az: now.d, col: 'var(--accent)' },
      {
        px: now.fr * now.ux - now.ft * now.uy,
        py: now.fr * now.uy + now.ft * now.ux,
        az: now.fz,
        col: '#4a70c4',
      },
    ];
    return specs.flatMap((v, i) => {
      if (s.vector !== -1 && s.vector !== i) return [];
      const plen = Math.hypot(v.px, v.py);
      const tot = Math.hypot(plen, v.az);
      if (tot < 1e-7) return [];
      let factor = 1;
      if (i === 0) factor = Math.min(1, tot / (peakB * 0.12));
      if (i === 2) factor = Math.min(1, (tot * scale) / 45);
      if (factor <= 0.16) return [];
      if (plen >= tot * 0.08 && plen >= 1e-7) {
        return [
          {
            kind: 'arrow' as const,
            col: v.col,
            ang: (Math.atan2(v.py, v.px) * 180) / Math.PI,
            len: 12 + 16 * factor,
          },
        ];
      }
      if (Math.abs(v.az) > 1e-7) {
        return [
          {
            kind: 'axial' as const,
            col: v.col,
            rRing: 8.5 + i * 2.5,
            intoPage: v.az > 0,
          },
        ];
      }
      return [];
    });
  });

  // Mode 3 束斑截面自动缩放与锁尺
  let sliceView = $derived.by(() => {
    const allInsideHalf = hits.length > 0 && hits.every((pt) => Math.hypot(pt.x, pt.y) <= 0.5);
    const radius = !s.sliceLock && allInsideHalf ? 0.5 : 1.7;
    const size = 74 / radius;
    const halfLabel = (radius / 2).toFixed(2).replace(/\.00$/, '');
    return { radius, size, halfLabel };
  });

  function handleGraphPointerDown(e: PointerEvent) {
    const svg = e.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    svg.setPointerCapture(e.pointerId);
    const update = (ev: PointerEvent) => {
      const mm = clamp((((ev.clientX - rect.left) / rect.width) * 260 - 130) / 11.6, -10, 10);
      onProbeChange(mm);
    };
    const onMove = (ev: PointerEvent) => update(ev);
    const onEnd = () => {
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('lostpointercapture', onEnd);
    };
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('lostpointercapture', onEnd);
    update(e);
  }
</script>

{#if s.mode === 1}
  <b>轴上磁场</b>
  <div class="primary">{(fieldCurve.probeVal * 1000).toFixed(1)} mT</div>
  <svg
    class="graph"
    viewBox="0 0 260 152"
    role="img"
    aria-label="沿轴磁感应强度，可拖动探针"
    onpointerdown={handleGraphPointerDown}
  >
    <rect
      x={xOf(-1.2)}
      y="14"
      width={xOf(1.2) - xOf(-1.2)}
      height="116"
      fill="var(--teal)"
      opacity=".11"
    />
    <text x="130" y="12" text-anchor="middle" font-size="10" fill="var(--teal)">极靴窄缝 ±1.2</text>
    <text x="14" y="23" font-size="10.5" fill="var(--dim)">+250 mT</text>
    <text x="14" y="75" font-size="10" fill="var(--dim)">0</text>
    <text x="14" y="129" font-size="10.5" fill="var(--dim)">−250 mT</text>
    <path d="M14 72H246 M130 14V132" stroke="var(--rule)" fill="none" />
    <path d={fieldCurve.path} fill="none" stroke="var(--teal)" stroke-width="2.1" />
    <g transform={`translate(${xOf(s.probe)},0)`}>
      <path d="M0 14V132" stroke="currentColor" stroke-dasharray="3 4" />
      <circle cy={72 - (fieldCurve.probeVal / 0.25) * 58} r="4.2" fill="var(--teal)" />
    </g>
    <g fill="currentColor" font-size="10.5">
      <text x="14" y="147">−10</text>
      <text x="130" text-anchor="middle" y="147">0</text>
      <text x="246" text-anchor="end" y="147">10 mm</text>
    </g>
  </svg>
  <p>青绿带示极靴窄缝，拖动曲线可移探针。</p>
{:else if s.mode === 2}
  <b>沿光轴俯视</b>
  <svg class="polar" viewBox="-96 -90 192 180" role="img" aria-label="单电子沿光轴俯视轨迹与受力矢量">
    <g stroke="var(--rule)" fill="none">
      <circle r="78" />
      <circle r="39" />
      <path d="M-89 0H89M0 -88V88" />
    </g>
    <g stroke-width="1.8" fill="none">
      {#if polarPaths.pair}
        <path stroke="var(--teal)" stroke-dasharray="3 3" d={polarPaths.pair} />
      {/if}
      <path stroke="var(--accent)" d={polarPaths.main} />
    </g>
    <circle r="2" fill="currentColor" />
    <circle cx={polarPaths.startX.toFixed(1)} r="3" fill="var(--accent)" />
    {#if pairNow && polarPaths.pair}
      <circle
        r="3.6"
        fill="var(--teal)"
        transform={`translate(${(pairNow.x * 58).toFixed(2)} ${(pairNow.y * 58).toFixed(2)})`}
      />
    {/if}
    {#if now}
      <g>
        {#each polarVectors as v}
          {#if v.kind === 'arrow'}
            <path
              fill="none"
              stroke={v.col}
              stroke-width="2"
              d={`M0 0h${v.len.toFixed(1)}m-6-4 6 4-6 4`}
              transform={`translate(${(now.x * 58).toFixed(2)} ${(now.y * 58).toFixed(2)})rotate(${v.ang.toFixed(1)})`}
            />
          {:else}
            <g
              transform={`translate(${(now.x * 58).toFixed(2)} ${(now.y * 58).toFixed(2)})`}
              stroke={v.col}
              fill="none"
              stroke-width="1.6"
            >
              <circle r={v.rRing} />
              {#if v.intoPage}
                <path
                  d={`M${(-v.rRing * 0.6).toFixed(1)} ${(-v.rRing * 0.6).toFixed(1)}L${(v.rRing * 0.6).toFixed(1)} ${(v.rRing * 0.6).toFixed(1)}M${(v.rRing * 0.6).toFixed(1)} ${(-v.rRing * 0.6).toFixed(1)}L${(-v.rRing * 0.6).toFixed(1)} ${(v.rRing * 0.6).toFixed(1)}`}
                />
              {:else}
                <circle r="2.2" fill={v.col} />
              {/if}
            </g>
          {/if}
        {/each}
      </g>
      <circle
        r="4"
        fill="var(--accent)"
        transform={`translate(${(now.x * 58).toFixed(2)} ${(now.y * 58).toFixed(2)})`}
      />
    {/if}
  </svg>
  <div class="vectors">
    {#each ['磁场 B', '速度 v', '磁力 F'] as label, i}
      <button
        type="button"
        data-ui={`vec${i}`}
        aria-pressed={s.vector === i}
        onclick={() => onVectorToggle(i)}
      >
        {label}
      </button>
    {/each}
  </div>
  {#if now && calcOut}
    {@const scale = calcOut.dataset.speed * 1.602176634e-4}
    {@const vtPct = now.vt * 100}
    {@const deg = (now.theta * 180) / Math.PI}
    <div class="primary">z = {now.z.toFixed(2)} mm</div>
    <div class="components">
      <div>Bᵣ　{fmt(1000 * now.br)} mT</div>
      <div>B<sub>z</sub>　{fmt(1000 * now.bz)} mT</div>
      <div>Fᵣ　{fmt(scale * now.fr)} fN</div>
      <div>F<sub>θ</sub>　{fmt(scale * now.ft)} fN</div>
      <div>v<sub>θ</sub>/v　{Math.abs(vtPct) < 0.05 ? '0.0' : vtPct.toFixed(1)}%</div>
      <div>转角 Δθ　{Math.abs(deg) < 0.05 ? '0.0' : deg.toFixed(1)}°</div>
    </div>
  {/if}
  <p>⊗ 指向纸内（沿束向下），点矢量可单看。</p>
{:else if s.mode === 3}
  <b>近轴焦点</b>
  <div class="primary">
    {#if calcOut?.focus !== null && calcOut?.focus !== undefined}
      z = {calcOut.focus.toFixed(2)} mm
    {:else if s.I}
      域内未会聚
    {:else}
      平行入射
    {/if}
  </div>
  <div class="outer">
    外圈射线　{#if calcOut?.outer !== null && calcOut?.outer !== undefined}
      z = {calcOut.outer.toFixed(2)} mm
    {:else if s.I}
      域内未会聚
    {:else}
      平行入射
    {/if}
  </div>
  {#if s.slice}
    <svg class="polar" viewBox="-96 -90 192 180" role="img" aria-label="观察面上的束斑截面">
      <g stroke="var(--rule)" fill="none">
        <circle r="74" />
        <circle r="37" />
        <circle r="18.5" />
        <path d="M-84 0H84M0 -82V82" />
      </g>
      <g font-size="10" fill="var(--dim)">
        <text x="4" y="-77">±{sliceView.radius} mm</text>
        <text x="4" y="-39">{sliceView.halfLabel}</text>
      </g>
      {#each hits as point}
        <circle
          cx={(point.x * sliceView.size).toFixed(2)}
          cy={(point.y * sliceView.size).toFixed(2)}
          fill={point.outer ? 'var(--accent)' : 'var(--teal)'}
          r="2.35"
        />
      {/each}
    </svg>
    <p>
      外环刻度 ±{sliceView.radius} mm，橙色为外圈射线。{hits.length === 40
        ? ''
        : `仅显示仍在域内的 ${hits.length} 条射线。`}
    </p>
  {:else}
    <svg class="polar" viewBox="-96 -90 192 180" role="img" aria-label="正反向励磁俯视轨迹对照">
      <g stroke="var(--rule)" fill="none">
        <circle r="78" />
        <circle r="39" />
        <path d="M-89 0H89M0 -88V88" />
      </g>
      <g stroke-width="1.8" fill="none">
        <path transform="scale(1,-1)" stroke="var(--muted)" stroke-dasharray="4 4" d={polarPaths.main} />
        <path stroke="var(--accent)" d={polarPaths.main} />
      </g>
      <circle r="2" fill="currentColor" />
      <circle cx={polarPaths.startX.toFixed(1)} r="3" fill="var(--accent)" />
    </svg>
    <p>俯视轨迹。实线为当前旋向，虚线为反向励磁。</p>
  {/if}
{/if}
