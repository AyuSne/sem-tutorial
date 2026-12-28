<script lang="ts">
  import { onMount } from 'svelte';
  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import {
    buildAxialEnergyProfile,
    computeDeceleration,
    GUN_PRESETS,
    LENS_PRESETS,
    type GunId,
    type ProbeOpticalSpec,
  } from '../../physics/aberration';
  import { materials, modelVersion, rangeKO, type ElementId } from '../../physics/electron-transport/model';
  import { measures, type Accumulator } from '../../physics/electron-transport/statistics';
  import { accept, protocolVersion, type Job, type Result } from '../../workers/transport-protocol';
  import { listen, nm, restore, save } from '../ch05/shared';
  import { createDecelScene } from './decel-scene';

  export let lab: HTMLElement;

  type DecelCarry = { keV?: number; element?: ElementId };

  const init = {
    vColKv: 10,
    biasKv: 9,
    wdMm: 2.0,
    gun: 'schottky' as GunId,
    alphaColMrad: 3.0,
    autoOptimalAlpha: true,
    currentPa: 10,
    tiltDeg: 0,
    chargeShiftKv: 0,
    filterOffsetEv: 150, // 相对表面偏压的额外过滤门槛 (eV)，便于自动跟随 biasKv 演示 SE/BSE 分离
    element: 'Si' as ElementId,
    highlightGunVsStage: false,
    yaw: 18,
    pitch: 10,
  };

  const carry = take<DecelCarry>('deceleration');
  let v = carry
    ? {
        ...init,
        element: carry.element ?? init.element,
        vColKv: Math.max(5, (carry.keV ?? 1) + 4),
        biasKv: Math.max(0, Math.max(5, (carry.keV ?? 1) + 4) - (carry.keV ?? 1)),
      }
    : restore('4-deceleration', init);

  let stageHost: HTMLDivElement | undefined;
  let stage: ReturnType<typeof createDecelScene> | undefined;
  let webglFailed = false;
  let nightTheme = false;

  // 复用第五篇蒙特卡洛 Worker 计算着陆能量对应的真实相互作用区
  let mcCanvas: HTMLCanvasElement | undefined;
  let worker: Worker | undefined;
  let workerFailed = false;
  let mcStats: Accumulator | undefined;
  let mcBusy = false;
  let mcVisible = false;
  let mcJob: Job | undefined;
  let mcRev = 0;
  let mcTimer: ReturnType<typeof setTimeout> | undefined;
  const instanceId = 'ch04-decel-' + performance.now();

  function runTransport(el: ElementId, landKeV: number) {
    clearTimeout(mcTimer);
    if (workerFailed || landKeV <= 0.02) {
      mcStats = undefined;
      mcBusy = false;
      return;
    }
    const clampedKeV = Math.max(1, Math.min(30, Number(landKeV.toFixed(1))));
    mcJob = {
      protocolVersion,
      modelVersion,
      instanceId,
      revision: ++mcRev,
      input: { element: el, keV: clampedKeV, seed: 5027, tilt: 0 },
      target: 2048,
    };
    mcBusy = true;
    worker?.postMessage(null);
    if (mcVisible) {
      mcTimer = setTimeout(() => worker?.postMessage(mcJob), 90);
    }
  }

  function applyAction(action: string) {
    v.highlightGunVsStage = false;
    if (action === 'stage') {
      v = { ...init, vColKv: 10, biasKv: 9, wdMm: 2.0, tiltDeg: 0, chargeShiftKv: 0, filterOffsetEv: 150 };
    } else if (action === 'long-wd') {
      v = { ...init, vColKv: 10, biasKv: 9, wdMm: 10.0, tiltDeg: 0, chargeShiftKv: 0 };
    } else if (action === 'conv-low') {
      v = { ...init, vColKv: 1, biasKv: 0, wdMm: 5.0, tiltDeg: 0, chargeShiftKv: 0 };
    } else if (action === 'gun-vs-stage') {
      v = { ...init, vColKv: 10, biasKv: 9, wdMm: 2.0, highlightGunVsStage: true };
    } else if (action === 'snell') {
      v = { ...init, vColKv: 10, biasKv: 9, wdMm: 2.5, yaw: 0, pitch: 2 };
    } else if (action === 'filter') {
      v = { ...init, vColKv: 5, biasKv: 4, wdMm: 3.0, filterOffsetEv: 200 };
    } else if (action === 'tilt') {
      v = { ...init, vColKv: 10, biasKv: 9, wdMm: 3.0, tiltDeg: 25, chargeShiftKv: 0 };
    } else if (action === 'mirror') {
      v = { ...init, vColKv: 5, biasKv: 4, wdMm: 3.0, tiltDeg: 0, chargeShiftKv: 2.0 };
    } else if (action.startsWith('from-tradeoff:')) {
      const [, kvStr, gunStr, wdStr] = action.split(':');
      const land = Math.max(0.5, Math.min(5, Number(kvStr) || 1));
      const vCol = Math.max(land + 4, 10);
      v = {
        ...init,
        vColKv: vCol,
        biasKv: Number((vCol - land).toFixed(1)),
        gun: (gunStr as GunId) || 'schottky',
        wdMm: Math.max(2, Math.min(10, Number(wdStr) || 2)),
      };
    } else {
      v = { ...init };
    }
  }

  function turn(dx: number, dy: number) {
    v.yaw = ((v.yaw + dx + 540) % 360) - 180;
    v.pitch = Math.max(-25, Math.min(55, v.pitch + dy));
  }

  onMount(() => {
    lab.classList.add('ready');
    if (stageHost) {
      try {
        stage = createDecelScene(stageHost, () => {
          webglFailed = true;
        });
      } catch {
        webglFailed = true;
      }
      stageHost.onpointerdown = (e) => stageHost?.setPointerCapture(e.pointerId);
      stageHost.onpointermove = (e) => {
        if (stageHost?.hasPointerCapture(e.pointerId)) turn(-e.movementX * 0.5, e.movementY * 0.4);
      };
    }

    try {
      worker = new Worker(new URL('../../workers/electron-transport.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onerror = () => {
        workerFailed = true;
        mcBusy = false;
      };
      worker.onmessage = ({ data }: MessageEvent<Result>) => {
        if (!mcJob || !accept(mcJob, data, mcStats?.count ?? 0)) return;
        if (data.phase === 'error') {
          mcBusy = false;
          return;
        }
        mcStats = data.stats;
        mcBusy = data.phase !== 'complete';
      };
    } catch {
      workerFailed = true;
    }

    const io = new IntersectionObserver((entries) => {
      mcVisible = entries[0].isIntersecting;
      if (mcVisible && !decel.mirrorMode && !mcStats) {
        runTransport(v.element, decel.eLandingKeV);
      } else if (!mcVisible && mcBusy) {
        clearTimeout(mcTimer);
        worker?.postMessage(null);
        if (mcJob) mcJob = { ...mcJob, revision: ++mcRev };
      }
    });
    io.observe(lab);

    const onKey = (e: KeyboardEvent) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      turn(
        e.key === 'ArrowLeft' ? -8 : e.key === 'ArrowRight' ? 8 : 0,
        e.key === 'ArrowUp' ? 6 : e.key === 'ArrowDown' ? -6 : 0,
      );
    };
    const onTheme = () => {
      nightTheme = document.body.classList.contains('night');
    };
    onTheme();
    document.addEventListener('atlas-themechange', onTheme);
    stageHost?.addEventListener('keydown', onKey);
    const stop = listen(lab, applyAction);
    return () => {
      clearTimeout(mcTimer);
      stop();
      io.disconnect();
      document.removeEventListener('atlas-themechange', onTheme);
      stageHost?.removeEventListener('keydown', onKey);
      stage?.destroy();
      worker?.terminate();
    };
  });

  $: save('4-deceleration', v);
  $: gunSpec = GUN_PRESETS[v.gun];
  const vLens = LENS_PRESETS['virtual-sem'];

  $: filterThresholdKv = v.biasKv + v.chargeShiftKv + v.filterOffsetEv / 1000;

  $: decel = computeDeceleration({
    vColKv: v.vColKv,
    biasKv: v.biasKv,
    wdMm: v.wdMm,
    alphaColMrad: v.alphaColMrad,
    autoOptimalAlpha: v.autoOptimalAlpha,
    csMagMm: vLens.csMm,
    ccMagMm: vLens.ccMm,
    deltaEEv: gunSpec.deltaEEv,
    reducedBrightness: gunSpec.reducedBrightness,
    currentPa: v.currentPa,
    tiltDeg: v.tiltDeg,
    chargeShiftKv: v.chargeShiftKv,
    filterThresholdKv,
  });

  $: axialStages = buildAxialEnergyProfile(v.vColKv, Math.max(0.2, decel.eLandingKeV));
  $: koColNm = rangeKO({ element: v.element, keV: v.vColKv, tilt: 0, seed: 5027 });
  $: koLandNm = decel.mirrorMode ? 0 : rangeKO({ element: v.element, keV: Math.max(0.2, decel.eLandingKeV), tilt: 0, seed: 5027 });

  // 当材料或着陆能量变化时重算第五篇真实蒙特卡洛作用区
  let lastMcKey = '';
  $: {
    const k = decel.mirrorMode
      ? 'mirror'
      : `${v.element}|${Math.max(1, Math.min(30, Number(decel.eLandingKeV.toFixed(1))))}`;
    if (k !== lastMcKey) {
      lastMcKey = k;
      mcStats = undefined;
      if (!decel.mirrorMode) runTransport(v.element, decel.eLandingKeV);
    }
  }

  $: if (stage && !webglFailed) {
    stage.draw({
      wdMm: v.wdMm,
      biasKv: v.biasKv,
      tiltDeg: v.tiltDeg,
      decel,
      yaw: v.yaw,
      pitch: v.pitch,
    });
  }

  // 在同一物理尺度（由 E_col 或当前作用区决定）绘制第五篇真实 MC 轨迹与能量沉积，并叠加高压对照深度虚线
  $: if (mcCanvas) drawInteractionComparison(mcCanvas, mcStats, decel.mirrorMode, koColNm, koLandNm, nightTheme);

  function drawInteractionComparison(
    canvas: HTMLCanvasElement,
    stats: Accumulator | undefined,
    mirror: boolean,
    colRangeNm: number,
    landRangeNm: number,
    isNight: boolean,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = isNight ? '#1b2023' : '#f4f3ee';
    ctx.fillRect(0, 0, W, H);

    // 表面线
    const topY = 24;
    ctx.strokeStyle = isNight ? '#707b82' : '#60686c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(W, topY);
    ctx.stroke();

    if (mirror) {
      ctx.fillStyle = isNight ? '#ea9b70' : '#a34219';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('电子反射镜模式：入射电子在样品上方即被弹回，无样品内相互作用区', W / 2, H / 2);
      return;
    }

    const spanNm = Math.max(80, stats ? stats.span : landRangeNm * 1.6);
    const scaleX = (W * 0.44) / (spanNm * 0.5);
    const scaleZ = (H - topY - 18) / spanNm;

    // 绘制能量沉积热图（来自第五篇真实蒙特卡洛 stats）
    if (stats) {
      const layer = stats.layers[0];
      const g = stats.grid;
      let peak = 0;
      for (let i = 0; i < layer.map.length; i++) if (layer.map[i] > peak) peak = layer.map[i];
      if (peak > 0) {
        const cellW = (W * 0.88) / g;
        const cellH = (H - topY - 18) / g;
        for (let iz = 0; iz < g; iz++) {
          for (let ix = 0; ix < g; ix++) {
            const val = layer.map[iz * g + ix];
            if (val <= 0) continue;
            const alpha = Math.pow(val / peak, 0.45) * 0.82;
            ctx.fillStyle = `rgba(4, 126, 116, ${alpha.toFixed(3)})`;
            ctx.fillRect(W * 0.06 + ix * cellW, topY + iz * cellH, cellW + 0.6, cellH + 0.6);
          }
        }
      }
      // 抽绘前 28 条真实碰撞轨迹
      ctx.strokeStyle = 'rgba(196, 90, 32, 0.45)';
      ctx.lineWidth = 0.9;
      for (const tr of stats.traces.slice(0, 28)) {
        ctx.beginPath();
        for (let k = 0; k < tr.length; k++) {
          const px = W / 2 + tr[k][0] * scaleX;
          const pz = topY + tr[k][2] * scaleZ;
          if (k === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        }
        ctx.stroke();
      }
      const m = measures(stats);
      const dLineY = topY + m.D * scaleZ;
      ctx.strokeStyle = '#047e74';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(20, dLineY);
      ctx.lineTo(W - 20, dLineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isNight ? '#65c5b7' : '#047e74';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`着陆 ${nm(m.D)} (D90) · 宽 ${nm(m.R * 2)}`, 10, H - 8);
    } else {
      // 无 Worker 或等待中：画出 Kanaya–Okayama 深度估算圆弧并诚实标明
      const rPix = Math.min(H - topY - 12, landRangeNm * scaleZ);
      ctx.fillStyle = 'rgba(4, 126, 116, 0.18)';
      ctx.beginPath();
      ctx.arc(W / 2, topY, rPix, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = isNight ? '#b5bcc0' : '#555';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        workerFailed
          ? `Worker 已禁用 · KO 射程参考 ${nm(landRangeNm)}`
          : `正在调用第五篇蒙特卡洛输运内核（${v.element} · ${Math.max(1, decel.eLandingKeV).toFixed(1)} keV）…`,
        W / 2,
        H - 12,
      );
    }

    // 标示若不做减速直接用镜筒高压 E_col 轰击的 KO 射程对照
    ctx.fillStyle = isNight ? '#ea9b70' : '#a34219';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `若不减速（${v.vColKv} keV）KO 射程 ≈ ${nm(colRangeNm)}`,
      W - 10,
      16,
    );
  }

  $: decelProbeSpec =
    !decel.mirrorMode && decel.decelBudget
      ? ({
          voltageKv: decel.eLandingKeV,
          alphaMrad: decel.alphaLandMrad!,
          defocusNm: -0.75 * decel.csEffMm! * 1e6 * (decel.alphaLandMrad! * 1e-3) ** 2,
          csMm: decel.csEffMm!,
          ccMm: decel.ccEffTotalMm!,
          deltaEEv: gunSpec.deltaEEv,
          astigNm: 0,
          astigAngleDeg: 0,
          sourceNm: decel.decelBudget.dgNm,
          includeDiffraction: true,
        } satisfies ProbeOpticalSpec)
      : null;

  $: mcSummary = mcStats ? measures(mcStats) : null;
  $: axialEMax = Math.max(10, v.vColKv) * 1.12;
  const axialX = (s: number) => 38 + s * 324;
  const axialY = (e: number, maxE: number) => 148 - (e / maxE) * 124;

  $: sr = decel.signalReturn;
  $: srLow = Math.max(0, decel.effectiveSurfaceBiasKv - 0.1);
  $: srHigh = Math.max(srLow + 0.5, sr.bseEnergyMaxKeV + 0.15);
  const mapSrE = (ev: number, lo: number, hi: number) =>
    24 + ((Math.max(lo, Math.min(hi, ev)) - lo) / (hi - lo)) * 332;
</script>

<div class="row">
  <button aria-pressed={!decel.mirrorMode && v.vColKv === 10 && v.biasKv === 9 && v.wdMm <= 2.5 && v.tiltDeg === 0} on:click={() => applyAction('stage')}>
    束减速 10→1 kV（短 WD 2 mm）
  </button>
  <button aria-pressed={v.vColKv === 10 && v.biasKv === 9 && v.wdMm >= 9} on:click={() => applyAction('long-wd')}>
    拉长 WD 10 mm（间隙色差反噬）
  </button>
  <button aria-pressed={v.biasKv === 0 && v.vColKv === 1} on:click={() => applyAction('conv-low')}>
    常规 1 kV（无减速）
  </button>
  <button aria-pressed={v.highlightGunVsStage} on:click={() => applyAction('gun-vs-stage')}>
    对比枪内减速
  </button>
  <button aria-pressed={v.tiltDeg >= 20} on:click={() => applyAction('tilt')}>
    红线：倾斜 25°
  </button>
  <button aria-pressed={decel.mirrorMode} on:click={() => applyAction('mirror')}>
    红线：荷电镜面反射
  </button>
  <button on:click={() => applyAction('reset')}>恢复原例</button>
</div>

<div class="row">
  <label>镜筒加速 V_col <input type="range" min="1" max="20" step="0.5" bind:value={v.vColKv} />{v.vColKv.toFixed(1)} kV</label>
  <label>样品负偏压 |V_bias| <input type="range" min="0" max={Math.max(0, v.vColKv)} step="0.5" bind:value={v.biasKv} />−{v.biasKv.toFixed(1)} kV</label>
  <label>工作距离 WD <input type="range" min="2" max="10" step="0.5" bind:value={v.wdMm} />{v.wdMm.toFixed(1)} mm</label>
  <select aria-label="电子源" bind:value={v.gun}>
    {#each Object.values(GUN_PRESETS) as g}<option value={g.id}>{g.label}</option>{/each}
  </select>
</div>

<div class="row">
  <label><input type="checkbox" bind:checked={v.autoOptimalAlpha} />自动追踪最优 α</label>
  {#if !v.autoOptimalAlpha}
    <label>镜筒角 α_col <input type="range" min="0.8" max="10" step="0.2" bind:value={v.alphaColMrad} />{v.alphaColMrad.toFixed(1)} mrad</label>
  {/if}
  <label>样品倾角 <input type="range" min="0" max="40" step="5" bind:value={v.tiltDeg} />{v.tiltDeg}°</label>
  <label>绝缘荷电漂移 <input type="range" min="0" max="3" step="0.2" bind:value={v.chargeShiftKv} />−{v.chargeShiftKv.toFixed(1)} kV</label>
  <label>
    过滤栅网门槛
    <input type="range" min="0" max="1200" step="20" bind:value={v.filterOffsetEv} />
    +{v.filterOffsetEv} eV
  </label>
  <select aria-label="样品材料" bind:value={v.element}>
    {#each Object.keys(materials) as el}<option>{el}</option>{/each}
  </select>
</div>

{#if decel.mirrorMode}
  <div class="notice warn">
    已触发电子反射镜模式！表面有效负电位 −{decel.effectiveSurfaceBiasKv.toFixed(2)} kV 超过镜筒加速电压 {v.vColKv.toFixed(1)} kV，入射电子在距样品表面 <strong>{decel.mirrorTurnHeightMm?.toFixed(2)} mm</strong> 处竖直速度归零并被弹回空中。
  </div>
{:else if decel.arcRiskLevel === 'redline' || v.tiltDeg >= 15}
  <div class="notice warn">
    工程红线提示：
    {#if decel.arcRiskLevel === 'redline'}
      间隙平均场强达 <strong>{decel.gapFieldKvPerMm.toFixed(2)} kV/mm</strong>（尖刺/松散粉末存在高压拉弧与吸粉风险）。
    {/if}
    {#if v.tiltDeg >= 15}
      样品倾斜 {v.tiltDeg}° 使减速电场歪斜，一阶估算低能着陆电子横向偏折约 {decel.tiltLateralShiftUm.toFixed(0)} μm 并引入额外像差与漂移。
    {/if}
  </div>
{/if}

{#if !webglFailed}
  <div class="stage-box" bind:this={stageHost}>
    <span class="stage-badge">
      接地极靴（0 V）· 过滤栅网 · 负偏压样品台（−{decel.effectiveSurfaceBiasKv.toFixed(1)} kV）· 孔口等势面示意
    </span>
  </div>
  <div class="row">
    <button on:click={() => ((v.yaw = 18), (v.pitch = 10))}>斜视全局</button>
    <button on:click={() => ((v.yaw = 0), (v.pitch = 2))}>极靴间隙正视</button>
    <button on:click={() => ((v.yaw = 36), (v.pitch = -12))}>仰视极靴通孔</button>
    <output>
      着陆能量 {decel.mirrorMode ? '0（已反射）' : decel.eLandingKeV.toFixed(2) + ' keV'}
      {#if decel.ratioR} · 减速比 R = {decel.ratioR.toFixed(2)}× · α_col {decel.alphaColMrad.toFixed(2)} → α_land {decel.alphaLandMrad?.toFixed(2)} mrad{/if}
    </output>
  </div>
{:else}
  <div class="stage-fallback">
    当前环境未启用 WebGL 2，三维极靴减速间隙视图已静默降级；下方能量曲线、色差拆分与相互作用区保持实时计算。
  </div>
{/if}

<div class="sheet">
  <div class="grid2">
    <!-- 图 A：沿光轴能量演化（区分枪内减速 vs 样品台束减速） -->
    <div class="panel">
      <div class="panel-title">
        <strong>A · 沿镜筒能量分段演化 E(z)</strong>
        <span>破除“枪内减速=束减速”混淆</span>
      </div>
      <svg class="svg-frame" viewBox="0 0 380 180" aria-label="四种工作模式下沿镜筒的能量演化曲线">
        <rect x={axialX(0.28)} y="20" width={axialX(0.82) - axialX(0.28)} height="128" fill="var(--teal)" opacity="0.07" />
        <text x={(axialX(0.28) + axialX(0.82)) / 2} y="34" text-anchor="middle" fill="var(--teal)" font-size="11">
          镜筒与物镜段（决定色差）
        </text>
        <path d="M38 20V148H362" stroke="var(--rule)" fill="none" />
        <path
          d={axialStages.map((p, i) => (i ? 'L' : 'M') + axialX(p.s).toFixed(1) + ',' + axialY(p.conventionalHighKeV, axialEMax).toFixed(1)).join('')}
          stroke="var(--dim)"
          stroke-width="1.3"
          stroke-dasharray="4 3"
          fill="none"
        />
        <path
          d={axialStages.map((p, i) => (i ? 'L' : 'M') + axialX(p.s).toFixed(1) + ',' + axialY(p.gunDecelKeV, axialEMax).toFixed(1)).join('')}
          stroke="#b98727"
          stroke-width={v.highlightGunVsStage ? 2.4 : 1.5}
          stroke-dasharray="5 3"
          fill="none"
        />
        <path
          d={axialStages.map((p, i) => (i ? 'L' : 'M') + axialX(p.s).toFixed(1) + ',' + axialY(p.conventionalLowKeV, axialEMax).toFixed(1)).join('')}
          stroke="var(--accent)"
          stroke-width="1.6"
          fill="none"
        />
        <path
          d={axialStages.map((p, i) => (i ? 'L' : 'M') + axialX(p.s).toFixed(1) + ',' + axialY(p.stageDecelKeV, axialEMax).toFixed(1)).join('')}
          stroke="var(--teal)"
          stroke-width="2.6"
          fill="none"
        />
        {#each [0, 0.28, 0.82, 1] as sx, i}
          <text x={axialX(sx)} y="166" text-anchor="middle" fill="var(--dim)" font-size="10">
            {['枪', '出枪口', '物镜底', '样品'][i]}
          </text>
        {/each}
        <text x="34" y={axialY(v.vColKv, axialEMax) + 4} text-anchor="end" fill="var(--dim)" font-size="10">{v.vColKv}</text>
        <text x="34" y="150" text-anchor="end" fill="var(--dim)" font-size="10">0</text>
      </svg>
      <div class="hint">
        青粗线：样品台束减速（全程 {v.vColKv} keV 过物镜，落地前刹至 {Math.max(0, decel.eLandingKeV).toFixed(1)} keV）；棕虚线：枪内减速（出枪即已降压，物镜仍吃满色差）。
      </div>
    </div>

    <!-- 图 B：磁/电色差拆分与短 WD 实证 -->
    <div class="panel">
      <div class="panel-title">
        <strong>B · 等效色差拆分与衍射抵消核验</strong>
        <span>WD = {v.wdMm.toFixed(1)} mm</span>
      </div>
      {#if !decel.mirrorMode && decel.decelBudget && decel.conventionalLowKvBudget}
        <div class="bar-list">
          <div class="bar-item">
            <span>常规同着陆</span>
            <span class="bar-track"><i style="width:100%;background:var(--accent)"></i></span>
            <span>{vLens.ccMm.toFixed(2)} mm</span>
          </div>
          <div class="bar-item">
            <span>磁物镜折算</span>
            <span class="bar-track"><i style={`width:${Math.min(100, (decel.ccMagEffMm! / vLens.ccMm) * 100).toFixed(1)}%`}></i></span>
            <span>{decel.ccMagEffMm!.toFixed(3)} mm</span>
          </div>
          <div class="bar-item top">
            <span>间隙静电项</span>
            <span class="bar-track"><i style={`width:${Math.min(100, (decel.ccGapElMm! / vLens.ccMm) * 100).toFixed(1)}%`}></i></span>
            <span>{decel.ccGapElMm!.toFixed(3)} mm</span>
          </div>
          <div class="bar-item">
            <span>总等效 Cc</span>
            <span class="bar-track"><i style={`width:${Math.min(100, (decel.ccEffTotalMm! / vLens.ccMm) * 100).toFixed(1)}%;background:var(--ink)`}></i></span>
            <span><strong>{decel.ccEffTotalMm!.toFixed(3)} mm</strong></span>
          </div>
        </div>
        <table class="sub-table">
          <tbody>
            <tr><th>总束斑对比</th><td>常规 {decel.conventionalLowKvBudget.dTotalNm.toFixed(2)} nm → 束减速 <strong>{decel.decelBudget.dTotalNm.toFixed(2)} nm</strong></td></tr>
            <tr><th>衍射 √R 抵消</th><td>镜筒端 {decel.ddFromColumnNm.toFixed(2)} nm = 着陆端 {decel.ddFromLandingNm?.toFixed(2)} nm</td></tr>
            <tr><th>拉格朗日不变量</th><td>d·α·√V：镜筒 {decel.lagrangeCol.toFixed(3)} = 着陆 {decel.lagrangeLand?.toFixed(3)}</td></tr>
          </tbody>
        </table>
      {:else}
        <div class="hint">反射镜模式下无着陆束斑；减小荷电漂移或偏压使 E_land &gt; 0 即可恢复对比。</div>
      {/if}
    </div>

    <!-- 图 C：第五篇真实蒙特卡洛相互作用区对照 -->
    <div class="panel">
      <div class="panel-title">
        <strong>C · 样品内相互作用区（复用第五篇输运内核）</strong>
        <span>{v.element} · 着陆 {decel.mirrorMode ? '反射' : decel.eLandingKeV.toFixed(1) + ' keV'}</span>
      </div>
      <canvas class="mc-canvas" width="420" height="190" bind:this={mcCanvas} aria-label="着陆能量下的真实蒙特卡洛相互作用区剖面"></canvas>
      <div class="hint">
        {#if mcSummary && !decel.mirrorMode}
          统计 {mcStats?.count} 颗{mcBusy ? '（计算中…）' : ''} · 沉积深度 D90 = {nm(mcSummary.D)}，背散射 η = {(mcSummary.eta * 100).toFixed(1)}%。
          {#if decel.eLandingKeV < 1}（注：输运核下限 1 keV，当前按 1 keV 示浅表尺度）{/if}
        {:else if !decel.mirrorMode}
          着陆能量越低，电子穿透越浅、表面细节越纯；束减速同时保住浅穿透与细束斑。
        {/if}
      </div>
    </div>

    <!-- 图 D：倒飞 SE / BSE 能量分流与过滤栅网 -->
    <div class="panel">
      <div class="panel-title">
        <strong>D · 倒飞信号电子能谱与过滤栅网分流</strong>
        <span>能沟 {decel.signalReturn.energyGapEv.toFixed(0)} eV</span>
      </div>
      <svg class="svg-frame" viewBox="0 0 380 156" aria-label="倒飞 SE 与 BSE 加速后能量区间与过滤门槛图">
        {#if decel.mirrorMode}
          <text x="190" y="82" text-anchor="middle" fill="var(--accent)" font-size="12">
            反射镜模式：入射电子未撞击样品，无倒飞 SE / BSE 信号
          </text>
        {:else}
          <path d="M24 112H356" stroke="var(--rule)" stroke-width="1.4" />
          <!-- SE 窄能带 -->
          <rect
            x={mapSrE(sr.seEnergyMinKeV, srLow, srHigh)}
            y="54"
            width={Math.max(8, mapSrE(sr.seEnergyMaxKeV, srLow, srHigh) - mapSrE(sr.seEnergyMinKeV, srLow, srHigh))}
            height="58"
            fill="var(--teal)"
            opacity={sr.sePassedFraction > 0.5 ? 0.85 : 0.25}
          />
          <text x={Math.max(24, mapSrE(sr.seEnergyMinKeV, srLow, srHigh) - 6)} y="46" fill="var(--teal)" font-size="11">
            SE ({sr.seEnergyMinKeV.toFixed(3)} keV)
          </text>
          <!-- BSE 宽能带 -->
          <rect
            x={mapSrE(sr.bseEnergyMinKeV, srLow, srHigh)}
            y="64"
            width={Math.max(12, mapSrE(sr.bseEnergyMaxKeV, srLow, srHigh) - mapSrE(sr.bseEnergyMinKeV, srLow, srHigh))}
            height="48"
            fill="var(--accent)"
            opacity={sr.bsePassedFraction > 0.5 ? 0.85 : 0.25}
          />
          <text x={Math.min(220, mapSrE(sr.bseEnergyMinKeV, srLow, srHigh))} y="56" fill="var(--accent)" font-size="11">
            BSE ({sr.bseEnergyMinKeV.toFixed(2)}–{sr.bseEnergyMaxKeV.toFixed(2)} keV)
          </text>
          <!-- 能量过滤门槛竖线（标签固定置于顶部独立轨道，永不与 SE/BSE 重叠） -->
          <path d={`M${mapSrE(sr.filterThresholdKv, srLow, srHigh)} 24V118`} stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3" />
          <text
            x={Math.max(76, Math.min(300, mapSrE(sr.filterThresholdKv, srLow, srHigh)))}
            y="16"
            text-anchor="middle"
            fill="var(--ink)"
            font-size="11"
          >
            过滤栅网 {sr.filterThresholdKv.toFixed(2)} keV
          </text>
          <text x="24" y="138" fill="var(--dim)" font-size="11">{srLow.toFixed(2)} keV</text>
          <text x="356" y="138" text-anchor="end" fill="var(--dim)" font-size="11">{srHigh.toFixed(2)} keV</text>
        {/if}
      </svg>
      <div class="readout">
        <span>SE 通过 {(sr.sePassedFraction * 100).toFixed(0)}%</span>
        <span>BSE 通过 {(sr.bsePassedFraction * 100).toFixed(0)}%</span>
        <span>间隙场强 {decel.gapFieldKvPerMm.toFixed(2)} kV/mm</span>
      </div>
    </div>
  </div>
</div>

{#if !decel.mirrorMode && decelProbeSpec}
  <div>
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch04-deceleration-lab"
      href={chapter(5, 'transport')}
      on:click={() =>
        transfer('transport', {
          element: v.element,
          keV: Math.max(1, Math.min(30, Math.round(decel.eLandingKeV))),
          layer: 1,
        })}
    >
      带当前着陆能量（{Math.max(1, Math.round(decel.eLandingKeV))} keV）去第五篇追踪轨迹 ↗
    </a>
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch04-deceleration-lab"
      href={chapter(6, 'resolution')}
      on:click={() =>
        transfer('resolution', {
          probeSpec: decelProbeSpec,
          probeLabel: `束减速 ${v.vColKv}→${decel.eLandingKeV.toFixed(1)} keV (WD=${v.wdMm} mm)`,
          beam: Number((decel.decelBudget?.dTotalNm ?? 3.5).toFixed(2)),
          keV: Math.max(1, Math.min(30, Math.round(decel.eLandingKeV))),
          pA: v.currentPa,
        })}
    >
      用当前束减速束斑去第六篇检验四道关卡 ↗
    </a>
  </div>
{/if}
