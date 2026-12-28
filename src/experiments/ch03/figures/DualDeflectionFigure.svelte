<script lang="ts">
  let dual = $state(true);
  let targetOffset = $state(73);

  let geom = $derived.by(() => {
    const x = targetOffset;
    const dx = (x * 145) / 251;
    const blocked = !dual && Math.abs(dx) > 16;
    const path = dual
      ? `M300 5V38L${300 - (x * 72) / 106} 111L300 183L${300 + x} 289`
      : `M300 5V38L${300 + dx} 183`;
    const status = blocked
      ? '射线被孔板截断'
      : dual || !x
        ? '穿过光阑中心'
        : '穿过小孔，偏离光轴';
    return { x, dx, blocked, path, status };
  });
</script>

<section id="pivot" class="figure" data-atlas-added="figure" data-pagefind-ignore="all" aria-label="单偏转与双偏转支点对比示意">
  <div class="compare">
    <button type="button" aria-pressed={!dual} onclick={() => (dual = false)}>单偏转</button>
    <button type="button" aria-pressed={dual} onclick={() => (dual = true)}>双偏转</button>
  </div>
  <div class="chart">
    <svg class="illustration" viewBox="0 0 600 313" role="img" aria-label="单偏转与双偏转扫描支点主射线几何图">
      <path d="M300 3V300" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 4" fill="none" />
      <path d="M145 38H191 M409 38H455" stroke="var(--muted)" stroke-width="13" fill="none" />
      <text x="130" y="43" fill="currentColor" text-anchor="end">上偏转器</text>
      {#if dual}
        <path d="M145 111H191 M409 111H455" stroke="var(--muted)" stroke-width="13" fill="none" />
        <text x="130" y="116" fill="currentColor" text-anchor="end">下偏转器</text>
      {/if}
      <path d="M145 183H284M316 183H455" stroke="var(--muted)" stroke-width="6" fill="none" />
      <text x="130" y="188" fill="currentColor" text-anchor="end">限束孔</text>
      <path d={geom.path} stroke="var(--accent)" stroke-width="2.6" fill="none" stroke-linejoin="round" />
      {#if !dual}
        <path
          d={`M${300 + geom.dx} 183L${300 + geom.x} 289`}
          stroke="var(--accent)"
          stroke-width="2.6"
          stroke-dasharray={geom.blocked ? '4 6' : undefined}
          fill="none"
        />
      {/if}
      <circle cx={300 + (dual ? 0 : geom.dx)} cy="183" r="4" fill="var(--accent)" />
      <path d="M160 289H440" stroke="var(--teal)" stroke-width="2" fill="none" />
      <circle cx={300 + geom.x} cy="289" r="4" fill={geom.blocked ? 'var(--muted)' : 'var(--teal)'} />
      <text x="130" y="294" fill="currentColor" text-anchor="end">样品面</text>
    </svg>
  </div>
  <div class="dials">
    <label>
      目标偏移
      <input
        type="range"
        min="-100"
        max="100"
        step="1"
        bind:value={targetOffset}
        aria-label="目标偏移"
      />
      <output>{targetOffset}%</output>
    </label>
  </div>
  <div class="answer">{geom.status}</div>
  <small>此处用下游等效限束孔说明扫描支点。首页镜筒中的选孔板位于扫描线圈上游。横向放大，省略透镜作用，虚线只表示几何延长。</small>
</section>
