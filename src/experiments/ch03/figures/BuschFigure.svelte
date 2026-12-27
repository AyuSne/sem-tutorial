<script lang="ts">
  import { onMount } from 'svelte';
  import { getChapterPath } from '@/data/catalog';
  import { type LensFieldDataset, sampleLensField } from '@/physics/lens-field';
  import { ensureFieldDataset } from '../scenes/scene-registry';

  const baseUrl = import.meta.env.BASE_URL || '/';
  const ch08BuschHref = `${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-busch-formula`;
  const ch08ProofHref = `${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-proof-busch-theorem`;

  let mode = $state<0 | 1 | 2>(1);
  let currentA = $state(1.8);
  let voltageKv = $state(15);
  let fieldData = $state<LensFieldDataset | null>(null);

  onMount(async () => {
    fieldData = await ensureFieldDataset();
  });

  let curve = $derived.by(() => {
    if (!fieldData) {
      return { path: '', peakLabel: '加载场数据…', focalText: '正在加载轴对称磁静场表…' };
    }
    const vals: number[] = [];
    let sum = 0;
    for (let j = 0; j <= 400; j++) {
      const v = sampleLensField(fieldData, 0, -20 + j / 10, currentA)[0];
      sum += v * v * 0.1;
      vals.push([v * 1e3, v * v, sum][mode]);
    }
    const base = mode === 0 ? 130 : 222;
    const scale = [0.37, 3070, 1160][mode];
    const path = vals
      .map((y, i) => `${i ? 'L' : 'M'}${(50 + i * 1.4).toFixed(2)} ${(base - y * scale).toFixed(3)}`)
      .join('');
    const f = currentA
      ? ((8 * 9.1093837e-31 * voltageKv * 1e3) / 1.602176634e-19 / (sum * 1e-3)) * 1e3
      : Infinity;
    const bz0 = currentA * fieldData.field[0][0][0];
    const peakLabel =
      mode === 0
        ? `${(bz0 * 1000).toFixed(1)} mT`
        : mode === 1
          ? `${(bz0 * bz0).toFixed(5)} T²`
          : `${sum.toFixed(5)} T² mm`;
    const focalText = currentA
      ? `薄透镜焦距  ${f.toFixed(2)} mm`
      : '零励磁，平行束不发生磁聚焦';
    return { path, base, peakLabel, focalText };
  });
</script>

<section id="busch" class="figure" data-atlas-added="figure" data-pagefind-ignore="all" aria-label="布施薄透镜公式轴上磁场与积分交互图">
  <div class="compare">
    {#each ['轴向磁场', '磁场平方', '累计积分'] as title, i}
      <button type="button" aria-pressed={mode === i} onclick={() => (mode = i as 0 | 1 | 2)}>
        {title}
      </button>
    {/each}
  </div>
  <div class="chart">
    <svg class="illustration" viewBox="0 0 660 266" role="img" aria-label="轴上磁场、磁场平方与累计积分曲线">
      <path d={`M50 ${curve.base ?? 222}H610 M330 28V230`} stroke="var(--rule)" stroke-width="1" fill="none" />
      {#if curve.path}
        <path fill="var(--teal)" opacity=".085" d={`${curve.path}L610 ${curve.base}H50Z`} />
        <path d={curve.path} stroke="var(--teal)" stroke-width="2.3" fill="none" stroke-linejoin="round" />
      {/if}
      <text x="50" y="20" fill="currentColor" text-anchor="start">
        {['Bz  (mT)', 'Bz²  (T²)', '∫ Bz² dz  (T² mm)'][mode]}
      </text>
      <text x="610" y="20" fill="var(--teal)" text-anchor="end">{curve.peakLabel}</text>
      {#each [-20, -10, 0, 10, 20] as v}
        <text x={330 + 14 * v} y="252" fill="currentColor" text-anchor="middle">{v}</text>
      {/each}
      <text x="655" y="252" fill="currentColor" text-anchor="end">mm</text>
    </svg>
  </div>
  <div class="dials">
    <label>
      励磁电流
      <input
        type="range"
        min="-2.5"
        max="2.5"
        step="0.05"
        bind:value={currentA}
        aria-label="励磁电流"
      />
      <output>{currentA.toFixed(2)} A</output>
    </label>
    <label>
      加速电压
      <input
        type="range"
        min="8"
        max="30"
        step="1"
        bind:value={voltageKv}
        aria-label="加速电压"
      />
      <output>{voltageKv} kV</output>
    </label>
  </div>
  <div class="answer">{curve.focalText}</div>
  <small>
    教学透镜的轴上场。薄透镜、近轴、非相对论近似，焦距从等效主面起算。三维实验的最近轴坐标从极靴中面起算。
    <a
      class="derivation-link"
      href={ch08BuschHref}
      data-cross-chapter-link
      data-origin-anchor="busch"
      data-origin-snippet="布施薄透镜焦距公式"
    >
      第八篇 1.4 完整推导 →
    </a>
    <a
      class="derivation-link"
      href={ch08ProofHref}
      data-cross-chapter-link
      data-origin-anchor="busch"
      data-origin-snippet="布施定理与柱坐标严格证明"
    >
      2.1 柱坐标折叠证明 →
    </a>
  </small>
</section>
