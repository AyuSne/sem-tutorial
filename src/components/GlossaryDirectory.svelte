<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { getChapterPath } from '@/data/catalog';
  import {
    BEAM_ZONES,
    BEAM_ZONE_LABELS,
    INDEX_KIND_LABELS,
    INDEX_KIND_ORDER,
    TARGET_ROLE_LABELS,
    filterGlossaryEntries,
    getBeamZoneCounts,
    getTermById,
    type BeamZoneId,
    type BeamZoneSpec,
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

  let hydrated = $state(false);
  let expandedId = $state<string | null>(null);
  let hoveredId = $state<string | null>(null);
  let pulsedId = $state<string | null>(null);
  let hoverTimer: ReturnType<typeof setTimeout> | null = null;
  let pulseTimer: ReturnType<typeof setTimeout> | null = null;

  let searchInputEl = $state<HTMLInputElement | null>(null);
  let tabListEl = $state<HTMLDivElement | null>(null);
  let indicatorLeft = $state(0);
  let indicatorTop = $state(0);
  let indicatorWidth = $state(0);
  let indicatorReady = $state(false);
  let urlHydrated = false;

  const zoneSourceEntries = $derived.by(() =>
    filterGlossaryEntries({
      kind: activeKind,
      zone: 'all',
      query: filterText,
      sort: sortMode,
    })
  );

  const zoneCounts = $derived(getBeamZoneCounts(zoneSourceEntries));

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

  const activeZoneSpec = $derived<BeamZoneSpec | null>(
    activeZone !== 'all' && activeZone !== 'full-chain'
      ? BEAM_ZONES.find((z) => z.id === activeZone) ?? null
      : null
  );

  // 当前预览的高亮光路区段：优先悬停项，其次已展开项（仅在当前列表可见时）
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

  interface MathToken {
    text: string;
    kind: 'text' | 'sub' | 'sup';
  }

  // 安全拆分行内下标（_x）与上标（^(...) 或 ^x），用于公式与缩写显示
  function parseMathText(raw: string): MathToken[] {
    const tokens: MathToken[] = [];
    const re = /_([A-Za-z0-9\u4e00-\u9fff]+)|\^\(([^)]+)\)|\^([A-Za-z0-9+\-−]+)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > last) {
        tokens.push({ text: raw.slice(last, m.index), kind: 'text' });
      }
      if (m[1] !== undefined) {
        tokens.push({ text: m[1], kind: 'sub' });
      } else {
        tokens.push({ text: m[2] ?? m[3], kind: 'sup' });
      }
      last = m.index + m[0].length;
    }
    if (last < raw.length) {
      tokens.push({ text: raw.slice(last), kind: 'text' });
    }
    return tokens;
  }

  function scheduleHover(id: string | null) {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    if (id === null) {
      hoveredId = null;
      return;
    }
    hoverTimer = setTimeout(() => {
      hoveredId = id;
    }, 65);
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

  function handleTabKeyDown(e: KeyboardEvent, idx: number) {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % kindTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + kindTabs.length) % kindTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = kindTabs.length - 1;
    else return;

    e.preventDefault();
    handleSelectKind(kindTabs[nextIdx].id);
    const buttons = tabListEl?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[nextIdx]?.focus();
  }

  function handleSelectZone(zone: 'all' | BeamZoneId) {
    activeZone = zone;
  }

  async function jumpToRelatedTerm(targetId: string) {
    const target = getTermById(targetId);
    if (!target) return;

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
    indicatorTop = activeBtn.offsetTop + activeBtn.offsetHeight - 2;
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

  // 筛选变化导致已展开项不可见时同步收起，防止 URL 与剖面高亮悬空
  $effect(() => {
    if (!urlHydrated || !expandedId) return;
    if (!visibleTerms.some((t) => t.id === expandedId)) {
      expandedId = null;
    }
  });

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
    hydrated = true;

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
      const initialList = filterGlossaryEntries({
        kind: activeKind,
        zone: activeZone,
        query: filterText,
        sort: sortMode,
      });
      if (initialList.some((t) => t.id === openParam)) {
        expandedId = openParam;
        tick().then(() => {
          const el = document.getElementById(`term-${openParam}`);
          el?.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
      }
    }

    urlHydrated = true;
    tick().then(updateTabIndicator);

    const onResize = () => updateTabIndicator();
    window.addEventListener('resize', onResize);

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
      if (hoverTimer) clearTimeout(hoverTimer);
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
            {#each kindTabs as tab, idx (tab.id)}
              <button
                type="button"
                role="tab"
                class="kind-tab"
                aria-selected={activeKind === tab.id}
                aria-controls="index-results-list"
                tabindex={activeKind === tab.id ? 0 : -1}
                onclick={() => handleSelectKind(tab.id)}
                onkeydown={(e) => handleTabKeyDown(e, idx)}
              >
                <span>{tab.label}</span>
                <span class="tab-count">{kindCounts[tab.id]}</span>
              </button>
            {/each}
            <span
              class="tab-indicator"
              class:is-ready={indicatorReady}
              style={`transform: translate(${indicatorLeft}px, ${indicatorTop}px); width: ${indicatorWidth}px;`}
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
            <span class="active-filter-info">
              光路位置：<strong>{BEAM_ZONE_LABELS[activeZone]}</strong>
              {#if activeZoneSpec?.homeQuery}
                <a
                  class="mobile-home-link"
                  href={`${normBase}${activeZoneSpec.homeQuery}`}
                >
                  首页三维查看 →
                </a>
              {/if}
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

      <section
        class="index-list"
        id="index-results-list"
        role="tabpanel"
        aria-label="索引条目列表"
      >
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
              onmouseenter={() => scheduleHover(term.id)}
              onmouseleave={() => {
                if (hoverTimer) {
                  clearTimeout(hoverTimer);
                  hoverTimer = null;
                }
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
                    <span class="index-cue">
                      {#each parseMathText(cue) as tok}
                        {#if tok.kind === 'sub'}<sub>{tok.text}</sub>{:else if tok.kind === 'sup'}<sup>{tok.text}</sup>{:else}{tok.text}{/if}
                      {/each}
                    </span>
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
                aria-hidden={hydrated ? !isOpen : undefined}
              >
                <div class="index-panel-inner">
                  <p class="index-summary">{term.summary}</p>

                  {#if term.formula}
                    <p class="index-formula">
                      {#each parseMathText(term.formula) as tok}
                        {#if tok.kind === 'sub'}<sub>{tok.text}</sub>{:else if tok.kind === 'sup'}<sup>{tok.text}</sup>{:else}{tok.text}{/if}
                      {/each}
                    </p>
                  {/if}

                  <div class="index-links">
                    <a
                      class="glink is-primary"
                      href={primaryHref}
                      tabindex={hydrated && !isOpen ? -1 : undefined}
                      onclick={() => handleTermJump(primaryHref, term.zhName)}
                    >
                      <em>主讲</em>
                      <span>{term.primary.label}</span>
                    </a>

                    {#if term.homeTarget}
                      <a
                        class="glink is-instrument"
                        href={`${normBase}${term.homeTarget.query}`}
                        tabindex={hydrated && !isOpen ? -1 : undefined}
                        onclick={() => handleTermJump(`${normBase}${term.homeTarget!.query}`, term.zhName)}
                      >
                        <em>整机</em>
                        <span>{term.homeTarget.label}</span>
                      </a>
                    {/if}

                    {#each term.related as rel}
                      {@const relHref = hrefFor(rel.slug, rel.anchor)}
                      <a
                        class="glink"
                        class:is-proof={Boolean(rel.insideDetails)}
                        href={relHref}
                        tabindex={hydrated && !isOpen ? -1 : undefined}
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
                            tabindex={hydrated && !isOpen ? -1 : undefined}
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
