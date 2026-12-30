<script lang="ts">
  import { onMount } from 'svelte';
  import { CHAPTER_CATALOG, getChapterPath, withBase } from '@/data/catalog';
  import {
    CORE_GLOSSARY,
    INDEX_KIND_LABELS,
    type GlossaryMatch,
    TARGET_ROLE_LABELS,
    type TermTargetRef,
    searchGlossaryTerms,
  } from '@/data/glossary';
  import {
    recordCrossChapterJump,
    revealAndScrollToAnchor,
  } from '@/stores/reading-return';

  interface QuickAnchor {
    id: string;
    label: string;
  }

  interface QuickLink {
    href: string;
    label: string;
  }

  interface Props {
    baseUrl: string;
    currentSlug?: string;
    currentChapterLabel: string;
    quickAnchors?: readonly QuickAnchor[];
    quickLinks?: readonly QuickLink[];
  }

  let {
    baseUrl,
    currentSlug = '',
    currentChapterLabel,
    quickAnchors = [],
    quickLinks = [],
  }: Props = $props();

  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  const glossaryHref = $derived(withBase('glossary/', normBase));

  const FEATURED_TERM_IDS = [
    'wd',
    'wobble',
    'objective-aperture',
    'spherical-aberration',
    'et-detector',
    'segmented-bse-detector',
    'busch-formula',
    'charging-artifacts',
    'dcfi-snr',
  ] as const;

  const featuredTerms = FEATURED_TERM_IDS.map((id) => CORE_GLOSSARY.find((t) => t.id === id)).filter(
    (t): t is (typeof CORE_GLOSSARY)[number] => Boolean(t)
  );

  // 位于 <details> 折叠证明内的已知锚点（用于在检索结果中给出温和提示）
  const DETAILS_ANCHORS = new Set([
    'ch08-proof-oblique-incidence',
    'ch08-proof-busch-theorem',
    'ch08-proof-radial-eq',
    'ch08-proof-thin-lens-integral',
  ]);

  interface FulltextHit {
    key: string;
    chapterBadge: string;
    title: string;
    excerptHtml: string;
    href: string;
    slug: string;
    anchor: string;
    insideDetails: boolean;
  }

  interface PagefindSubResult {
    title?: string;
    url?: string;
    excerpt?: string;
    anchor?: { id?: string; text?: string };
  }

  interface PagefindResultData {
    url: string;
    excerpt?: string;
    meta?: { title?: string; chapter?: string };
    sub_results?: PagefindSubResult[];
  }

  interface PagefindApi {
    options?: (opts: Record<string, unknown>) => Promise<void>;
    init?: () => Promise<void>;
    search: (query: string) => Promise<{ results: { data: () => Promise<PagefindResultData> }[] }>;
  }

  let dialogEl = $state<HTMLDialogElement | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);
  let query = $state('');
  let termMatches = $state<GlossaryMatch[]>([]);
  let fulltextHits = $state<FulltextHit[]>([]);
  let searchingFulltext = $state(false);
  let pagefindUnavailable = $state(false);
  let fallbackDomHits = $state<{ id: string; label: string }[]>([]);

  let returnFocusEl: HTMLElement | null = null;
  let pfPromise: Promise<PagefindApi | null> | null = null;
  let searchSeq = 0;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  function resolveSiteHref(rawUrl: string): string {
    if (!rawUrl) return normBase;
    if (/^https?:\/\//.test(rawUrl)) return rawUrl;
    const [pathPart, hashPart] = rawUrl.split('#');
    let cleanPath = pathPart || '';
    if (normBase !== '/' && cleanPath.startsWith(normBase)) {
      cleanPath = cleanPath.slice(normBase.length);
    } else {
      cleanPath = cleanPath.replace(/^\/+/, '');
    }
    const baseJoined = withBase(cleanPath, normBase);
    return hashPart ? `${baseJoined}#${hashPart}` : baseJoined;
  }

  function extractSlugFromUrl(url: string): string {
    const m = url.match(/chapters\/([^/#?]+)/);
    return m ? m[1] : '';
  }

  function chapterBadgeForSlug(slug: string): string {
    const meta = CHAPTER_CATALOG.find((c) => c.slug === slug);
    return meta ? `第${meta.zhNum}篇` : '全站';
  }

  function formatTargetHref(ref: TermTargetRef): string {
    return `${getChapterPath(ref.slug, normBase)}#${ref.anchor}`;
  }

  async function loadPagefind(): Promise<PagefindApi | null> {
    if (pfPromise) return pfPromise;
    pfPromise = (async () => {
      try {
        const modUrl = `${normBase}pagefind/pagefind.js`;
        const pf = (await import(/* @vite-ignore */ modUrl)) as PagefindApi;
        if (typeof pf.options === 'function') {
          await pf.options({ basePath: `${normBase}pagefind/`, baseUrl: normBase });
        }
        if (typeof pf.init === 'function') {
          await pf.init();
        }
        return pf;
      } catch {
        pagefindUnavailable = true;
        return null;
      }
    })();
    return pfPromise;
  }

  function runFallbackDomSearch(q: string) {
    const key = q.trim().toLowerCase();
    if (!key) {
      fallbackDomHits = [];
      return;
    }
    const matches: { id: string; label: string }[] = [];
    const nodes = [...document.querySelectorAll<HTMLElement>('article :is(h1,h2,h3,h4,h5,p,li)')].filter(
      (el) => !el.closest('[data-atlas-added], .station, .figure') && !el.querySelector('ol,ul')
    );
    nodes.forEach((node, idx) => {
      const text = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
      const pos = text.toLowerCase().indexOf(key);
      if (pos < 0) return;
      if (!node.id) node.id = `line-${idx}`;
      const snippet = (pos > 18 ? '…' : '') + text.slice(Math.max(0, pos - 18), pos + 46);
      matches.push({ id: node.id, label: snippet });
    });
    fallbackDomHits = matches.slice(0, 16);
  }

  async function executeFulltextSearch(q: string, seq: number) {
    const pf = await loadPagefind();
    if (seq !== searchSeq) return;
    if (!pf) {
      searchingFulltext = false;
      runFallbackDomSearch(q);
      return;
    }
    try {
      const res = await pf.search(q);
      if (seq !== searchSeq) return;
      const topPages = await Promise.all(res.results.slice(0, 8).map((r) => r.data()));
      if (seq !== searchSeq) return;

      const items: FulltextHit[] = [];
      const seenKeys = new Set<string>();

      for (const page of topPages) {
        const slug = extractSlugFromUrl(page.url);
        if (!slug) continue;
        const badge = chapterBadgeForSlug(slug);
        const subs = page.sub_results?.length
          ? page.sub_results.slice(0, 4)
          : [{ title: page.meta?.title || badge, url: page.url, excerpt: page.excerpt || '' }];

        for (const sub of subs) {
          const href = resolveSiteHref(sub.url || page.url);
          const anchor = sub.anchor?.id || (href.includes('#') ? href.split('#')[1] : '');
          const key = `${slug}#${anchor || sub.title || ''}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);

          items.push({
            key,
            chapterBadge: badge,
            title: (sub.title || page.meta?.title || badge).trim(),
            excerptHtml: sub.excerpt || page.excerpt || '',
            href,
            slug,
            anchor,
            insideDetails: DETAILS_ANCHORS.has(anchor),
          });
        }
      }

      fulltextHits = items.slice(0, 16);
    } catch {
      fulltextHits = [];
      runFallbackDomSearch(q);
    } finally {
      if (seq === searchSeq) searchingFulltext = false;
    }
  }

  function handleQueryInput(next: string) {
    query = next;
    const trimmed = next.trim();
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    searchSeq++;
    const seq = searchSeq;

    if (!trimmed) {
      termMatches = [];
      fulltextHits = [];
      fallbackDomHits = [];
      searchingFulltext = false;
      return;
    }

    // 第一层：同步术语精确消歧
    termMatches = searchGlossaryTerms(trimmed, 6);

    // 第二层：防抖全站中文全文检索
    searchingFulltext = true;
    debounceTimer = setTimeout(() => {
      void executeFulltextSearch(trimmed, seq);
    }, 90);
  }

  function openSearch(prefill?: string) {
    if (!dialogEl) return;
    if (document.querySelector('dialog#big[open]')) return;
    returnFocusEl = document.activeElement as HTMLElement | null;
    if (prefill !== undefined) {
      handleQueryInput(prefill);
    }
    if (!dialogEl.open) dialogEl.showModal();
    dialogEl.scrollTop = 0;
    requestAnimationFrame(() => {
      inputEl?.focus();
      if (prefill) inputEl?.select();
    });
    // 静默预热 Pagefind 分片元数据
    void loadPagefind();
  }

  function closeSearch() {
    if (dialogEl?.open) dialogEl.close();
  }

  function handleClose() {
    if (returnFocusEl?.isConnected) {
      returnFocusEl.focus({ preventScroll: true });
    }
    returnFocusEl = null;
    document.dispatchEvent(new CustomEvent('atlas-dialog-close'));
  }

  function navigateToTarget(href: string, targetSlug: string, anchor: string, e?: MouseEvent) {
    const sameChapter = Boolean(currentSlug && targetSlug && currentSlug === targetSlug);
    if (sameChapter && anchor) {
      e?.preventDefault();
      closeSearch();
      revealAndScrollToAnchor(anchor, { smooth: true, highlight: true });
      try {
        window.history.replaceState(null, '', `#${anchor}`);
      } catch {
        // 忽略受限 history
      }
      return;
    }

    if (currentSlug && targetSlug && currentSlug !== targetSlug) {
      recordCrossChapterJump({
        targetUrl: href,
        fromChapterLabel: currentChapterLabel,
        searchQuery: query.trim() || undefined,
      });
    }
    closeSearch();
    if (e) {
      // 允许原生 <a> 导航继续，除非是程序触发
      return;
    }
    window.location.href = href;
  }

  function jumpInPage(id: string) {
    closeSearch();
    revealAndScrollToAnchor(id, { smooth: true, highlight: true });
  }

  onMount(() => {
    const findBtn = document.getElementById('find');
    const onFindClick = () => openSearch();
    const onCustomOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ query?: string }>).detail;
      openSearch(detail?.query);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (document.querySelector('dialog#big[open]')) return;
        e.preventDefault();
        if (dialogEl?.open) closeSearch();
        else openSearch();
      }
    };

    findBtn?.addEventListener('click', onFindClick);
    document.addEventListener('atlas-open-search', onCustomOpen);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      findBtn?.removeEventListener('click', onFindClick);
      document.removeEventListener('atlas-open-search', onCustomOpen);
      document.removeEventListener('keydown', onKeyDown);
    };
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
  id="search-dialog"
  class="search-dialog"
  aria-label="全站术语与全文检索"
  data-pagefind-ignore="all"
  bind:this={dialogEl}
  onclose={handleClose}
  onclick={(e) => {
    if (e.target === dialogEl) closeSearch();
  }}
>
  <button type="button" class="close" aria-label="关闭检索" title="关闭" onclick={closeSearch}>
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 5l14 14M5 19 19 5" />
    </svg>
  </button>

  <div class="sheet search-sheet">
    <div class="search-head">
      <h2>全站检索</h2>
      <a class="search-glossary-link" href={glossaryHref} onclick={closeSearch}>打开全书索引 →</a>
    </div>

    <input
      type="search"
      placeholder="搜部件、概念、伪影、符号或正文（如 喷射光阑、WD、Wobble、Cₛ、ET）"
      aria-label="全站术语与中文全文检索"
      value={query}
      bind:this={inputEl}
      oninput={(e) => handleQueryInput(e.currentTarget.value)}
    />

    {#if !query.trim()}
      <div class="search-section">
        <h3>核心术语直查</h3>
        <div class="search-chips">
          {#each featuredTerms as term}
            <button
              type="button"
              class="search-chip"
              onclick={() => handleQueryInput(term.abbr[0] || term.zhName)}
            >
              {term.zhName}
              {#if term.abbr[0]}
                <span>{term.abbr[0]}</span>
              {/if}
            </button>
          {/each}
        </div>
      </div>

      {#if quickAnchors.length}
        <div class="search-section">
          <h3>本篇快捷跳转</h3>
          <div class="search-list">
            {#each quickAnchors as item}
              <a
                href={`#${item.id}`}
                onclick={(e) => {
                  e.preventDefault();
                  jumpInPage(item.id);
                }}
              >
                {item.label}
              </a>
            {/each}
          </div>
        </div>
      {:else if quickLinks.length}
        <div class="search-section">
          <h3>全书直达</h3>
          <div class="search-list">
            {#each quickLinks as item}
              <a href={item.href} onclick={closeSearch}>{item.label}</a>
            {/each}
          </div>
        </div>
      {/if}
    {:else}
      {#if termMatches.length}
        <div class="search-section" data-search-group="glossary">
          <h3>索引直达（部件、概念与公式）</h3>
          <div class="term-hit-list">
            {#each termMatches as { term }}
              <div class="term-hit">
                <div class="term-hit-top">
                  <a
                    class="term-hit-primary"
                    href={formatTargetHref(term.primary)}
                    onclick={(e) =>
                      navigateToTarget(formatTargetHref(term.primary), term.primary.slug, term.primary.anchor, e)
                    }
                  >
                    <strong>{term.zhName}</strong>
                    <span class="term-en">{term.enName}</span>
                    {#if term.abbr.length}
                      <span class="term-code">{term.abbr.join(' / ')}</span>
                    {/if}
                  </a>
                  <span class="term-role primary">
                    <span>{INDEX_KIND_LABELS[term.kind]}</span>
                    <span>第{CHAPTER_CATALOG[term.primary.chapterNumber - 1]?.zhNum}篇</span>
                  </span>
                </div>
                <p class="term-hit-summary">{term.summary}</p>
                <div class="term-hit-links">
                  <a
                    href={formatTargetHref(term.primary)}
                    class="term-jump is-primary"
                    onclick={(e) =>
                      navigateToTarget(formatTargetHref(term.primary), term.primary.slug, term.primary.anchor, e)
                    }
                  >
                    {term.primary.label}
                  </a>
                  {#if term.homeTarget}
                    <a
                      href={`${normBase}${term.homeTarget.query}`}
                      class="term-jump"
                      onclick={closeSearch}
                    >
                      <em>整机</em>{term.homeTarget.label}
                    </a>
                  {/if}
                  {#each term.related as rel}
                    <a
                      href={formatTargetHref(rel)}
                      class="term-jump"
                      class:is-proof={Boolean(rel.insideDetails)}
                      onclick={(e) =>
                        navigateToTarget(formatTargetHref(rel), rel.slug, rel.anchor, e)
                      }
                    >
                      <em>{TARGET_ROLE_LABELS[rel.role]}</em>{rel.label}
                    </a>
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/if}

      <div class="search-section" data-search-group="fulltext">
        <h3>
          全书中文全文
          {#if searchingFulltext}
            <span class="search-status">检索中…</span>
          {/if}
        </h3>

        {#if fulltextHits.length}
          <div class="fulltext-list">
            {#each fulltextHits as hit (hit.key)}
              <a
                class="fulltext-hit"
                href={hit.href}
                onclick={(e) => navigateToTarget(hit.href, hit.slug, hit.anchor, e)}
              >
                <div class="fulltext-hit-meta">
                  <span class="hit-badge">{hit.chapterBadge}</span>
                  <strong>{hit.title}</strong>
                  {#if hit.insideDetails}
                    <span class="hit-fold">折叠证明</span>
                  {/if}
                </div>
                {#if hit.excerptHtml}
                  <p class="fulltext-excerpt">{@html hit.excerptHtml}</p>
                {/if}
              </a>
            {/each}
          </div>
        {:else if !searchingFulltext && pagefindUnavailable && fallbackDomHits.length}
          <div class="search-list">
            {#each fallbackDomHits as item}
              <a
                href={`#${item.id}`}
                onclick={(e) => {
                  e.preventDefault();
                  jumpInPage(item.id);
                }}
              >
                {item.label}
              </a>
            {/each}
          </div>
        {:else if !searchingFulltext && !termMatches.length}
          <p class="empty-note">未找到与「{query.trim()}」匹配的术语或正文。</p>
        {:else if !searchingFulltext && !fulltextHits.length}
          <p class="empty-note">暂无更多全文片段，可直接使用上方术语入口跳转。</p>
        {/if}
      </div>
    {/if}
  </div>
</dialog>
