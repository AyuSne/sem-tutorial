<script lang="ts">
  import {
    BEAM_ZONES,
    BEAM_ZONE_LABELS,
    type BeamZoneId,
    type BeamZoneSpec,
  } from '@/data/glossary-anatomy';

  interface Props {
    selectedZone: 'all' | BeamZoneId;
    previewZone: BeamZoneId | null;
    zoneCounts: Record<BeamZoneId, number>;
    baseUrl: string;
    onSelectZone: (zone: 'all' | BeamZoneId) => void;
    onHoverZone?: (zone: BeamZoneId | null) => void;
  }

  let {
    selectedZone,
    previewZone,
    zoneCounts,
    baseUrl,
    onSelectZone,
    onHoverZone,
  }: Props = $props();

  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  let hoveredDiagramZone = $state<Exclude<BeamZoneId, 'full-chain'> | null>(null);

  const focusedZone = $derived<BeamZoneId | null>(
    hoveredDiagramZone ?? previewZone ?? (selectedZone === 'all' ? null : selectedZone)
  );

  const focusedSpec = $derived<BeamZoneSpec | null>(
    focusedZone && focusedZone !== 'full-chain'
      ? BEAM_ZONES.find((z) => z.id === focusedZone) ?? null
      : null
  );

  const selectedSpec = $derived<BeamZoneSpec | null>(
    selectedZone !== 'all' && selectedZone !== 'full-chain'
      ? BEAM_ZONES.find((z) => z.id === selectedZone) ?? null
      : null
  );

  const isFullChain = $derived(focusedZone === 'full-chain');

  const activeBox = $derived.by(() => {
    if (!focusedSpec) return { top: 18, height: 76, visible: false };
    return {
      top: focusedSpec.yStart,
      height: focusedSpec.yEnd - focusedSpec.yStart,
      visible: true,
    };
  });

  const selectedBox = $derived.by(() => {
    if (!selectedSpec) return { top: 18, height: 76, visible: false };
    return {
      top: selectedSpec.yStart,
      height: selectedSpec.yEnd - selectedSpec.yStart,
      visible: true,
    };
  });

  function toggleZone(id: BeamZoneId) {
    if (selectedZone === id) onSelectZone('all');
    else onSelectZone(id);
  }

  function handleZoneEnter(id: Exclude<BeamZoneId, 'full-chain'>) {
    hoveredDiagramZone = id;
    onHoverZone?.(id);
  }

  function handleZoneLeave() {
    hoveredDiagramZone = null;
    onHoverZone?.(null);
  }
</script>

<aside class="column-map" aria-label="扫描电镜纵剖光路定位">
  <div class="column-map-desktop">
    <div class="column-map-head">
      <span class="column-map-title">沿电子束定位</span>
      {#if selectedZone !== 'all'}
        <button
          type="button"
          class="column-clear"
          onclick={() => onSelectZone('all')}
        >
          查看全部
        </button>
      {/if}
    </div>

    <div class="column-svg-wrap">
      <!-- 动态滑移高亮框（按 viewBox 百分比精准对齐各光路区段） -->
      <div
        class="zone-cursor is-selected"
        class:is-visible={selectedBox.visible}
        style={`top: ${(selectedBox.top / 520) * 100}%; height: ${(selectedBox.height / 520) * 100}%;`}
        aria-hidden="true"
      ></div>
      <div
        class="zone-cursor is-preview"
        class:is-visible={activeBox.visible && focusedZone !== selectedZone}
        style={`top: ${(activeBox.top / 520) * 100}%; height: ${(activeBox.height / 520) * 100}%;`}
        aria-hidden="true"
      ></div>

      <svg
        class="column-svg"
        class:full-chain-active={isFullChain}
        viewBox="0 0 272 520"
        role="img"
        aria-label="扫描电子显微镜纵剖结构图，点击各区段可筛选对应部件与概念"
      >
        <!-- 1. 中心电子束路径 -->
        <g class="beam-axis">
          <!-- 电子束包络：枪尖 → 交叉点 → C1 → 喷射光阑 → C2 → 物镜光阑 → 扫描支点 → 物镜聚焦到样品 -->
          <path
            class="beam-envelope"
            d="M104 34 L109 56 L104 70 L114 114 L107 140 L112 162 L104 198 L109 226 L104 274 L112 346 L104 438 L96 346 L104 274 L99 226 L104 198 L96 162 L101 140 L94 114 L104 70 L99 56 Z"
          />
          <line class="beam-core" x1="104" y1="34" x2="104" y2="438" />
        </g>

        <!-- 2. 外壳轮廓：枪室、镜筒与样品室 -->
        <g class="housing-outline">
          <!-- 枪室与镜筒外管 -->
          <path d="M62 24 C62 18 146 18 146 24 L146 94 L140 94 L140 314 L154 314 L154 374 L174 374 L174 484 L34 484 L34 374 L54 374 L54 314 L68 314 L68 94 L62 94 Z" />
          <!-- 真空腔底板与抽气口 -->
          <path d="M88 484 L88 502 M120 484 L120 502 M82 502 L126 502" />
        </g>

        <!-- 3. 电子枪部件（gun） -->
        <g class="part-group" class:is-active={focusedZone === 'gun'}>
          <!-- 发夹灯丝 / 针尖 -->
          <path class="part-accent" d="M98 22 L104 34 L110 22" />
          <!-- 韦内尔特杯 -->
          <path class="part-iron" d="M78 30 L86 30 L86 50 L97 50 L97 56 L78 56 Z M130 30 L122 30 L122 50 L111 50 L111 56 L130 56 Z" />
          <!-- 引出极 -->
          <path class="part-stroke" d="M76 66 L96 66 M112 66 L132 66" />
          <!-- 加速阳极 -->
          <path class="part-iron" d="M70 80 L96 80 L96 86 L70 86 Z M112 80 L138 80 L138 86 L112 86 Z" />
        </g>

        <!-- 4. 两级聚光镜与喷射光阑（condenser） -->
        <g class="part-group" class:is-active={focusedZone === 'condenser'}>
          <!-- C1 磁轭与线圈 -->
          <path class="part-iron" d="M70 104 L95 104 L95 112 L78 112 L78 124 L95 124 L95 132 L70 132 Z" />
          <path class="part-iron" d="M138 104 L113 104 L113 112 L130 112 L130 124 L113 124 L113 132 L138 132 Z" />
          <rect class="part-coil" x="80" y="114" width="12" height="8" rx="1" />
          <rect class="part-coil" x="116" y="114" width="12" height="8" rx="1" />
          <!-- 喷射光阑 -->
          <path class="part-stroke-strong" d="M72 140 L99 140 M109 140 L136 140" />
          <!-- C2 磁轭与线圈 -->
          <path class="part-iron" d="M70 148 L95 148 L95 156 L78 156 L78 168 L95 168 L95 176 L70 176 Z" />
          <path class="part-iron" d="M138 148 L113 148 L113 156 L130 156 L130 168 L113 168 L113 176 L138 176 Z" />
          <rect class="part-coil" x="80" y="158" width="12" height="8" rx="1" />
          <rect class="part-coil" x="116" y="158" width="12" height="8" rx="1" />
        </g>

        <!-- 5. 双级对中与物镜光阑/偏转选孔（aperture） -->
        <g class="part-group" class:is-active={focusedZone === 'aperture'}>
          <!-- 双级对中线圈 -->
          <rect class="part-coil" x="84" y="190" width="9" height="10" rx="1" />
          <rect class="part-coil" x="115" y="190" width="9" height="10" rx="1" />
          <rect class="part-coil" x="84" y="205" width="9" height="10" rx="1" />
          <rect class="part-coil" x="115" y="205" width="9" height="10" rx="1" />
          <!-- 五孔钼片与推拉杆 -->
          <path class="part-stroke-strong" d="M44 226 L99 226 M109 226 L134 226" />
          <rect class="part-iron" x="36" y="221" width="10" height="10" rx="1.5" />
          <circle class="part-hole" cx="88" cy="226" r="1.5" />
          <circle class="part-hole" cx="95" cy="226" r="1.5" />
          <circle class="part-hole" cx="115" cy="226" r="1.5" />
          <!-- 下偏转回正示意 -->
          <path class="part-dash" d="M97 234 L104 240 L111 234" />
        </g>

        <!-- 6. 上下双偏转扫描线圈与八极消像散器（scan） -->
        <g class="part-group" class:is-active={focusedZone === 'scan'}>
          <!-- 上下双偏转线圈 -->
          <rect class="part-coil" x="82" y="255" width="10" height="11" rx="1" />
          <rect class="part-coil" x="116" y="255" width="10" height="11" rx="1" />
          <rect class="part-coil" x="82" y="271" width="10" height="11" rx="1" />
          <rect class="part-coil" x="116" y="271" width="10" height="11" rx="1" />
          <!-- 扫描双偏转示意虚线与支点 -->
          <path class="part-dash" d="M104 252 L111 268 L104 282 L94 318" />
          <circle class="part-pivot" cx="104" cy="282" r="2.2" />
          <!-- 八极消像散器环 -->
          <path class="part-iron" d="M84 291 L96 291 L96 300 L84 300 Z M112 291 L124 291 L124 300 L112 300 Z" />
          <line class="part-teal" x1="88" y1="295.5" x2="94" y2="295.5" />
          <line class="part-teal" x1="114" y1="295.5" x2="120" y2="295.5" />
        </g>

        <!-- 7. 物镜磁轭、极靴窄缝与减速焦区（objective） -->
        <g class="part-group" class:is-active={focusedZone === 'objective'}>
          <!-- 锥形物镜磁轭与极靴 -->
          <path class="part-iron" d="M56 316 L100 316 L100 330 L74 330 L74 352 L96 358 L92 368 L56 368 Z" />
          <path class="part-iron" d="M152 316 L108 316 L108 330 L134 330 L134 352 L112 358 L116 368 L152 368 Z" />
          <rect class="part-coil" x="78" y="334" width="14" height="16" rx="1.5" />
          <rect class="part-coil" x="116" y="334" width="14" height="16" rx="1.5" />
          <!-- 极靴窄缝磁场弧线 -->
          <path class="part-field" d="M97 334 C101 342 101 350 96 356 M111 334 C107 342 107 350 112 356" />
        </g>

        <!-- 8. 探测系统（detectors） -->
        <g class="part-group" class:is-active={focusedZone === 'detectors'}>
          <!-- In-lens 镜筒内探测环 -->
          <path class="part-teal-strong" d="M92 374 L99 374 M109 374 L116 374" />
          <!-- 四瓣环状 BSE 探测器 -->
          <path class="part-iron" d="M84 384 L99 384 L99 390 L84 390 Z M109 384 L124 384 L124 390 L109 390 Z" />
          <!-- 侧装 ET 探测器（栅网 + 闪烁体 + 光导） -->
          <path class="part-iron" d="M22 403 L54 403 L64 410 L64 418 L54 425 L22 425 Z" />
          <line class="part-teal-strong" x1="65" y1="409" x2="65" y2="419" />
          <!-- SE 飞向 ET 的弯曲轨迹 -->
          <path class="part-signal-se" d="M102 436 C89 428 79 418 67 414" />
          <!-- BSE 直飞向环状探测器 -->
          <path class="part-signal-bse" d="M101 435 L92 392 M107 435 L116 392" />
          <!-- 右侧 SDD / EDS 探头（收在腔壁内侧，避开右侧标注文字） -->
          <path class="part-iron" d="M167 394 L144 407 L148 414 L171 401 Z" />
          <line class="part-signal-eds" x1="108" y1="435" x2="145" y2="411" />
        </g>

        <!-- 9. 样品与样品台（stage） -->
        <g class="part-group" class:is-active={focusedZone === 'stage'}>
          <!-- 样品与水滴状相互作用区 -->
          <rect class="part-sample" x="84" y="438" width="40" height="8" rx="1" />
          <path class="part-volume" d="M104 438 C108 441 108 445 104 445 C100 445 100 441 104 438 Z" />
          <!-- 五轴倾转样品台底座 -->
          <path class="part-iron" d="M74 448 L134 448 L128 458 L80 458 Z M94 458 L114 458 L114 472 L94 472 Z" />
        </g>

        <!-- 10. 真空抽气示意（vacuum） -->
        <g class="part-group" class:is-active={focusedZone === 'vacuum'}>
          <path class="part-vacuum-arrow" d="M104 486 L104 504 M99 499 L104 505 L109 499" />
          <path class="part-dash" d="M54 90 L42 90 M54 182 L42 182 M34 480 L22 480" />
        </g>

        <!-- 11. 可交互区段热区与右侧引线标签 -->
        {#each BEAM_ZONES as zone (zone.id)}
          {@const midY = (zone.yStart + zone.yEnd) / 2}
          {@const isSelected = selectedZone === zone.id}
          {@const isFocused = focusedZone === zone.id}
          {@const count = zoneCounts[zone.id] || 0}
          <g
            class="zone-hit"
            class:is-selected={isSelected}
            class:is-focused={isFocused}
            role="button"
            tabindex="0"
            aria-pressed={isSelected}
            aria-label={`筛选${zone.label}（${count} 项）`}
            onclick={() => toggleZone(zone.id)}
            onkeydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleZone(zone.id);
              }
            }}
            onmouseenter={() => handleZoneEnter(zone.id)}
            onmouseleave={handleZoneLeave}
            onfocus={() => handleZoneEnter(zone.id)}
            onblur={handleZoneLeave}
          >
            <rect
              class="zone-hit-rect"
              x="8"
              y={zone.yStart}
              width="258"
              height={zone.yEnd - zone.yStart}
              rx="4"
            />
            <line
              class="zone-leader"
              x1="176"
              y1={midY}
              x2="188"
              y2={midY}
            />
            <circle class="zone-dot" cx="176" cy={midY} r={isSelected || isFocused ? 2.6 : 1.8} />
            <text class="zone-label" x="193" y={midY + 4}>
              {zone.shortLabel}
            </text>
            <text class="zone-count" x="266" y={midY + 4} text-anchor="end">
              {count}
            </text>
          </g>
        {/each}
      </svg>
    </div>

    <div class="column-map-foot">
      <div class="column-map-status">
        {#if focusedSpec}
          <strong>{focusedSpec.label}</strong>
          <span>{focusedSpec.rangeText}</span>
        {:else if isFullChain}
          <strong>{BEAM_ZONE_LABELS['full-chain']}</strong>
          <span>贯穿发射、聚焦、扫描、探测与采样</span>
        {:else}
          <strong>全部光路区段</strong>
          <span>点击部件区段可按位置筛选</span>
        {/if}
      </div>

      {#if selectedSpec?.homeQuery}
        <a
          class="column-home-link"
          href={`${normBase}${selectedSpec.homeQuery}`}
        >
          在首页三维模型查看 →
        </a>
      {/if}
    </div>
  </div>

  <!-- 窄屏 / 手机端紧凑沿束导览条 -->
  <div class="column-map-mobile" role="group" aria-label="按电镜部件位置筛选">
    <button
      type="button"
      class="zone-pill"
      aria-pressed={selectedZone === 'all'}
      onclick={() => onSelectZone('all')}
    >
      全机
    </button>
    {#each BEAM_ZONES as zone (zone.id)}
      <button
        type="button"
        class="zone-pill"
        aria-pressed={selectedZone === zone.id}
        onclick={() => toggleZone(zone.id)}
      >
        {zone.shortLabel}
        <span class="zone-pill-count">{zoneCounts[zone.id] || 0}</span>
      </button>
    {/each}
  </div>
</aside>
