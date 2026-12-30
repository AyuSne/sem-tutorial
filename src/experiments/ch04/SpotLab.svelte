<script lang="ts">
  import { onMount } from 'svelte';
  import { withBase } from '../../data/catalog';
  import { chapter, transfer, take } from '../../stores/experiment-transfer';
  import { loadLensField, type LensFieldDataset } from '../../physics/lens-field';
  import {
    calibrateNumericalLens,
    combineAstigmatism,
    computeProbePSF,
    convolveSpecimenWithPSF,
    effectiveRelativeEnergySpread,
    GUN_PRESETS,
    sampleMidplaneFieldEnhancement,
    traceGeneralRay,
    type GunId,
    type ProbeOpticalSpec,
  } from '../../physics/aberration';
  import { specimen } from '../../physics/imaging/optics';
  import { target } from '../../physics/imaging/response';
  import { listen, restore, save } from '../ch05/shared';
  import View from '../ch06/View.svelte';
  import StigStudy from './StigStudy.svelte';
  import FocusStudy from './FocusStudy.svelte';
  import { focusActions, focusPreset, initialFocus } from '@/physics/aberration/focus-study';
  import { createSpotScene } from './spot-scene';

  export let lab: HTMLElement;

  type SpotCarry = {
    fromCh06?: string;
    preset?: string;
    defocusNm?: number;
    astigNm?: number;
    astigAngleDeg?: number;
    alphaMrad?: number;
    voltageKv?: number;
  };

  const init = {
    viewMode: 'focal' as 'focal' | 'rk4',
    rk4Submode: 'spherical' as 'spherical' | 'chromatic' | 'astig',
    gun: 'schottky' as GunId,
    voltageKv: 10,
    alphaMrad: 14,
    defocusNm: -294,
    csMm: 2.0,
    ccMm: 4.0,
    rippleVPpm: 0,
    rippleIPpm: 0,
    parasiticAstigNm: 0,
    parasiticAngleDeg: 0,
    stigXNm: 0,
    stigYNm: 0,
    sourceNm: 0.4,
    useSpherical: true,
    useAstig: false,
    useChromatic: false,
    useDiffraction: true,
    logScale: true,
    sampleKind: 'gold' as 'gold' | 'doublet' | 'edge',
    challengeActive: false,
    challengeSeed: 0,
    rk4CurrentA: 1.8,
    rk4VoltageKv: 15,
    rk4QuadErr: 0.012,
    rk4QuadStig: 0,
    yaw: 22,
    pitch: 14,
    fromNote: '',
  };

  const carry = take<SpotCarry>('spot');
  const octupoleView = !carry && location.hash === '#ch04-spot-lab'
    && new URLSearchParams(location.search).get('view') === 'octupole';
  const stateKey = octupoleView ? '4-spot-octupole' : '4-spot';
  let v = carry
    ? {
        ...init,
        defocusNm: carry.defocusNm ?? init.defocusNm,
        parasiticAstigNm: carry.astigNm ?? 0,
        parasiticAngleDeg: carry.astigAngleDeg ?? 0,
        useAstig: (carry.astigNm ?? 0) > 0,
        useSpherical: carry.preset !== 'astig',
        useChromatic: carry.preset === 'chromatic' || carry.preset === 'empty',
        alphaMrad: carry.alphaMrad ?? init.alphaMrad,
        voltageKv: carry.voltageKv ?? init.voltageKv,
        fromNote: carry.fromCh06 ?? '',
      }
    : restore(stateKey, octupoleView ? {
        ...init, yaw: 0, pitch: 78, useAstig: true, useSpherical: false, parasiticAstigNm: 700,
      } : init);

  let stig = false;
  let guided = !carry && !octupoleView;
  let setting = initialFocus('spherical');
  let initialRing=.72;
  let initialEnergy=1;
  let revision=0;
  function route(name:string) {
    stig=name==='stig-study';
    if(stig){guided=true;return}
    if (focusActions.includes(name)) {
      guided=true;
      ({setting,initialRing,initialEnergy}=focusPreset(name));
      revision++;
    } else {
      guided=false;
      if(name!=='advanced') applyPreset(name);
      else v.viewMode='focal';
    }
  }
  let stage: ReturnType<typeof createSpotScene> | undefined;
  let webglFailed = false;
  let fieldDataset: LensFieldDataset | null = null;
  let fieldLoading = false;

  async function ensureField() {
    if (fieldDataset || fieldLoading) return;
    fieldLoading = true;
    try {
      fieldDataset = await loadLensField(withBase('data/lens-field.json', import.meta.env.BASE_URL));
      stage?.setFieldDataset(fieldDataset);
    } catch {
      fieldDataset = null;
    } finally {
      fieldLoading = false;
    }
  }

  function applyPreset(name: string) {
    v.fromNote = '';
    v.challengeActive = false;
    if (name === 'spherical') {
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 14,
        csMm: 2.0,
        defocusNm: Math.round(-0.75 * 2e6 * 0.014 ** 2),
        useSpherical: true,
        useAstig: false,
        useChromatic: false,
        useDiffraction: true,
      };
    } else if (name === 'spherical-alpha') {
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 18,
        csMm: 2.0,
        defocusNm: Math.round(-0.75 * 2e6 * 0.018 ** 2),
        useSpherical: true,
        useAstig: false,
        useChromatic: false,
      };
    } else if (name === 'astig-flip') {
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 10,
        defocusNm: -350,
        parasiticAstigNm: 700,
        parasiticAngleDeg: 0,
        stigXNm: 0,
        stigYNm: 0,
        useSpherical: false,
        useAstig: true,
        useChromatic: false,
      };
    } else if (name === 'stigmator') {
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 10,
        defocusNm: 0,
        parasiticAstigNm: 700,
        parasiticAngleDeg: 28,
        stigXNm: 0,
        stigYNm: 0,
        useSpherical: false,
        useAstig: true,
        useChromatic: false,
        yaw: 0,
        pitch: 74,
      };
    } else if (name === 'stigmator-45') {
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 10,
        defocusNm: -350,
        parasiticAstigNm: 700,
        parasiticAngleDeg: 0,
        stigXNm: -700,
        stigYNm: 0,
        useSpherical: false,
        useAstig: true,
        useChromatic: false,
        yaw: 0,
        pitch: 78,
      };
    } else if (name === 'chromatic-1kv') {
      v = {
        ...init,
        viewMode: 'focal',
        gun: 'schottky',
        voltageKv: 1,
        alphaMrad: 6,
        defocusNm: 0,
        useSpherical: false,
        useAstig: false,
        useChromatic: true,
      };
    } else if (name === 'chromatic-paradox') {
      v = {
        ...init,
        viewMode: 'rk4',
        rk4Submode: 'chromatic',
        rk4CurrentA: 1.8,
        rk4VoltageKv: 15,
        yaw: 12,
        pitch: 8,
      };
      ensureField();
    } else if (name === 'ripple') {
      v = {
        ...init,
        viewMode: 'focal',
        gun: 'cold-feg',
        voltageKv: 10,
        alphaMrad: 10,
        defocusNm: 0,
        rippleVPpm: 0,
        rippleIPpm: 200,
        useSpherical: false,
        useAstig: false,
        useChromatic: true,
      };
    } else if (name === 'combined') {
      v = {
        ...init,
        viewMode: 'focal',
        gun: 'schottky',
        voltageKv: 2,
        alphaMrad: 10,
        defocusNm: -120,
        parasiticAstigNm: 450,
        parasiticAngleDeg: 20,
        stigXNm: 0,
        stigYNm: 0,
        useSpherical: true,
        useAstig: true,
        useChromatic: true,
      };
    } else if (name === 'rk4') {
      v = { ...v, viewMode: 'rk4', rk4Submode: 'spherical', yaw: 18, pitch: 10 };
      ensureField();
    } else if (name === 'challenge') {
      const nextSeed = (v.challengeSeed + 1) % 4;
      const presets: [number, number][] = [
        [680, 26],
        [760, 62],
        [620, 118],
        [720, 152],
      ];
      const [amp, ang] = presets[nextSeed];
      v = {
        ...init,
        viewMode: 'focal',
        voltageKv: 10,
        alphaMrad: 10,
        defocusNm: -220,
        parasiticAstigNm: amp,
        parasiticAngleDeg: ang,
        stigXNm: 0,
        stigYNm: 0,
        useSpherical: false,
        useAstig: true,
        useChromatic: false,
        challengeActive: true,
        challengeSeed: nextSeed,
      };
    } else {
      v = { ...init };
    }
  }

  function turn(dx: number, dy: number) {
    v.yaw = ((v.yaw + dx + 540) % 360) - 180;
    v.pitch = Math.max(-35, Math.min(82, v.pitch + dy));
  }

  function attachStage(stageHost: HTMLDivElement) {
    try {
      stage = createSpotScene(stageHost, () => { webglFailed = true; });
    } catch {
      webglFailed = true;
    }
    stageHost.onpointerdown = e => stageHost.setPointerCapture(e.pointerId);
    stageHost.onpointermove = e => {
      if (stageHost.hasPointerCapture(e.pointerId)) turn(-e.movementX * .5,e.movementY * .45);
    };
    const onKey = (e:KeyboardEvent) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      turn(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?6:e.key==='ArrowDown'?-6:0);
    };
    stageHost.addEventListener('keydown',onKey);
    if (fieldDataset) stage?.setFieldDataset(fieldDataset);
    return {destroy(){
      stageHost.removeEventListener('keydown',onKey);
      stage?.destroy();
      stage=undefined;
    }};
  }

  onMount(() => {
    lab.classList.add('ready');
    return listen(lab,route);
  });

  $: if(!guided) save(stateKey, v);
  $: if (!guided && v.viewMode === 'rk4' && !fieldDataset) ensureField();

  $: gunSpec = GUN_PRESETS[v.gun];
  $: astigState = combineAstigmatism(v.parasiticAstigNm, v.parasiticAngleDeg, v.stigXNm, v.stigYNm);
  $: relE = effectiveRelativeEnergySpread(
    v.voltageKv,
    gunSpec.deltaEEv,
    v.rippleVPpm * 1e-6,
    v.rippleIPpm * 1e-6,
  );
  $: alphaRad = v.alphaMrad * 1e-3;
  $: sphericalShiftNm = v.csMm * 1e6 * alphaRad * alphaRad;
  $: optSphDefocusNm = Math.round(-0.75 * sphericalShiftNm);
  $: chromaticShiftNm = v.ccMm * 1e6 * relE;

  $: spec = {
    voltageKv: v.voltageKv,
    alphaMrad: v.alphaMrad,
    defocusNm: v.defocusNm,
    csMm: v.csMm,
    ccMm: v.ccMm,
    deltaEEv: gunSpec.deltaEEv,
    rippleV: v.rippleVPpm * 1e-6,
    rippleI: v.rippleIPpm * 1e-6,
    astigNm: astigState.residualNm,
    astigAngleDeg: astigState.residualAngleDeg,
    sourceNm: v.sourceNm,
    includeSpherical: v.useSpherical,
    includeAstigmatism: v.useAstig,
    includeChromatic: v.useChromatic,
    includeDiffraction: v.useDiffraction,
  } satisfies ProbeOpticalSpec;

  $: samplePitch = v.sampleKind === 'doublet' ? 0.125 : 0.5;
  $: psfDisplay = computeProbePSF(spec, { grid: 128, pitchNm: 0.25, rings: 20 });
  $: psfImg = samplePitch === 0.25 ? psfDisplay : computeProbePSF(spec, { grid: 128, pitchNm: samplePitch, rings: 20 });

  $: baseSpecimen =
    v.sampleKind === 'doublet'
      ? target(2, 1)
      : specimen(128, samplePitch, v.sampleKind === 'edge' ? 'edge' : 'gold');
  $: specimenBg = v.sampleKind === 'doublet' ? 0.12 : v.sampleKind === 'edge' ? 0.49 : 0.14;
  $: convolvedSpecimen = convolveSpecimenWithPSF(baseSpecimen, psfImg, specimenBg);

  $: psfVisData = psfDisplay.psf.map((val) => {
    const norm = psfDisplay.peak > 0 ? val / psfDisplay.peak : 0;
    return v.logScale ? Math.log1p(norm * 80) / Math.log1p(80) : norm;
  });

  $: if (!guided && stage && !webglFailed) {
    stage.draw({
      viewMode: v.viewMode,
      rk4Submode: v.rk4Submode,
      defocusNm: v.defocusNm,
      sphericalShiftNm,
      residualAstigNm: astigState.residualNm,
      residualAstigDeg: astigState.residualAngleDeg,
      chromaticShiftNm,
      stigXNorm: v.stigXNm / 800,
      stigYNorm: v.stigYNm / 800,
      useSpherical: v.useSpherical,
      useAstig: v.useAstig,
      useChromatic: v.useChromatic,
      rk4CurrentA: v.rk4CurrentA,
      rk4VoltageKv: v.rk4VoltageKv,
      rk4QuadGx: v.rk4QuadErr + v.rk4QuadStig,
      yaw: v.yaw,
      pitch: v.pitch,
    });
  }

  function safeCalibration(field:LensFieldDataset,current:number,voltage:number) {
    try {
      return calibrateNumericalLens(field,current,voltage,1);
    } catch (e) {
      if(e instanceof Error && e.message.includes('未在计算域内聚焦')) return null;
      throw e;
    }
  }
  // 第三篇真实磁场 RK4 实时指标计算
  $: rk4Cal =
    !guided && v.viewMode === 'rk4' && fieldDataset
      ? safeCalibration(fieldDataset, v.rk4CurrentA, v.rk4VoltageKv)
      : null;
  $: rk4Field =
    !guided && v.viewMode === 'rk4' && fieldDataset
      ? sampleMidplaneFieldEnhancement(fieldDataset, v.rk4CurrentA, 16)
      : null;
  $: rk4ChromCompare =
    !guided && v.viewMode === 'rk4' && fieldDataset && v.rk4Submode === 'chromatic'
      ? [0.82, 1.0, 1.18].map((mult) => {
          const kv = v.rk4VoltageKv * mult;
          const tr = traceGeneralRay(fieldDataset!, { x0: 0.72, y0: 0, zStart: -12, zEnd: 15 }, v.rk4CurrentA, kv, {
            step: 0.06,
          });
          const entry = tr.points.find((p) => p.z >= -1.5) ?? tr.points[0];
          return {
            label: mult < 1 ? '慢电子' : mult > 1 ? '快电子' : '标称电子',
            kv,
            forceFn: (entry?.lorentzForceN ?? 0) * 1e15,
            radiusMm: entry?.curvatureRadiusMm ?? 0,
            focusMm: tr.closestZ,
          };
        })
      : [];
  $: rk4QuadCompare =
    !guided && v.viewMode === 'rk4' && fieldDataset && v.rk4Submode === 'astig'
      ? (() => {
          const netGx = v.rk4QuadErr + v.rk4QuadStig;
          const rx = traceGeneralRay(fieldDataset!, { x0: 0.5, y0: 0 }, v.rk4CurrentA, v.rk4VoltageKv, {
            step: 0.06,
            quadrupole: { gx: netGx, gy: 0 },
          });
          const ry = traceGeneralRay(fieldDataset!, { x0: 0, y0: 0.5 }, v.rk4CurrentA, v.rk4VoltageKv, {
            step: 0.06,
            quadrupole: { gx: netGx, gy: 0 },
          });
          return { fx: rx.closestZ, fy: ry.closestZ, split: (ry.closestZ ?? 0) - (rx.closestZ ?? 0) };
        })()
      : null;

  $: dsFormulaNm = 0.5 * v.csMm * 1e6 * alphaRad ** 3;
  $: dcFormulaNm = v.ccMm * 1e6 * relE * alphaRad;
  $: daFormulaNm = astigState.residualNm * alphaRad;
  $: challengeSolved = v.challengeActive && astigState.residualNm < 45 && Math.abs(v.defocusNm) < 80;

  $: probeSummaryLabel = [
    `${v.voltageKv} kV`,
    `α=${v.alphaMrad} mrad`,
    v.useSpherical ? '球差' : '',
    v.useAstig && astigState.residualNm > 10 ? `像散${Math.round(astigState.residualNm)}nm` : '',
    v.useChromatic ? '色差' : '',
    `Δf=${v.defocusNm}nm`,
  ]
    .filter(Boolean)
    .join(' · ');

  function profilePath(arr: Float64Array) {
    return Array.from(
      arr,
      (val, i) => (i ? 'L' : 'M') + ((i * 360) / (arr.length - 1)).toFixed(1) + ',' + (152 - val * 136).toFixed(1),
    ).join('');
  }
</script>

<div class="focus-tabs">
  <button aria-pressed={guided && !stig && setting.effect==='spherical'} on:click={()=>route('outer')}>球差 · 入射位置</button>
  <button aria-pressed={stig} on:click={()=>route('stig-study')}>像散 · 八极校正</button>
  <button aria-pressed={guided && !stig && setting.effect==='chromatic'} on:click={()=>route('chromatic-1kv')}>色差 · 电子能量</button>
  <button aria-pressed={!guided && v.viewMode==='focal'} on:click={()=>route('advanced')}>综合调节</button>
  <button aria-pressed={!guided && v.viewMode==='rk4'} on:click={()=>route(guided && !stig && setting.effect==='chromatic'?'chromatic-paradox':'rk4')}>磁场追迹</button>
</div>
{#if stig}
  <StigStudy/>
{:else if guided}
  {#key revision}<FocusStudy {setting} {initialRing} {initialEnergy}/>{/key}
{:else}
{#if v.fromNote}
  <div class="notice">
    沿用第六篇诊断现场：{v.fromNote}。可拖动离焦与八极消像散器观察镜筒内成因，点页面顶部「返回原句」可回第六篇。
  </div>
{/if}

<div class="row">
  <button aria-pressed={v.viewMode === 'focal' && v.useSpherical && !v.useAstig && !v.useChromatic} on:click={() => applyPreset('spherical')}>
    球差焦散
  </button>
  <button aria-pressed={v.viewMode === 'focal' && v.useAstig && !v.useSpherical && !v.useChromatic && !v.challengeActive} on:click={() => applyPreset('astig-flip')}>
    像散与 90° 翻转
  </button>
  <button aria-pressed={v.challengeActive} on:click={() => applyPreset('challenge')}>
    未知像散消像散练习
  </button>
  <button aria-pressed={v.viewMode === 'focal' && v.useChromatic && !v.useSpherical && !v.useAstig} on:click={() => applyPreset('chromatic-1kv')}>
    1 kV 色差暴涨
  </button>
  <button aria-pressed={v.viewMode === 'focal' && v.useSpherical && v.useAstig && v.useChromatic} on:click={() => applyPreset('combined')}>
    三巨头叠加
  </button>
  <button on:click={() => applyPreset('reset')}>恢复原例</button>
</div>

{#if !webglFailed}
  <div class="stage-box" use:attachStage>
    <span class="stage-badge">
      {v.viewMode === 'rk4'
        ? '第三篇软铁极靴真实磁场 RK4 追迹 · mm 尺度'
        : '物镜下极靴 + 八极消像散器 + 放大焦区包络（拖动旋转）'}
    </span>
  </div>
  <div class="row">
    <button on:click={() => ((v.yaw = 22), (v.pitch = 14))}>斜视焦区</button>
    <button on:click={() => ((v.yaw = 0), (v.pitch = 0))}>正视剖面</button>
    <button on:click={() => ((v.yaw = 0), (v.pitch = 78))}>俯视八极消像散器</button>
    {#if v.viewMode === 'focal'}
      <label><input type="checkbox" bind:checked={v.useSpherical} />球差</label>
      <label><input type="checkbox" bind:checked={v.useAstig} />像散</label>
      <label><input type="checkbox" bind:checked={v.useChromatic} />色差</label>
      <label><input type="checkbox" bind:checked={v.useDiffraction} />衍射 Airy</label>
    {:else}
      <button aria-pressed={v.rk4Submode === 'spherical'} on:click={() => (v.rk4Submode = 'spherical')}>
        球差与 Bz(r) 增强
      </button>
      <button aria-pressed={v.rk4Submode === 'chromatic'} on:click={() => (v.rk4Submode = 'chromatic')}>
        快慢电子反直觉
      </button>
      <button aria-pressed={v.rk4Submode === 'astig'} on:click={() => (v.rk4Submode = 'astig')}>
        四极像散归零
      </button>
    {/if}
  </div>
{:else}
  <div class="stage-fallback">
    当前环境未启用 WebGL 2，三维极靴视图已静默降级；下方二维束斑 PSF、剖面曲线与标准样品卷积成像仍保持实时计算。
  </div>
  <div class="row">
    <label><input type="checkbox" bind:checked={v.useSpherical} />球差</label>
    <label><input type="checkbox" bind:checked={v.useAstig} />像散</label>
    <label><input type="checkbox" bind:checked={v.useChromatic} />色差</label>
    <label><input type="checkbox" bind:checked={v.useDiffraction} />衍射 Airy</label>
  </div>
{/if}

{#if v.viewMode === 'rk4'}
  <div class="row">
    <label>励磁电流 <input type="range" min="1.2" max="2.4" step="0.05" bind:value={v.rk4CurrentA} />{v.rk4CurrentA.toFixed(2)} A</label>
    <label>加速电压 <input type="range" min="8" max="25" step="1" bind:value={v.rk4VoltageKv} />{v.rk4VoltageKv} kV</label>
    {#if v.rk4Submode === 'astig'}
      <label>寄生四极 <input type="range" min="-0.02" max="0.02" step="0.002" bind:value={v.rk4QuadErr} />{(v.rk4QuadErr * 1000).toFixed(0)} mT/mm</label>
      <label>Stig X 补偿 <input type="range" min="-0.02" max="0.02" step="0.002" bind:value={v.rk4QuadStig} />{(v.rk4QuadStig * 1000).toFixed(0)} mT/mm</label>
    {/if}
  </div>
  {#if fieldDataset && rk4Field}
    <div class="sheet">
      {#if v.rk4Submode === 'spherical' && !rk4Cal}
        <div class="hint">追迹范围内未找到完整焦点，无法标定。请增大励磁或降低电压。</div>
      {:else if v.rk4Submode === 'spherical' && rk4Cal}
        <div class="grid2">
          <div class="panel">
            <div class="panel-title">
              <strong>极靴中面径向磁场 Bz(r, 0)</strong>
              <span>青绿：FEM 数值解 · 橙虚线：拉普拉斯二阶展开</span>
            </div>
            <svg class="svg-frame" viewBox="0 0 380 175" aria-label="极靴中面轴向磁场随离轴距离增强曲线">
              <path d="M44 18V146H360" stroke="var(--rule)" fill="none" />
              {#if rk4Field.samples.length}
                {@const bMin = rk4Field.bz0T * 0.96}
                {@const bMax = Math.max(...rk4Field.samples.map((s) => Math.max(s.bzNumericalT, s.bzLaplaceApproxT))) * 1.03}
                {@const mapX = (r: number) => 44 + (r / 1.6) * 308}
                {@const mapY = (b: number) => 142 - ((b - bMin) / Math.max(1e-6, bMax - bMin)) * 118}
                <path
                  d={rk4Field.samples.map((s, i) => (i ? 'L' : 'M') + mapX(s.rMm).toFixed(1) + ',' + mapY(s.bzNumericalT).toFixed(1)).join('')}
                  stroke="var(--teal)"
                  stroke-width="2"
                  fill="none"
                />
                <path
                  d={rk4Field.samples.map((s, i) => (i ? 'L' : 'M') + mapX(s.rMm).toFixed(1) + ',' + mapY(s.bzLaplaceApproxT).toFixed(1)).join('')}
                  stroke="var(--accent)"
                  stroke-width="1.6"
                  stroke-dasharray="5 4"
                  fill="none"
                />
                <text x="48" y="28" fill="var(--dim)" font-size="11">{(bMax * 1000).toFixed(0)} mT</text>
                <text x="48" y="142" fill="var(--dim)" font-size="11">{(bMin * 1000).toFixed(0)} mT</text>
                <text x="44" y="164" fill="var(--dim)" font-size="11">r = 0 mm（轴心）</text>
                <text x="278" y="164" fill="var(--dim)" font-size="11">1.6 mm（近铁壁）</text>
              {/if}
            </svg>
          </div>
          <div class="panel">
            <div class="panel-title"><strong>教学磁场 RK4 数值指标（r_max = 1.0 mm）</strong></div>
            <table class="sub-table">
              <tbody>
                <tr><th>近轴焦点 z_parax</th><td>{rk4Cal.paraxialFocusMm.toFixed(3)} mm</td></tr>
                <tr><th>外圈焦点 z_outer</th><td>{rk4Cal.outerFocusMm.toFixed(3)} mm（提前 {rk4Cal.longitudinalShiftMm.toFixed(3)} mm）</td></tr>
                <tr><th>最小弥散圆欠焦比</th><td>{(rk4Cal.dlcUnderfocusFraction * 100).toFixed(1)}%（三阶理论 75%）</td></tr>
                <tr><th>半径缩小倍率</th><td>{rk4Cal.dlcShrinkRatio.toFixed(2)}×（三阶理论 4.0×）</td></tr>
                <tr><th>数值球差系数 Cs</th><td>{rk4Cal.csNumericalMm.toFixed(1)} mm（大孔径教学透镜）</td></tr>
                <tr><th>电流/电压焦移灵敏度比</th><td>{rk4Cal.currentToVoltageRatio.toFixed(3)}×（非相对论 −2.0×）</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      {:else if v.rk4Submode === 'chromatic'}
        <table class="sub-table">
          <thead>
            <tr>
              <th>入射电子（r0 = 0.72 mm）</th>
              <th>能量</th>
              <th>入口处洛伦兹力 |F|</th>
              <th>瞬时曲率半径 R = γmv²/|F|</th>
              <th>实际焦点 z</th>
            </tr>
          </thead>
          <tbody>
            {#each rk4ChromCompare as row}
              <tr>
                <td>{row.label}</td>
                <td>{row.kv.toFixed(2)} keV</td>
                <td>{row.forceFn.toFixed(1)} fN</td>
                <td>{row.radiusMm.toFixed(2)} mm</td>
                <td>{row.focusMm ? row.focusMm.toFixed(3) + ' mm' : '超出计算域'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
        <div class="hint">
          快电子受到的洛伦兹力反而更大（|F| ∝ v），但所需向心力 ∝ v² 涨得更快，轨道曲率半径 R 更大，因此推迟聚焦。
        </div>
      {:else if rk4QuadCompare}
        <div class="readout">
          <span>X 入射焦点 {rk4QuadCompare.fx?.toFixed(3) ?? '—'} mm</span>
          <span>Y 入射焦点 {rk4QuadCompare.fy?.toFixed(3) ?? '—'} mm</span>
          <span>焦点分离 Δz = {rk4QuadCompare.split.toFixed(3)} mm</span>
          <span>净四极梯度 {((v.rk4QuadErr + v.rk4QuadStig) * 1000).toFixed(1)} mT/mm</span>
        </div>
        <div class="hint">
          将 Stig X 补偿调至寄生四极的精确相反数（{( -v.rk4QuadErr * 1000).toFixed(0)} mT/mm），X 与 Y 焦点即重合归零。
        </div>
      {/if}
    </div>
  {:else}
    <div class="hint">正在按需载入第三篇磁场网格（lens-field.json）…</div>
  {/if}
{:else}
  {#if v.challengeActive}
    <div class="notice" class:warn={!challengeSolved}>
      {#if challengeSolved}
        已成功消除未知像散！残余像散 {astigState.residualNm.toFixed(0)} nm，总束斑 D50 = {psfDisplay.d50Nm.toFixed(2)} nm。可点「未知像散消像散练习」换下一角度。
      {:else}
        消像散练习：已注入一个斜向未知像散。先来回拖「离焦 Δf」确认 90° 拉丝翻转，停在中间圆斑附近，再交替调节 Stig X 与 Stig Y 把颗粒捏圆、精调焦至最锐。
      {/if}
    </div>
  {/if}

  <div class="row">
    <label>
      离焦 Δf <input type="range" min="-900" max="900" step="10" bind:value={v.defocusNm} />{v.defocusNm} nm
    </label>
    <button on:click={() => (v.defocusNm = 0)}>高斯焦面 0</button>
    {#if v.useSpherical}
      <button on:click={() => (v.defocusNm = Math.max(-900, optSphDefocusNm))}>
        球差最佳 {optSphDefocusNm} nm
      </button>
    {/if}
    {#if v.useAstig && astigState.residualNm > 20}
      <button on:click={() => (v.defocusNm = Math.round(-0.5 * astigState.residualNm))}>欠焦焦线</button>
      <button on:click={() => (v.defocusNm = Math.round(0.5 * astigState.residualNm))}>过焦焦线</button>
    {/if}
  </div>

  <div class="row">
    <label>电压 <input type="range" min="1" max="20" step="0.5" bind:value={v.voltageKv} />{v.voltageKv} kV</label>
    <label>会聚半角 α <input type="range" min="3" max="18" step="0.5" bind:value={v.alphaMrad} />{v.alphaMrad} mrad</label>
    <select aria-label="电子源" bind:value={v.gun}>
      {#each Object.values(GUN_PRESETS) as g}<option value={g.id}>{g.label} (ΔE={g.deltaEEv} eV)</option>{/each}
    </select>
    <select aria-label="标准教学标样" bind:value={v.sampleKind}>
      <option value="gold">Au 颗粒（0.5 nm/px）</option>
      <option value="doublet">2 nm 双圆盘（0.125 nm/px）</option>
      <option value="edge">理想阶跃边（0.5 nm/px）</option>
    </select>
    <label><input type="checkbox" bind:checked={v.logScale} />PSF 对数增强</label>
  </div>

  {#if v.useAstig}
    <div class="row">
      {#if !v.challengeActive}
        <label>寄生像散 <input type="range" min="0" max="900" step="20" bind:value={v.parasiticAstigNm} />{v.parasiticAstigNm} nm</label>
        <label>像散方位 <input type="range" min="0" max="175" step="5" bind:value={v.parasiticAngleDeg} />{v.parasiticAngleDeg}°</label>
      {/if}
      <label>Stig X <input type="range" min="-900" max="900" step="10" bind:value={v.stigXNm} />{v.stigXNm} nm</label>
      <label>Stig Y <input type="range" min="-900" max="900" step="10" bind:value={v.stigYNm} />{v.stigYNm} nm</label>
      {#if !v.challengeActive}
        <button
          on:click={() => {
            const rad2 = (2 * v.parasiticAngleDeg * Math.PI) / 180;
            v.stigXNm = Math.round(-v.parasiticAstigNm * Math.cos(rad2));
            v.stigYNm = Math.round(-v.parasiticAstigNm * Math.sin(rad2));
          }}
        >
          自动消像散归零
        </button>
      {/if}
    </div>
  {/if}

  {#if v.useChromatic}
    <div class="row">
      <label>高压纹波 ΔV/V <input type="range" min="0" max="400" step="10" bind:value={v.rippleVPpm} />{v.rippleVPpm} ppm</label>
      <label>电流纹波 ΔI/I <input type="range" min="0" max="400" step="10" bind:value={v.rippleIPpm} />{v.rippleIPpm} ppm（2× 权重）</label>
    </div>
  {/if}

  <div class="sheet">
    <div class="grid3">
      <div class="panel">
        <View data={psfVisData} label={v.logScale ? '01　二维束斑 PSF（对数增强）' : '01　二维束斑 PSF（线性）'} span={32}>
          <svg viewBox="0 0 128 128">
            <path d="M64 0V128M0 64H128" stroke="#ffffff40" stroke-width="0.6" stroke-dasharray="2 2" />
          </svg>
        </View>
      </div>
      <div class="panel">
        <div class="panel-title">
          <strong>02　正交强度剖面（±16 nm）</strong>
          <span>青绿 X · 铜橙 Y</span>
        </div>
        <svg class="svg-frame" viewBox="0 0 360 170" aria-label="束斑 X 与 Y 正交强度分布曲线">
          <path d="M0 16H360M0 84H360M0 152H360" stroke="var(--rule)" fill="none" />
          <path d="M180 10V156" stroke="var(--rule)" stroke-dasharray="4 3" fill="none" />
          <path d={profilePath(psfDisplay.profileX)} stroke="var(--teal)" stroke-width="2" fill="none" />
          <path d={profilePath(psfDisplay.profileY)} stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 3" fill="none" />
          <text x="6" y="80" fill="var(--dim)" font-size="11">50% 半高线</text>
          <text x="6" y="166" fill="var(--dim)" font-size="11">−16 nm</text>
          <text x="172" y="166" fill="var(--dim)" font-size="11">0</text>
          <text x="318" y="166" fill="var(--dim)" font-size="11">+16 nm</text>
        </svg>
        <div class="readout" style="margin-top:6px">
          <span>FWHM X {psfDisplay.fwhmXNm.toFixed(2)} nm</span>
          <span>Y {psfDisplay.fwhmYNm.toFixed(2)} nm</span>
          <span>D50 {psfDisplay.d50Nm.toFixed(2)} nm</span>
          <span>D80 {psfDisplay.d80Nm.toFixed(2)} nm</span>
        </div>
      </div>
      <div class="panel">
        <View
          data={convolvedSpecimen}
          label={'03　同一纳米标样实景'}
          span={128 * samplePitch}
        />
        <small style="display:block;margin-top:6px">
          复用第六篇标准纳米标样与 FFT 卷积链（无额外噪声）。
        </small>
      </div>
    </div>
  </div>

  <div class="readout">
    {#if v.useSpherical}<span>解析球差 ds = {dsFormulaNm.toFixed(2)} nm（¾ 最佳欠焦 {optSphDefocusNm} nm）</span>{/if}
    {#if v.useAstig}<span>残余像散 Δfa = {astigState.residualNm.toFixed(0)} nm（da = {daFormulaNm.toFixed(2)} nm）</span>{/if}
    {#if v.useChromatic}<span>解析色差 dc = {dcFormulaNm.toFixed(2)} nm（等效 ΔE/E0 = {(relE * 100).toFixed(4)}%）</span>{/if}
    <span>窗内通量 {(psfDisplay.enclosedMass * 100).toFixed(1)}%</span>
  </div>

  <div>
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch04-spot-lab"
      href={chapter(6, 'resolution')}
      on:click={() =>
        transfer('resolution', {
          probeSpec: spec,
          probeLabel: probeSummaryLabel,
          beam: Number(psfDisplay.d50Nm.toFixed(2)),
          keV: v.voltageKv,
        })}
    >
      用当前束斑核检查第六篇四道关卡 ↗
    </a>
    <a
      class="l5-transfer"
      data-cross-chapter-link
      data-origin-anchor="ch04-spot-lab"
      href={chapter(6, 'metrology')}
      on:click={() =>
        transfer('metrology', {
          probeSpec: spec,
          probeLabel: probeSummaryLabel,
          edge: v.sampleKind === 'edge',
        })}
    >
      带当前像差去第六篇测边缘与 2D FFT ↗
    </a>
  </div>
{/if}

{/if}
