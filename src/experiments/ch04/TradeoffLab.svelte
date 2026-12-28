<script lang="ts">
  import { onMount } from 'svelte';
  import { chapter, transfer,take } from '../../stores/experiment-transfer';
  import {
    computeProbePSF,
    computeSpotBudget,
    convolveSpecimenWithPSF,
    GUN_PRESETS,
    LENS_PRESETS,
    STANDARD_APERTURES_UM,
    type BottleneckTerm,
    type GunId,
    type LensPresetId,
    type ProbeOpticalSpec,
    type TradeoffConstraint,
  } from '../../physics/aberration';
  import { target } from '../../physics/imaging/response';
  import { jump, listen, restore, save } from '../ch05/shared';
  import View from '../ch06/View.svelte';

  export let lab: HTMLElement;

  const init = {
    constraint: 'fixed-current' as TradeoffConstraint,
    gun: 'schottky' as GunId,
    lens: 'virtual-sem' as LensPresetId,
    voltageKv: 10,
    currentPa: 10,
    wdMm: 5,
    alphaMrad: 5.6,
    lockedCurve: null as { label: string; points: [number, number][] } | null,
    taskNote: '',
  };

  const incoming=take<typeof init>('tradeoff')
  let v = incoming?{...init,...incoming}:restore('4-tradeoff', init);

  function applyPreset(action: string) {
    if (action === 'hires' || action === 'bottleneck') {
      v = {
        ...init,
        constraint: 'fixed-current',
        gun: 'schottky',
        lens: 'virtual-sem',
        voltageKv: 10,
        currentPa: 10,
        wdMm: 5,
        alphaMrad: 5.6,
        taskNote: '10 kV 高分辨（10 pA）：观察短 WD 物镜下色差已早于球差接管右壁。',
      };
    } else if (action === 'lowkv') {
      // 先锁定 10 kV 曲线，再切到 1 kV 直观对照左壁与色差右壁双双抬升
      const refPts = buildCurvePoints(10, 10, 'schottky', 'virtual-sem', 5, 'fixed-current');
      v = {
        ...init,
        constraint: 'fixed-current',
        gun: 'schottky',
        lens: 'virtual-sem',
        voltageKv: 1,
        currentPa: 10,
        wdMm: 5,
        alphaMrad: 3.15,
        lockedCurve: { label: '10 kV · 10 pA 对照', points: refPts },
        taskNote: '1 kV 低压（虚线为 10 kV 对照）：衍射与色差双暴涨，球差退居幕后，总束斑跌至 ~10.7 nm。',
      };
    } else if (action === 'current') {
      const refPts = buildCurvePoints(10, 10, 'schottky', 'virtual-sem', 5, 'fixed-current');
      v = {
        ...init,
        constraint: 'fixed-current',
        gun: 'schottky',
        lens: 'virtual-sem',
        voltageKv: 10,
        currentPa: 2000,
        wdMm: 5,
        alphaMrad: 5.5,
        lockedCurve: { label: '10 kV · 10 pA 对照', points: refPts },
        taskNote: '2 nA 大束流 EDS 挑战：当前仍停在 5.5 mrad 小光阑（总束斑变粗），试着往右拉大 α 找新谷底！',
      };
    } else if (action === 'diffraction') {
      v = {
        ...init,
        constraint: 'fixed-current',
        gun: 'schottky',
        lens: 'virtual-sem',
        voltageKv: 10,
        currentPa: 10,
        wdMm: 5,
        alphaMrad: 1.0,
        taskNote: '极小光阑（α = 1 mrad）：像差几近为零，但衍射左壁将束斑推高至 7.5 nm。',
      };
    } else if (action === 'dof') {
      v = {
        ...init,
        constraint: 'fixed-condenser',
        gun: 'schottky',
        lens: 'conventional',
        voltageKv: 15,
        currentPa: 100,
        wdMm: 12,
        alphaMrad: 1.25,
        taskNote: '粗糙断口大景深：长 WD（12 mm）配 30 μm 光阑，α 压至 1.25 mrad，景深达 40 μm。',
      };
    } else {
      v = { ...init };
    }
  }

  onMount(() => {
    lab.classList.add('ready');
    return listen(lab, applyPreset);
  });

  $: save('4-tradeoff', v);

  const ALPHA_MIN = 0.5;
  const ALPHA_MAX = 30;
  const D_MIN = 0.05;
  const D_MAX = 200;

  function xOfAlpha(a: number) {
    const t = (Math.log10(Math.max(ALPHA_MIN, Math.min(ALPHA_MAX, a))) - Math.log10(ALPHA_MIN)) /
      (Math.log10(ALPHA_MAX) - Math.log10(ALPHA_MIN));
    return 52 + t * 448;
  }

  function yOfD(d: number) {
    const safe = Math.max(1e-4, d);
    const t = (Math.log10(safe) - Math.log10(D_MIN)) / (Math.log10(D_MAX) - Math.log10(D_MIN));
    return 244 - t * 204;
  }

  function buildCurvePoints(
    voltageKv: number,
    currentPa: number,
    gunId: GunId,
    lensId: LensPresetId,
    wdMm: number,
    constraint: TradeoffConstraint,
  ): [number, number][] {
    const g = GUN_PRESETS[gunId];
    const l = LENS_PRESETS[lensId];
    const pts: [number, number][] = [];
    for (let i = 0; i <= 72; i++) {
      const a = ALPHA_MIN * Math.pow(ALPHA_MAX / ALPHA_MIN, i / 72);
      const b = computeSpotBudget({
        voltageKv,
        alphaMrad: a,
        csMm: l.csMm,
        ccMm: l.ccMm,
        deltaEEv: g.deltaEEv,
        currentPa,
        reducedBrightness: g.reducedBrightness,
        wdMm,
        constraint,
      });
      pts.push([a, b.dTotalNm]);
    }
    return pts;
  }

  $: gunSpec = GUN_PRESETS[v.gun];
  $: lensSpec = LENS_PRESETS[v.lens];

  $: budget = computeSpotBudget({
    voltageKv: v.voltageKv,
    alphaMrad: v.alphaMrad,
    csMm: lensSpec.csMm,
    ccMm: lensSpec.ccMm,
    deltaEEv: gunSpec.deltaEEv,
    currentPa: v.currentPa,
    reducedBrightness: gunSpec.reducedBrightness,
    wdMm: v.wdMm,
    constraint: v.constraint,
  });

  $: curveSeries = Array.from({ length: 73 }, (_, i) => {
    const a = ALPHA_MIN * Math.pow(ALPHA_MAX / ALPHA_MIN, i / 72);
    return computeSpotBudget({
      voltageKv: v.voltageKv,
      alphaMrad: a,
      csMm: lensSpec.csMm,
      ccMm: lensSpec.ccMm,
      deltaEEv: gunSpec.deltaEEv,
      currentPa: v.currentPa,
      reducedBrightness: gunSpec.reducedBrightness,
      wdMm: v.wdMm,
      constraint: v.constraint,
    });
  });

  const pathFor = (getter: (b: (typeof curveSeries)[0]) => number) =>
    curveSeries
      .map((b, i) => (i ? 'L' : 'M') + xOfAlpha(b.alphaMrad).toFixed(1) + ',' + yOfD(getter(b)).toFixed(1))
      .join('');

  // 同步用真实 2D PSF 检验当前工作点（在球差最佳欠焦处）对 2 nm 双颗粒的实景成像
  $: optSphDf = -0.75 * lensSpec.csMm * 1e6 * (v.alphaMrad * 1e-3) ** 2;
  $: probeSpec = {
    voltageKv: v.voltageKv,
    alphaMrad: v.alphaMrad,
    defocusNm: optSphDf,
    csMm: lensSpec.csMm,
    ccMm: lensSpec.ccMm,
    deltaEEv: gunSpec.deltaEEv,
    astigNm: 0,
    astigAngleDeg: 0,
    sourceNm: budget.dgNm,
    includeDiffraction: true,
  } satisfies ProbeOpticalSpec;

  const doubletTarget = target(2, 1);
  $: psfCheck = computeProbePSF(probeSpec, { grid: 128, pitchNm: 0.125, rings: 16 });
  $: doubletImg = convolveSpecimenWithPSF(doubletTarget, psfCheck, 0.12);

  const termLabels: Record<BottleneckTerm, string> = {
    dg: '几何束斑 dg',
    dd: '衍射极限 dd',
    dc: '色差 dc',
    ds: '球差 ds',
    da: '像散 da',
  };

  function pickAlphaFromPointer(e: PointerEvent) {
    const svg = e.currentTarget as SVGSVGElement;
    if (e.type === 'pointerdown') svg.setPointerCapture(e.pointerId);
    if (!svg.hasPointerCapture(e.pointerId)) return;
    const rect = svg.getBoundingClientRect();
    const xSvg = ((e.clientX - rect.left) / rect.width) * 520;
    const t = Math.max(0, Math.min(1, (xSvg - 52) / 448));
    const a = ALPHA_MIN * Math.pow(ALPHA_MAX / ALPHA_MIN, t);
    v.alphaMrad = Number(a.toFixed(2));
  }
</script>

<div class="row">
  <button aria-pressed={v.constraint === 'fixed-current'} on:click={() => (v.constraint = 'fixed-current')}>
    固定目标束流 Ip（调聚光镜）
  </button>
  <button aria-pressed={v.constraint === 'fixed-condenser'} on:click={() => (v.constraint = 'fixed-condenser')}>
    固定聚光镜（仅换光阑 · Ip ∝ α²）
  </button>
  <button
    on:click={() =>
      (v.lockedCurve = v.lockedCurve
        ? null
        : {
            label: `${v.voltageKv} kV · ${v.currentPa} pA 锁定`,
            points: buildCurvePoints(v.voltageKv, v.currentPa, v.gun, v.lens, v.wdMm, v.constraint),
          })}
  >
    {v.lockedCurve ? '清除对照虚影' : '锁定当前曲线作对照'}
  </button>
  <button on:click={() => applyPreset('reset')}>恢复原例</button>
</div>

<div class="row">
  <button on:click={() => applyPreset('hires')}>任务① 10 kV 高分辨</button>
  <button on:click={() => applyPreset('lowkv')}>任务② 1 kV 低压对比</button>
  <button on:click={() => applyPreset('current')}>任务③ 2 nA 大束流 EDS</button>
  <button on:click={() => applyPreset('dof')}>任务④ 断口大景深</button>
</div>

{#if v.taskNote}
  <div class="notice">{v.taskNote}</div>
{/if}

<div class="row">
  <label>电压 <input type="range" min="0.5" max="30" step="0.5" bind:value={v.voltageKv} />{v.voltageKv} kV</label>
  <label>
    {v.constraint === 'fixed-current' ? '目标束流' : '30 μm 基准束流'}
    <select aria-label="束流档位" bind:value={v.currentPa}>
      {#each Array.from(new Set([1,10,50,200,500,2000,5000,v.currentPa])).sort((left,right)=>left-right) as cur}
        <option value={cur}>{cur >= 1000 ? +(cur / 1000).toPrecision(4) + ' nA' : +cur.toPrecision(4) + ' pA'}</option>
      {/each}
    </select>
  </label>
  <select aria-label="电子源" bind:value={v.gun}>
    {#each Object.values(GUN_PRESETS) as g}<option value={g.id}>{g.label}</option>{/each}
  </select>
  <select aria-label="物镜构型" bind:value={v.lens}>
    {#each Object.values(LENS_PRESETS) as l}<option value={l.id}>{l.label}</option>{/each}
  </select>
  <label>WD <input type="range" min="2" max="15" step="0.5" bind:value={v.wdMm} />{v.wdMm} mm</label>
</div>

<div class="row">
  <label>会聚半角 α <input type="range" min="0.5" max="25" step="0.1" bind:value={v.alphaMrad} />{v.alphaMrad.toFixed(2)} mrad（等效孔径 {budget.apertureUm.toFixed(0)} μm）</label>
  {#each STANDARD_APERTURES_UM as ap}
    {@const aHole = (ap * 1e-3) / (2 * v.wdMm) * 1e3}
    <button
      aria-pressed={Math.abs(v.alphaMrad - aHole) < 0.15}
      on:click={() => (v.alphaMrad = Number(Math.max(0.5, Math.min(25, aHole)).toFixed(2)))}
    >
      {ap} μm
    </button>
  {/each}
  <button on:click={() => (v.alphaMrad = Number(budget.alphaOptMrad.toFixed(2)))}>
    跳至最优 {budget.alphaOptMrad.toFixed(2)} mrad
  </button>
</div>

<div class="sheet">
  <div class="trade-layout">
    <div class="panel">
      <div class="panel-title">
        <strong>双对数总束斑权衡图（点击或拖动工作点）</strong>
        <span>顶轴为 WD = {v.wdMm} mm 对应五档物镜光阑</span>
      </div>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <svg
        class="svg-frame slider"
        viewBox="0 0 520 278"
        aria-label="束斑各分项随会聚半角变化的双对数曲线"
        on:pointerdown={pickAlphaFromPointer}
        on:pointermove={pickAlphaFromPointer}
      >
        {#each [0.1, 1, 10, 100] as dTick}
          {@const y = yOfD(dTick)}
          <path d={`M52 ${y}H500`} stroke="var(--rule)" stroke-dasharray="2 3" fill="none" />
          <text x="46" y={y + 4} text-anchor="end" fill="var(--dim)" font-size="11">{dTick}</text>
        {/each}
        {#each [0.5, 1, 2, 5, 10, 20, 30] as aTick}
          {@const x = xOfAlpha(aTick)}
          <path d={`M${x} 40V244`} stroke="var(--rule)" stroke-dasharray="2 3" fill="none" />
          <text x={x} y="261" text-anchor="middle" fill="var(--dim)" font-size="11">{aTick}</text>
        {/each}
        {#each STANDARD_APERTURES_UM as ap}
          {@const aHole = ((ap * 1e-3) / (2 * v.wdMm)) * 1e3}
          {#if aHole >= ALPHA_MIN && aHole <= ALPHA_MAX}
            {@const x = xOfAlpha(aHole)}
            <path d={`M${x} 28V40`} stroke="var(--accent)" stroke-width="1.2" />
            <text x={x} y="22" text-anchor="middle" fill="var(--accent)" font-size="10">{ap}μm</text>
          {/if}
        {/each}

        <defs>
          <clipPath id="ch04-trade-clip">
            <rect x="52" y="40" width="448" height="204" />
          </clipPath>
        </defs>
        <path d="M52 40V244H500" stroke="var(--dim)" fill="none" />
        <text x="276" y="274" text-anchor="middle" fill="var(--dim)" font-size="11">会聚半角 α (mrad)</text>
        <text x="14" y="144" text-anchor="middle" fill="var(--dim)" font-size="11" transform="rotate(-90 14 144)">束斑直径 d (nm)</text>

        <g clip-path="url(#ch04-trade-clip)">
          <!-- 四条幂律分线 -->
          {#if budget.dgNm > 0.01}
            <path d={pathFor((b) => b.dgNm)} stroke="#6d7882" stroke-width="1.4" stroke-dasharray="4 3" fill="none" />
          {/if}
          <path d={pathFor((b) => b.ddNm)} stroke="var(--teal)" stroke-width="1.5" stroke-dasharray="6 3" fill="none" />
          <path d={pathFor((b) => b.dcNm)} stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="6 3" fill="none" />
          <path d={pathFor((b) => b.dsNm)} stroke="#b98727" stroke-width="1.4" stroke-dasharray="2 3" fill="none" />

          <!-- 锁定对照总曲线 -->
          {#if v.lockedCurve}
            <path
              d={v.lockedCurve.points
                .map(([a, d], i) => (i ? 'L' : 'M') + xOfAlpha(a).toFixed(1) + ',' + yOfD(d).toFixed(1))
                .join('')}
              stroke="var(--dim)"
              stroke-width="1.7"
              stroke-dasharray="5 4"
              fill="none"
            />
          {/if}

          <!-- 当前 RSS 总曲线 -->
          <path d={pathFor((b) => b.dTotalNm)} stroke="var(--ink)" stroke-width="2.5" fill="none" />
        </g>

        <!-- 最优点标记与读者工作点 -->
        <circle cx={xOfAlpha(budget.alphaOptMrad)} cy={Math.max(40, Math.min(244, yOfD(budget.dMinNm)))} r="4.5" fill="var(--bg)" stroke="var(--teal)" stroke-width="2" />
        <path d={`M${xOfAlpha(v.alphaMrad)} 40V244`} stroke="var(--accent)" stroke-width="1.2" opacity="0.65" />
        <circle cx={xOfAlpha(v.alphaMrad)} cy={Math.max(40, Math.min(244, yOfD(budget.dTotalNm)))} r="5.5" fill="var(--accent)" />
      </svg>
      <div class="hint">
        黑粗线总束斑 · 青虚线衍射（斜率 −1）· 橙虚线色差（+1）· 棕点线球差（+3）· 灰虚线几何束斑 dg。
        {v.lockedCurve ? ` 灰长虚线：${v.lockedCurve.label}。` : ''}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">
        <strong>RSS 短板占比（方差权重）与双口径核对</strong>
      </div>
      <div class="bar-list">
        {#each (['dg', 'dd', 'dc', 'ds'] as const) as key}
          {@const val = key === 'dg' ? budget.dgNm : key === 'dd' ? budget.ddNm : key === 'dc' ? budget.dcNm : budget.dsNm}
          <div class="bar-item" class:top={budget.bottleneck === key}>
            <span>{termLabels[key]}</span>
            <span class="bar-track"><i style={`width:${Math.min(100, budget.shares[key]).toFixed(1)}%`}></i></span>
            <span>{val.toFixed(2)} nm</span>
          </div>
        {/each}
      </div>
      <table class="sub-table">
        <tbody>
          <tr><th>教科书 RSS 口径</th><td><strong>{budget.dTotalNm.toFixed(2)} nm</strong>（最优 {budget.dMinNm.toFixed(2)} nm @ {budget.alphaOptMrad.toFixed(2)} mrad）</td></tr>
          <tr><th>2D PSF 实测口径</th><td>FWHM {psfCheck.fwhmXNm.toFixed(2)} nm · D50 {psfCheck.d50Nm.toFixed(2)} nm</td></tr>
          <tr><th>实际束流 / 景深</th><td>{budget.currentPa >= 1000 ? (budget.currentPa / 1000).toFixed(2) + ' nA' : budget.currentPa.toFixed(1) + ' pA'} · DoF {budget.dofUm.toFixed(1)} μm</td></tr>
          <tr><th>德布罗意波长</th><td>{budget.lambdaNrNm.toFixed(4)} nm（相对论 {budget.lambdaRelNm.toFixed(4)} nm）</td></tr>
        </tbody>
      </table>
      <div style="max-width:210px;margin-top:8px">
        <View data={doubletImg} label="当前工作点 · 2 nm 双圆盘" span={16} />
      </div>
    </div>
  </div>
</div>

<div>
  <button
    class="l5-transfer"
    style="border:0;padding:0;background:transparent"
    on:click={(e) => jump(e.currentTarget, 'deceleration', `from-tradeoff:${v.voltageKv}:${v.gun}:${v.wdMm}`)}
  >
    带当前电压进束减速模式破局 ↓
  </button>
  <a
    class="l5-transfer"
    data-cross-chapter-link
    data-origin-anchor="ch04-tradeoff-lab"
    href={chapter(2,'compare')} on:click={()=>transfer('compare',{gun:v.gun,currentPa:budget.currentPa,voltageKv:v.voltageKv,alphaMrad:v.alphaMrad,mode:0})}>回到第二篇比较电子源 ↗</a>
  {#if budget.currentPa>=1 && budget.currentPa<=100}
  <a class="l5-transfer" data-cross-chapter-link data-origin-anchor="ch04-tradeoff-lab" href={chapter(5,'counting')} on:click={()=>transfer('counting',{gun:v.gun,pA:budget.currentPa,voltageKv:v.voltageKv,alphaMrad:v.alphaMrad})}>带当前电流去计数 ↗</a>
  {/if}
  {#if v.voltageKv >= 1}
  <a class="l5-transfer" data-cross-chapter-link data-origin-anchor="ch04-tradeoff-lab"
    href={chapter(6, 'resolution')}
    on:click={() =>
      transfer('resolution', {
        probeSpec,gun:v.gun,
        probeLabel: `${v.voltageKv} kV · α=${v.alphaMrad.toFixed(1)} mrad (${gunSpec.label})`,
        beam: Number(psfCheck.d50Nm.toFixed(2)),
        keV: v.voltageKv,
        pA: budget.currentPa,
      })}
  >
    将当前束斑与束流送入第六篇四道关卡 ↗
  </a>
  {:else}
    <span class="hint">能量低于 1 keV，仅比较光学束斑，暂不计算第六篇信号扩散。</span>
  {/if}
</div>
