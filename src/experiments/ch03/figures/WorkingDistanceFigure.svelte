<script lang="ts">
  import { onMount } from 'svelte';
  import { getChapterPath } from '@/data/catalog';
  import { chapterBridge } from '@/stores/chapter-bridge';

  const baseUrl = import.meta.env.BASE_URL || '/';
  const ch08DofHref = `${getChapterPath('08-lens-mathematics', baseUrl)}#ch08-dof-derivation`;

  let wd = $state(4);
  let aperture = $state(30);

  let geom = $derived.by(() => {
    const alpha = aperture / (2 * wd);
    const dep = 50 / alpha;
    const y = 52 + wd * 9;
    const r = aperture * 1.25;
    const r2 = Math.min(105, 52 * alpha);
    const dy = Math.max(24, Math.min(110, (r2 / alpha) * 2));
    const wing = Math.min(100, dep);
    return { alpha, dep, y, r, r2, dy, wing };
  });

  onMount(() => {
    chapterBridge.setDistanceHandler((nextWd) => {
      wd = nextWd;
    });
    return () => chapterBridge.setDistanceHandler(null);
  });
</script>

<section id="distance" class="figure" data-atlas-added="figure" data-pagefind-ignore="all" aria-label="工作距离与景深权衡交互图">
  <div class="chart">
    <svg class="illustration" viewBox="0 0 640 312" role="img" aria-label="工作距离、会聚半角与景深几何关系">
      <text x="155" y="22" fill="currentColor" text-anchor="middle">物镜光阑</text>
      <path d="M155 46V282" stroke="var(--rule)" stroke-width="1" stroke-dasharray="4 4" fill="none" />
      <path d={`M32 52H${155 - geom.r} M${155 + geom.r} 52H278`} stroke="var(--muted)" stroke-width="10" fill="none" />
      <path
        d={`M${155 - geom.r} 52L155 ${geom.y}L${155 + geom.r} 52`}
        stroke="var(--accent)"
        stroke-width="2"
        fill="none"
        stroke-linejoin="round"
      />
      <path d={`M50 ${geom.y}H260`} stroke="var(--teal)" stroke-width="4" fill="none" />
      <text x="155" y={geom.y + 25} fill="currentColor" text-anchor="middle">样品面</text>

      <text x="475" y="22" fill="currentColor" text-anchor="middle">焦点附近</text>
      <rect
        x="345"
        width="260"
        y={154 - geom.wing}
        height={geom.wing * 2}
        fill="var(--teal)"
        opacity=".10"
      />
      <path
        d={`M${475 - geom.r2} ${154 - geom.dy}L${475 + geom.r2} ${154 + geom.dy} M${475 + geom.r2} ${154 - geom.dy}L${475 - geom.r2} ${154 + geom.dy}`}
        stroke="var(--accent)"
        stroke-width="2"
        fill="none"
      />
      <path d="M345 154H605" stroke="var(--teal)" stroke-width="1" stroke-dasharray="4 3" fill="none" />
      <text x="475" y="293" fill="var(--teal)" text-anchor="middle">景深约 {geom.dep.toFixed(1)} μm</text>
    </svg>
  </div>
  <div class="dials">
    <label>
      工作距离
      <input type="range" min="2" max="22" step="0.5" bind:value={wd} aria-label="工作距离" />
      <output>{wd} mm</output>
    </label>
    <label>
      光阑直径
      <input type="range" min="10" max="80" step="5" bind:value={aperture} aria-label="光阑直径" />
      <output>{aperture} μm</output>
    </label>
  </div>
  <div class="answer">会聚半角约 {geom.alpha.toFixed(2)} mrad</div>
  <small>
    简化几何，光阑紧邻物镜主面，允许模糊直径 50 nm。每次改变工作距离后保持对焦。图中横向及焦区分别放大，浅色带标出容许范围。
    <a
      class="derivation-link"
      href={ch08DofHref}
      data-cross-chapter-link
      data-origin-anchor="distance"
      data-origin-snippet="工作距离与景深"
    >
      第八篇 2.3 景深公式推导 →
    </a>
  </small>
</section>
