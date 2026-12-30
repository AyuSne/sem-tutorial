<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { CHAPTER_CATALOG, getChapterPath } from '@/data/catalog';
  import {
    BEAM_ZONES,
    BEAM_ZONE_LABELS,
    CORE_GLOSSARY,
    INDEX_KIND_LABELS,
    INDEX_KIND_ORDER,
    TARGET_ROLE_LABELS,
    filterGlossaryEntries,
    getBeamZoneCounts,
    getTermById,
    type BeamZoneId,
    type GlossarySortMode,
    type GlossaryTerm,
    type IndexKind,
  } from '@/data/glossary';
  import GlossaryColumnDiagram from '@/components/GlossaryColumnDiagram.svelte';
  import { recordCrossChapterJump } from '@/stores/reading-return';

  interface Props {
    baseUrl: string;
  }

  let { baseUrl }: Props = $props();
  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  const kindTabs: readonly { id: 'all' | IndexKind; label: string }[] = [
    { id: 'all', label: '全部' },
    ...INDEX_KIND_ORDER.map((id) => ({ id, label: INDEX_KIND_LABELS[id] })),
  ];

  const sortOptions: readonly { id: GlossarySortMode; label: string }[] = [
    { id: 'beam', label: '沿束路' },
    { id: 'chapter', label: '按章节' },
    { id: 'pinyin', label: '按拼音' },
    { id: 'en', label: '按英文' },
  ];

  let activeKind = $state<'all' | IndexKind>('all');
  let activeZone = $state<'all' | BeamZoneId>('all');
  let sortMode = $state<GlossarySortMode>('beam');
  let filterText = $state('');

  let expandedId = $state<string | null>(null);
  let hoveredId = $state<string | null>(null);
  let pulsedId = $state<string | null>(null);
  let pulseTimer: ReturnType<typeof setTimeout> | null = null;

  let searchInputEl = $state<HTMLInputElement | null>(null);
  let tabListEl = $state<HTMLDivElement | null>(null);
  let indicatorLeft = $state(0);
  let indicatorWidth = $state(0);
  let indicatorReady = $state(false);
  let urlHydrated = false;

  // 用于纵剖图的各区段计数：跟随当前检索词与类别筛选，方便判断每段命中多少条
  const zoneSourceEntries = $derived.by(() =>
    filterGlossaryEntries({
      kind: activeKind,
      zone: 'all',
      query: filterText,
      sort: sortMode,
    })
  );

  const zoneCounts = $derived(getBeamZoneCounts(zoneSourceEntries));

  // 用于类别标签计数：跟随当前检索词与光路区段
  const kindCounts = $derived.by(() => {
    const base = filterGlossaryEntries({
      kind: 'all',
      zone: activeZone,
      query: filterText,
      sort: sortMode,
    });
    const counts: Record<'all' | IndexKind, number> = {
      all: base.length,
      component: 0,
      concept: 0,
      artifact: 0,
      method: 0,
      formula: 0,
    };
    for (const item of base) counts[item.kind]++;
    return counts;
  });

  const visibleTerms = $derived.by<readonly GlossaryTerm[]>(() =>
    filterGlossaryEntries({
      kind: activeKind,
      zone: activeZone,
      query: filterText,
      sort: sortMode,
    })
  );

  // 当前预览的高亮光路区段：优先悬停项，其次已展开项
  const previewZone = $derived.by<BeamZoneId | null>(() => {
    if (hoveredId) {
      const hovered = getTermById(hoveredId);
      if (hovered) return hovered.beamZone;
    }
    if (expandedId) {
      const opened = getTermById(expandedId);
      if (opened) return opened.beamZone;
    }
    return null;
  });

  function hrefFor(slug: string, anchor: string): string {
    return `${getChapterPath(slug, normBase)}#${anchor}`;
  }

  function handleTermJump(targetUrl: string, termName: string) {
    recordCrossChapterJump({
      targetUrl,
      fromChapterLabel: '全书索引',
      fromSnippet: termName,
    });
  }

  function shortCueFor(term: GlossaryTerm): string {
    if (term.abbr.length > 0) return term.abbr[0];
    if (term.symbols.length > 0) return term.symbols[0];
    return '';
  }

  // 将公式里的简单下标写法（如 B_z、d_total、R_光阑）拆成安全片段，以真实 <sub> 渲染
  function parseFormulaTokens(formula: string): { text: string; isSub: boolean }[] {
    const tokens: { text: string; isSub: boolean }[] = [];
    const re = /_([A-Za-z0-9\u4e00-\u9fff]+)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(formula)) !== null) {
      if (m.index > last) {
        tokens.push({ text: formula.slice(last, m.index), isSub: false });
      }
      tokens.push({ text: m[1], isSub: true });
      last = m.index + m[0].length;
    }
    if (last < formula.length) {
      tokens.push({ text: formula.slice(last), isSub: false });
    }
    return tokens;
  }

  function toggleRow(id: string) {
    expandedId = expandedId === id ? null : id;
  }

  function handleSelectKind(kind: 'all' | IndexKind) {
    activeKind = kind;
    if (kind === 'component' && sortMode !== 'beam') {
      sortMode = 'beam';
    }
  }

  function handleSelectZone(zone: 'all' | BeamZoneId) {
    activeZone = zone;
    if (zone !== 'all' && expandedId) {
      const current = getTermById(expandedId);
      if (current && current.beamZone !== zone) {
        expandedId = null;
      }
    }
  }

  async function jumpToRelatedTerm(targetId: string) {
    const target = getTermById(targetId);
    if (!target) return;

    // 若当前筛选条件把目标挡住了，自动放宽对应条件，保证总能顺利到达
    if (activeKind !== 'all' && target.kind !== activeKind) {
      activeKind = 'all';
    }
    if (activeZone !== 'all' && target.beamZone !== activeZone) {
      activeZone = 'all';
    }
    if (filterText.trim()) {
      filterText = '';
    }

    expandedId = target.id;
    await tick();

    const el = document.getElementById(`term-${target.id}`);
    if (el) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
      const trigger = el.querySelector<HTMLButtonElement>('.index-trigger');
      trigger?.focus({ preventScroll: true });
    }

    if (pulseTimer) clearTimeout(pulseTimer);
    pulsedId = target.id;
    pulseTimer = setTimeout(() => {
      pulsedId = null;
    }, 1100);
  }

  function updateTabIndicator() {
    if (!tabListEl) return;
    const activeBtn = tabListEl.querySelector<HTMLButtonElement>('button[aria-selected="true"]');
    if (!activeBtn) return;
    indicatorLeft = activeBtn.offsetLeft;
    indicatorWidth = activeBtn.offsetWidth;
    indicatorReady = true;
  }

  function syncUrlState() {
    if (!urlHydrated || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const setOrDel = (key: string, val: string | null, fallback: string) => {
      if (!val || val === fallback) url.searchParams.delete(key);
      else url.searchParams.set(key, val);
    };
    setOrDel('kind', activeKind, 'all');
    setOrDel('zone', activeZone, 'all');
    setOrDel('sort', sortMode, 'beam');
    setOrDel('q', filterText.trim(), '');
    setOrDel('open', expandedId, '');
    const next = url.pathname + (url.search ? url.search : '') + url.hash;
    const curr = window.location.pathname + window.location.search + window.location.hash;
    if (next !== curr) {
      try {
        window.history.replaceState(window.history.state, '', next);
      } catch {
        // 忽略受限 history
      }
    }
  }

  $effect(() => {
    void activeKind;
    void activeZone;
    void filterText;
    tick().then(updateTabIndicator);
  });

  $effect(() => {
    void activeKind;
    void activeZone;
    void sortMode;
    void filterText;
    void expandedId;
    syncUrlState();
  });

  onMount(() => {
    // 1. 恢复 URL 参数与 #term-id 锚点
    const params = new URLSearchParams(window.location.search);
    const kindParam = params.get('kind');
    if (kindParam && (kindParam === 'all' || (INDEX_KIND_ORDER as readonly string[]).includes(kindParam))) {
      activeKind = kindParam as 'all' | IndexKind;
    }
    const zoneParam = params.get('zone');
    const validZones = new Set<string>(['all', 'full-chain', ...BEAM_ZONES.map((z) => z.id)]);
    if (zoneParam && validZones.has(zoneParam)) {
      activeZone = zoneParam as 'all' | BeamZoneId;
    }
    const sortParam = params.get('sort');
    if (sortParam && ['beam', 'chapter', 'pinyin', 'en'].includes(sortParam)) {
      sortMode = sortParam as GlossarySortMode;
    }
    const qParam = params.get('q');
    if (qParam) filterText = qParam;

    const hashMatch = window.location.hash.match(/^#term-([a-z0-9-]+)$/);
    const openParam = params.get('open') || hashMatch?.[1] || null;
    if (openParam && getTermById(openParam)) {
      expandedId = openParam;
      tick().then(() => {
        const el = document.getElementById(`term-${openParam}`);
        el?.scrollIntoView({ behavior: 'instant', block: 'center' });
      });
    }

    urlHydrated = true;
    tick().then(updateTabIndicator);

    const onResize = () => updateTabIndicator();
    window.addEventListener('resize', onResize);

    // 2. 明暗主题切换
    const nightBtn = document.getElementById('night');
    const onNight = () => {
      const isNight = document.body.classList.toggle('night');
      try {
        localStorage.setItem('sem-atlas-theme', isNight ? 'night' : 'light');
      } catch {
        // 忽略受限存储
      }
    };
    nightBtn?.addEventListener('click', onNight);

    // 3. 轻量键盘快捷键：/ 聚焦检索，Esc 收起展开项
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.key === '/' && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputEl?.focus();
        searchInputEl?.select();
      } else if (e.key === 'Escape') {
        if (inInput && filterText) {
          filterText = '';
        } else if (expandedId) {
          const closingId = expandedId;
          expandedId = null;
          tick().then(() => {
            document
              .querySelector<HTMLButtonElement>(`#term-${closingId} .index-trigger`)
              ?.focus({ preventScroll: true });
          });
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (pulseTimer) clearTimeout(pulseTimer);
      window.removeEventListener('resize', onResize);
      nightBtn?.removeEventListener('click', onNight);
      document.removeEventListener('keydown', onKeyDown);
    };
  });
</script>

<main class="glossary-page">
  <div class="glossary-shell">
    <GlossaryColumnDiagram
      selectedZone={activeZone}
      {previewZone}
      {zoneCounts}
      {baseUrl}
      onSelectZone={handleSelectZone}
    />

    <div class="glossary-main">
      <header class="glossary-head">
        <div class="glossary-title-row">
          <h1>全书索引</h1>
          <span class="glossary-total">
            {#if visibleTerms.length === CORE_GLOSSARY.length}
              {CORE_GLOSSARY.length} 项
            {:else}
              {visibleTerms.length} / {CORE_GLOSSARY.length} 项
            {/if}
          </span>
        </div>

        <div class="glossary-search-wrap">
          <svg
            class="search-icon"
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M16 16l5 5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 1 1 0 15" />
          </svg>
          <input
            type="search"
            class="glossary-filter"
            placeholder="搜设备部件、物理概念、伪影、缩写或符号（如 喷射光阑、WD、Cₛ、ET）"
            aria-label="筛选全书索引"
            bind:this={searchInputEl}
            bind:value={filterText}
          />
          {#if filterText}
            <button
              type="button"
              class="filter-clear"
              aria-label="清空筛选词"
              onclick={() => {
                filterText = '';
                searchInputEl?.focus();
              }}
            >
              清空
            </button>
          {/if}
        </div>

        <div class="glossary-controls">
          <div
            class="kind-tabs"
            role="tablist"
            aria-label="按索引类型筛选"
            bind:this={tabListEl}
          >
            {#each kindTabs as tab (tab.id)}
              <button
                type="button"
                role="tab"
                class="kind-tab"
                aria-selected={activeKind === tab.id}
                aria-pressed={activeKind === tab.id}
                onclick={() => handleSelectKind(tab.id)}
              >
                <span>{tab.label}</span>
                <span class="tab-count">{kindCounts[tab.id]}</span>
              </button>
            {/each}
            <span
              class="tab-indicator"
              class:is-ready={indicatorReady}
              style={`transform: translateX(${indicatorLeft}px); width: ${indicatorWidth}px;`}
              aria-hidden="true"
            ></span>
          </div>

          {#if !filterText.trim()}
            <div class="sort-tabs" role="group" aria-label="排序方式">
              {#each sortOptions as opt (opt.id)}
                <button
                  type="button"
                  aria-pressed={sortMode === opt.id}
                  onclick={() => (sortMode = opt.id)}
                >
                  {opt.label}
                </button>
              {/each}
            </div>
          {/if}
        </div>

        {#if activeZone !== 'all'}
          <div class="active-filter-bar">
            <span>
              光路位置：<strong>{BEAM_ZONE_LABELS[activeZone]}</strong>（{visibleTerms.length} 项）
            </span>
            <button
              type="button"
              class="reset-zone-btn"
              onclick={() => handleSelectZone('all')}
            >
              显示整机全部 ×
            </button>
          </div>
        {/if}
      </header>

      <section class="index-list" aria-label="索引条目列表">
        {#if visibleTerms.length === 0}
          <div class="glossary-empty">
            <p>当前条件下没有匹配的条目。</p>
            <button
              type="button"
              class="empty-reset"
              onclick={() => {
                filterText = '';
                activeKind = 'all';
                activeZone = 'all';
              }}
            >
              重置全部筛选
            </button>
          </div>
        {:else}
          {#each visibleTerms as term (term.id)}
            {@const isOpen = expandedId === term.id}
            {@const primaryHref = hrefFor(term.primary.slug, term.primary.anchor)}
            {@const cue = shortCueFor(term)}
            {@const relatedTerms = term.relatedTermIds
              .map((rid) => getTermById(rid))
              .filter((item): item is GlossaryTerm => Boolean(item))}
            <article
              class="index-item"
              class:is-open={isOpen}
              class:is-pulsed={pulsedId === term.id}
              id={`term-${term.id}`}
              data-kind={term.kind}
              data-zone={term.beamZone}
              onmouseenter={() => (hoveredId = term.id)}
              onmouseleave={() => {
                if (hoveredId === term.id) hoveredId = null;
              }}
            >
              <button
                type="button"
                class="index-trigger"
                aria-expanded={isOpen}
                aria-controls={`panel-${term.id}`}
                onclick={() => toggleRow(term.id)}
                onfocus={() => (hoveredId = term.id)}
                onblur={() => {
                  if (hoveredId === term.id) hoveredId = null;
                }}
              >
                <span class="index-title-group">
                  <span class="index-zh">{term.zhName}</span>
                  <span class="index-en">{term.enName}</span>
                </span>

                <span class="index-meta-group">
                  {#if cue}
                    <span class="index-cue">{cue}</span>
                  {/if}
                  <span class="index-zone-text">
                    {activeKind === 'all' ? INDEX_KIND_LABELS[term.kind] : BEAM_ZONE_LABELS[term.beamZone]}
                  </span>
                  <svg
                    class="index-chevron"
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </span>
              </button>

              <div
                class="index-panel"
                id={`panel-${term.id}`}
                aria-hidden={!isOpen}
              >
                <div class="index-panel-inner">
                  <p class="index-summary">{term.summary}</p>

                  {#if term.formula}
                    <p class="index-formula">
                      {#each parseFormulaTokens(term.formula) as tok}
                        {#if tok.isSub}<sub>{tok.text}</sub>{:else}{tok.text}{/if}
                      {/each}
                    </p>
                  {/if}

                  <div class="index-links">
                    <a
                      class="glink is-primary"
                      href={primaryHref}
                      tabindex={isOpen ? 0 : -1}
                      onclick={() => handleTermJump(primaryHref, term.zhName)}
                    >
                      <em>主讲</em>
                      <span>
                        第{CHAPTER_CATALOG[term.primary.chapterNumber - 1]?.zhNum}篇　{term.primary.label.replace(/^第[一二三四五六七八]篇\s*·\s*/, '')}
                      </span>
                    </a>

                    {#if term.homeQuery && term.homeLabel}
                      <a
                        class="glink is-instrument"
                        href={`${normBase}${term.homeQuery}`}
                        tabindex={isOpen ? 0 : -1}
                        onclick={() => handleTermJump(`${normBase}${term.homeQuery}`, term.zhName)}
                      >
                        <em>整机</em>
                        <span>{term.homeLabel.replace(/^整机\s*·\s*/, '')}</span>
                      </a>
                    {/if}

                    {#each term.related as rel}
                      {@const relHref = hrefFor(rel.slug, rel.anchor)}
                      <a
                        class="glink"
                        class:is-proof={Boolean(rel.insideDetails)}
                        href={relHref}
                        tabindex={isOpen ? 0 : -1}
                        onclick={() => handleTermJump(relHref, term.zhName)}
                      >
                        <em>{TARGET_ROLE_LABELS[rel.role]}</em>
                        <span>{rel.label}</span>
                      </a>
                    {/each}
                  </div>

                  {#if relatedTerms.length > 0}
                    <div class="index-related">
                      <span class="related-label">关联条目</span>
                      <div class="related-list">
                        {#each relatedTerms as relTerm (relTerm.id)}
                          <button
                            type="button"
                            class="related-btn"
                            tabindex={isOpen ? 0 : -1}
                            onclick={() => jumpToRelatedTerm(relTerm.id)}
                          >
                            {relTerm.zhName}
                          </button>
                        {/each}
                      </div>
                    </div>
                  {/if}
                </div>
              </div>
            </article>
          {/each}
        {/if}
      </section>
    </div>
  </div>
</main>
