<script lang="ts">
  import { onMount } from 'svelte';
  import { withBase } from '../../data/catalog';
  import { loadLensField, type LensFieldDataset } from '../../physics/lens-field';
  import {
    computeComaRings,
    computeDistortionField,
    computeFieldCurvature,
    computeProbePSF,
    convolveSpecimenWithPSF,
    traceNumericalComaRings,
    traceNumericalDistortionGrid,
  } from '../../physics/aberration';
  import { specimen } from '../../physics/imaging/optics';
  import { listen, restore, save } from '../ch05/shared';
  import View from '../ch06/View.svelte';

  export let lab: HTMLElement;

  const init = {
    tab: 'coma' as 'coma' | 'curvature' | 'distortion',
    // 彗差
    comaNm: 1.8,
    comaAngleDeg: 0,
    compareAstig: false,
    showRk4Coma: false,
    // 场曲
    hfwUm: 1200,
    focusShiftUm: 0,
    sampleTiltDeg: 0,
    dynamicFocus: false,
    // 畸变
    k3Radial: 0.09,
    kSpiral: 0.04,
    distHfwUm: 500,
    calibrated: false,
    showRk4Dist: false,
    rk4PivotCenter: false,
  };

  let v = restore('4-offaxis', init);
  let fieldDataset: LensFieldDataset | null = null;
  let loadingField = false;

  async function ensureField() {
    if (fieldDataset || loadingField) return;
    loadingField = true;
    try {
      fieldDataset = await loadLensField(withBase('data/lens-field.json', import.meta.env.BASE_URL));
    } catch {
      fieldDataset = null;
    } finally {
      loadingField = false;
    }
  }

  function applyAction(a: string) {
    if (a === 'coma') {
      v = { ...v, tab: 'coma', comaNm: 2.0, compareAstig: false };
    } else if (a === 'curvature') {
      v = { ...v, tab: 'curvature', focusShiftUm: 0, sampleTiltDeg: 0, dynamicFocus: false };
    } else if (a === 'dynamic-focus') {
      v = { ...v, tab: 'curvature', sampleTiltDeg: 25, dynamicFocus: true };
    } else if (a === 'pincushion') {
      v = { ...v, tab: 'distortion', k3Radial: 0.12, kSpiral: 0, calibrated: false };
    } else if (a === 'spiral') {
      v = { ...v, tab: 'distortion', k3Radial: 0.04, kSpiral: 0.09, calibrated: false };
    } else {
      v = { ...init };
    }
  }

  onMount(() => {
    lab.classList.add('ready');
    if (v.showRk4Coma || v.showRk4Dist) ensureField();
    return listen(lab, applyAction);
  });

  $: save('4-offaxis', v);
  $: if ((v.showRk4Coma || v.showRk4Dist) && !fieldDataset) ensureField();

  // 1. 彗差计算（与对称像散同屏对比）
  const gold128 = specimen(128, 0.5, 'gold');
  const gold64 = specimen(64, 0.75, 'gold');

  $: comaRings = computeComaRings(v.comaNm, v.comaAngleDeg);
  $: comaPsf = computeProbePSF(
    {
      voltageKv: 10,
      alphaMrad: 8,
      defocusNm: v.compareAstig ? -320 : 0,
      csMm: 0,
      ccMm: 0,
      deltaEEv: 0,
      astigNm: v.compareAstig ? 640 : 0,
      astigAngleDeg: v.comaAngleDeg,
      comaNm: v.compareAstig ? 0 : v.comaNm,
      comaAngleDeg: v.comaAngleDeg,
      sourceNm: 0.35,
      includeDiffraction: true,
    },
    { grid: 128, pitchNm: 0.5, rings: 20 },
  );
  $: comaImg = convolveSpecimenWithPSF(gold128, comaPsf, 0.14);
  $: rk4Coma = v.showRk4Coma && fieldDataset ? traceNumericalComaRings(fieldDataset, 1.8, 15, 0.045, 0.65) : null;

  // 2. 场曲计算与 3×3 局部清晰度成像
  $: fc = computeFieldCurvature({
    hfwUm: v.hfwUm,
    petzvalKappaUmPerMm2: 140,
    focusShiftUm: v.focusShiftUm,
    sampleTiltDeg: v.sampleTiltDeg,
    dynamicFocus: v.dynamicFocus,
    alphaMrad: 5,
  });
  $: fcYMax = Math.max(
    120,
    Math.abs(fc.sliceProfile[0].sampleZUm) + 90,
    Math.abs(fc.sliceProfile[0].bowlZUm) + 90,
  );
  const fcMapX = (y: number, hfw: number) => 36 + ((y + hfw / 2) / hfw) * 316;
  const fcMapZ = (z: number, maxZ: number) => 105 + (z / maxZ) * 82;

  $: fcImages = fc.zones.map((z) => {
    // 将微米级残余离焦在局部 48 nm 教学微区窗上映射到可分辨的物理离焦模糊（标注微区放大对照）
    const mappedDefocusNm = Math.max(-1800, Math.min(1800, z.residualDefocusUm * 16));
    const psf = computeProbePSF(
      {
        voltageKv: 10,
        alphaMrad: 6,
        defocusNm: mappedDefocusNm,
        csMm: 0,
        ccMm: 0,
        deltaEEv: 0,
        astigNm: 0,
        astigAngleDeg: 0,
        sourceNm: 0.6,
        includeDiffraction: true,
      },
      { grid: 64, pitchNm: 0.75, rings: 12 },
    );
    return convolveSpecimenWithPSF(gold64, psf, 0.14);
  });

  // 3. 畸变网格与角落清晰颗粒放大窗
  $: dist = computeDistortionField({
    k3Radial: v.k3Radial,
    kSpiral: v.kSpiral,
    hfwUm: v.distHfwUm,
    calibrated: v.calibrated,
  });
  const sharpCornerPsf = computeProbePSF(
    {
      voltageKv: 10,
      alphaMrad: 5.5,
      defocusNm: 0,
      csMm: 2,
      ccMm: 4,
      deltaEEv: 0.6,
      astigNm: 0,
      astigAngleDeg: 0,
      sourceNm: 0.4,
    },
    { grid: 128, pitchNm: 0.5, rings: 16 },
  );
  const sharpCornerImg = convolveSpecimenWithPSF(gold128, sharpCornerPsf, 0.14);
  $: rk4Dist =
    v.showRk4Dist && fieldDataset
      ? traceNumericalDistortionGrid(fieldDataset, 1.8, 15, 0.055, 3, v.rk4PivotCenter ? 0 : -10)
      : null;

  function drawTile(canvas: HTMLCanvasElement, data: Float64Array) {
    const n = Math.sqrt(data.length);
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d')!;
    const im = ctx.createImageData(n, n);
    for (let i = 0; i < data.length; i++) {
      const g = Math.max(0, Math.min(255, Math.round(data[i] * 255)));
      im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g;
      im.data[4 * i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }

  function tileAction(node: HTMLCanvasElement, data: Float64Array) {
    drawTile(node, data);
    return {
      update(next: Float64Array) {
        drawTile(node, next);
      },
    };
  }
</script>

<div class="row">
  <button aria-pressed={v.tab === 'coma'} on:click={() => (v.tab = 'coma')}>① 彗差（单边拖尾）</button>
  <button aria-pressed={v.tab === 'curvature'} on:click={() => (v.tab = 'curvature')}>② 场曲与动态聚焦</button>
  <button aria-pressed={v.tab === 'distortion'} on:click={() => (v.tab = 'distortion')}>③ 畸变（不糊只歪）</button>
  <button on:click={() => (v = { ...init })}>恢复原例</button>
</div>

{#if v.tab === 'coma'}
  <div class="row">
    <label>彗差尺度 Bc <input type="range" min="0" max="3.2" step="0.1" bind:value={v.comaNm} disabled={v.compareAstig} />{v.comaNm.toFixed(1)} nm</label>
    <label>方向角 <input type="range" min="-180" max="180" step="10" bind:value={v.comaAngleDeg} />{v.comaAngleDeg}°</label>
    <button on:click={() => ((v.comaNm = 0), (v.compareAstig = false))}>光阑对中归零</button>
    <button aria-pressed={v.compareAstig} on:click={() => (v.compareAstig = !v.compareAstig)}>
      {v.compareAstig ? '切回彗差（单边）' : '对照像散（双边对称）'}
    </button>
    <label><input type="checkbox" bind:checked={v.showRk4Coma} />第三篇磁场斜入射 RK4</label>
  </div>
  <div class="sheet">
    <div class="grid2">
      <div class="panel">
        <div class="panel-title">
          <strong>{v.showRk4Coma ? '真实磁场斜入射同心环落点（mm）' : '同心光阑环叠加出 60° 彗星扇（nm）'}</strong>
          <span>十字：理想主光线靶心</span>
        </div>
        <svg class="svg-frame" viewBox="-11 -8.5 22 17" aria-label="彗差同心圆环偏移几何图">
          <path d="M-11 0H11M0 -8.5V8.5" stroke="var(--rule)" stroke-width="0.08" />
          <circle cx="0" cy="0" r="0.32" fill="var(--accent)" />
          {#if v.showRk4Coma && rk4Coma}
            {@const maxR = Math.max(0.002, ...rk4Coma.rings.flatMap((r) => r.hits.map(([x, y]) => Math.hypot(x, y))))}
            {@const scale = 7.2 / maxR}
            {#each rk4Coma.rings as ring, idx}
              {#each ring.hits as [x, y]}
                <circle cx={x * scale} cy={y * scale} r="0.18" fill={idx === 3 ? 'var(--accent)' : 'var(--teal)'} opacity="0.8" />
              {/each}
              <circle
                cx={ring.center[0] * scale}
                cy={ring.center[1] * scale}
                r={Math.max(0.12, ring.radiusMm * scale)}
                fill="none"
                stroke={idx === 3 ? 'var(--accent)' : 'var(--teal)'}
                stroke-width="0.1"
              />
            {/each}
          {:else if !v.compareAstig}
            {#each comaRings as ring, idx}
              <circle
                cx={ring.centerXNm}
                cy={ring.centerYNm}
                r={Math.max(0.08, ring.radiusNm)}
                fill="none"
                stroke={idx === 3 ? 'var(--accent)' : 'var(--teal)'}
                stroke-width="0.13"
                opacity={0.45 + idx * 0.18}
              />
            {/each}
          {:else}
            <ellipse
              cx="0"
              cy="0"
              rx="0.9"
              ry="4.2"
              transform={'rotate(' + v.comaAngleDeg + ')'}
              fill="none"
              stroke="var(--teal)"
              stroke-width="0.15"
            />
          {/if}
        </svg>
        <div class="readout">
          <span>质心偏移 {Math.hypot(...comaPsf.centroidNm).toFixed(2)} nm（{v.compareAstig ? '双边对称 = 0' : '单边偏心'}）</span>
          <span>最外环中心 {(2 * v.comaNm).toFixed(1)} nm</span>
        </div>
      </div>
      <div class="panel">
        <View
          data={comaImg}
          label={v.compareAstig ? '对照：像散双边对称条纹' : '纳米金颗粒：单边彗星小尾巴'}
          span={64}
        />
      </div>
    </div>
  </div>
{:else if v.tab === 'curvature'}
  <div class="row">
    <label>视场 HFW <input type="range" min="200" max="2000" step="100" bind:value={v.hfwUm} />{v.hfwUm} μm</label>
    <label>主物镜调焦 <input type="range" min="-400" max="400" step="10" bind:value={v.focusShiftUm} />{v.focusShiftUm} μm</label>
    <label>样品倾角 <input type="range" min="0" max="55" step="5" bind:value={v.sampleTiltDeg} />{v.sampleTiltDeg}°</label>
    <label><input type="checkbox" bind:checked={v.dynamicFocus} />开启动态聚焦（辅助线圈）</label>
    <button on:click={() => (v.focusShiftUm = 0)}>对清中心</button>
    <button on:click={() => (v.focusShiftUm = Math.round(-fc.zones[0].bowlZUm))}>对清四角</button>
  </div>
  <div class="sheet">
    <div class="grid2">
      <div class="panel">
        <div class="panel-title">
          <strong>纵剖佩兹瓦尔碗面与动态聚焦补偿</strong>
          <span>虚线：样品面 · 实线：实际焦面</span>
        </div>
        <svg class="svg-frame" viewBox="0 0 380 210" aria-label="场曲碗面与样品平面纵剖图">
          <path d="M36 105H352M194 18V192" stroke="var(--rule)" stroke-dasharray="3 3" fill="none" />
          <path
            d={fc.sliceProfile.map((p, i) => (i ? 'L' : 'M') + fcMapX(p.yUm, v.hfwUm).toFixed(1) + ',' + fcMapZ(p.sampleZUm, fcYMax).toFixed(1)).join('')}
            stroke="var(--ink)"
            stroke-width="2"
            stroke-dasharray="6 4"
            fill="none"
          />
          <path
            d={fc.sliceProfile.map((p, i) => (i ? 'L' : 'M') + fcMapX(p.yUm, v.hfwUm).toFixed(1) + ',' + fcMapZ(p.bowlZUm + v.focusShiftUm, fcYMax).toFixed(1)).join('')}
            stroke="var(--accent)"
            stroke-width="1.6"
            opacity={v.dynamicFocus ? 0.35 : 1}
            fill="none"
          />
          {#if v.dynamicFocus}
            <path
              d={fc.sliceProfile.map((p, i) => (i ? 'L' : 'M') + fcMapX(p.yUm, v.hfwUm).toFixed(1) + ',' + fcMapZ(p.focusPlaneZUm, fcYMax).toFixed(1)).join('')}
              stroke="var(--teal)"
              stroke-width="2.4"
              fill="none"
            />
          {/if}
          <text x="40" y="26" fill="var(--dim)" font-size="11">↑ 靠近物镜（焦面翘起）</text>
          <text x="40" y="198" fill="var(--dim)" font-size="11">−{(v.hfwUm / 2).toFixed(0)} μm</text>
          <text x="178" y="198" fill="var(--dim)" font-size="11">中心</text>
          <text x="310" y="198" fill="var(--dim)" font-size="11">+{(v.hfwUm / 2).toFixed(0)} μm</text>
        </svg>
        <div class="readout">
          <span>四角未补偿离焦 {fc.cornerDefocusWithoutDynUm.toFixed(1)} μm</span>
          <span>当前四角残余离焦 {fc.cornerDefocusActualUm.toFixed(1)} μm</span>
          <span>{v.dynamicFocus ? '辅助空心线圈已实时拉平焦面' : '固定主线圈难以同时顾及中心与边缘'}</span>
        </div>
      </div>
      <div class="panel">
        <div class="panel-title">
          <strong>3 × 3 视场局部清晰度实景</strong>
          <span>各格标残余离焦 Δz</span>
        </div>
        <div class="fc-grid">
          {#each fc.zones as zone, idx}
            <div class="fc-cell">
              <canvas use:tileAction={fcImages[idx]} aria-label={`视场区域 ${idx + 1}`}></canvas>
              <span>{zone.residualDefocusUm >= 0 ? '+' : ''}{zone.residualDefocusUm.toFixed(0)} μm</span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
{:else}
  <div class="row">
    <label>径向畸变 k3 <input type="range" min="-0.16" max="0.16" step="0.01" bind:value={v.k3Radial} disabled={v.calibrated} />{v.k3Radial > 0 ? '+' : ''}{v.k3Radial.toFixed(2)}</label>
    <label>螺旋畸变 k_sp <input type="range" min="-0.12" max="0.12" step="0.01" bind:value={v.kSpiral} disabled={v.calibrated} />{v.kSpiral > 0 ? '+' : ''}{v.kSpiral.toFixed(2)}</label>
    <label>视场 HFW <input type="range" min="100" max="2000" step="100" bind:value={v.distHfwUm} />{v.distHfwUm} μm</label>
    <label><input type="checkbox" bind:checked={v.calibrated} />硅光栅标定预补偿矫正</label>
    <label><input type="checkbox" bind:checked={v.showRk4Dist} />第三篇磁场 RK4 畸变</label>
    {#if v.showRk4Dist}
      <button aria-pressed={!v.rk4PivotCenter} on:click={() => (v.rk4PivotCenter = false)}>上游单偏转支点</button>
      <button aria-pressed={v.rk4PivotCenter} on:click={() => (v.rk4PivotCenter = true)}>中心双偏转支点</button>
    {/if}
  </div>
  <div class="sheet">
    <div class="grid2">
      <div class="panel">
        <div class="panel-title">
          <strong>{v.showRk4Dist ? '真实磁场 RK4 离轴网格（放大误差可见）' : `标准硅光栅网格 · ${dist.kindLabel}`}</strong>
          <span>虚线：理想方格 · 实线：实际落点</span>
        </div>
        <svg class="svg-frame" viewBox="-1.45 -1.45 2.9 2.9" aria-label="畸变网格与理想方格对照图">
          {#if v.showRk4Dist && rk4Dist}
            {@const maxIdeal = Math.max(0.1, ...rk4Dist.nodes.map((n) => Math.max(Math.abs(n.ideal[0]), Math.abs(n.ideal[1]))))}
            {@const scale = 1.05 / maxIdeal}
            {#each [-3, -2, -1, 0, 1, 2, 3] as lineIdx}
              {@const row = rk4Dist.nodes.filter((n) => n.iy === lineIdx)}
              {@const col = rk4Dist.nodes.filter((n) => n.ix === lineIdx)}
              <path d={row.map((n, i) => (i ? 'L' : 'M') + (n.ideal[0] * scale).toFixed(3) + ',' + (n.ideal[1] * scale).toFixed(3)).join('')} stroke="var(--rule)" stroke-width="0.014" stroke-dasharray="0.04 0.03" fill="none" />
              <path d={col.map((n, i) => (i ? 'L' : 'M') + (n.ideal[0] * scale).toFixed(3) + ',' + (n.ideal[1] * scale).toFixed(3)).join('')} stroke="var(--rule)" stroke-width="0.014" stroke-dasharray="0.04 0.03" fill="none" />
              <path d={row.map((n, i) => (i ? 'L' : 'M') + (n.actual[0] * scale).toFixed(3) + ',' + (n.actual[1] * scale).toFixed(3)).join('')} stroke="var(--teal)" stroke-width="0.02" fill="none" />
              <path d={col.map((n, i) => (i ? 'L' : 'M') + (n.actual[0] * scale).toFixed(3) + ',' + (n.actual[1] * scale).toFixed(3)).join('')} stroke="var(--teal)" stroke-width="0.02" fill="none" />
            {/each}
          {:else}
            {#each [-4, -3, -2, -1, 0, 1, 2, 3, 4] as lineIdx}
              {@const row = dist.points.filter((p) => p.iy === lineIdx)}
              {@const col = dist.points.filter((p) => p.ix === lineIdx)}
              <path d={row.map((p, i) => (i ? 'L' : 'M') + p.ux + ',' + p.uy).join('')} stroke="var(--rule)" stroke-width="0.014" stroke-dasharray="0.04 0.03" fill="none" />
              <path d={col.map((p, i) => (i ? 'L' : 'M') + p.ux + ',' + p.uy).join('')} stroke="var(--rule)" stroke-width="0.014" stroke-dasharray="0.04 0.03" fill="none" />
              <path d={row.map((p, i) => (i ? 'L' : 'M') + p.dx.toFixed(3) + ',' + p.dy.toFixed(3)).join('')} stroke="var(--teal)" stroke-width="0.02" fill="none" />
              <path d={col.map((p, i) => (i ? 'L' : 'M') + p.dx.toFixed(3) + ',' + p.dy.toFixed(3)).join('')} stroke="var(--teal)" stroke-width="0.02" fill="none" />
            {/each}
          {/if}
        </svg>
      </div>
      <div class="panel">
        <View data={sharpCornerImg} label="角落局部高倍放大：颗粒依然锐利不糊" span={64} />
        <div class="readout" style="margin-top:8px">
          {#if v.showRk4Dist && rk4Dist}
            {@const corner = rk4Dist.nodes.find((n) => n.ix === 3 && n.iy === 3)}
            <span>角落径向误差 {corner?.radialErrPct.toFixed(2)}%</span>
            <span>拉莫尔螺旋扭转 {corner?.spiralDeg.toFixed(2)}°</span>
            <span>{v.rk4PivotCenter ? '中心双偏转大幅压低畸变' : '上游单偏转斜穿极靴边缘触发桶形 + 螺旋畸变'}</span>
          {:else}
            <span>角落几何偏差 {dist.cornerErrorPct.toFixed(1)}%（拼图错位 {dist.cornerShiftUm.toFixed(1)} μm）</span>
            <span>边缘标尺 CD 偏差 {dist.edgeScaleErrorPct >= 0 ? '+' : ''}{dist.edgeScaleErrorPct.toFixed(1)}%</span>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}
