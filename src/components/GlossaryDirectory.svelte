<script lang="ts">
  import { onMount } from 'svelte';
  import { CHAPTER_CATALOG, getChapterPath } from '@/data/catalog';
  import {
    CORE_GLOSSARY,
    type GlossaryTerm,
    TARGET_ROLE_LABELS,
    TERM_TOPIC_LABELS,
    type TermTopic,
    searchGlossaryTerms,
  } from '@/data/glossary';
  import { recordCrossChapterJump } from '@/stores/reading-return';

  interface Props {
    baseUrl: string;
  }

  let { baseUrl }: Props = $props();
  const normBase = $derived(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  type SortMode = 'chapter' | 'pinyin' | 'en';

  let activeTopic = $state<'all' | TermTopic>('all');
  let sortMode = $state<SortMode>('chapter');
  let filterText = $state('');

  const topicKeys = Object.keys(TERM_TOPIC_LABELS) as TermTopic[];

  let visibleTerms = $derived.by<readonly GlossaryTerm[]>(() => {
    const q = filterText.trim();
    let list: GlossaryTerm[] = q
      ? searchGlossaryTerms(q, CORE_GLOSSARY.length).map((m) => m.term)
      : [...CORE_GLOSSARY];

    if (activeTopic !== 'all') {
      list = list.filter((t) => t.topic === activeTopic);
    }

    if (!q) {
      if (sortMode === 'pinyin') {
        list.sort((a, b) => a.pinyin.localeCompare(b.pinyin));
      } else if (sortMode === 'en') {
        list.sort((a, b) => a.enName.localeCompare(b.enName));
      } else {
        list.sort(
          (a, b) =>
            a.primary.chapterNumber - b.primary.chapterNumber || a.pinyin.localeCompare(b.pinyin)
        );
      }
    }
    return list;
  });

  function hrefFor(slug: string, anchor: string): string {
    return `${getChapterPath(slug, normBase)}#${anchor}`;
  }

  function handleTermJump(targetUrl: string, termName: string) {
    recordCrossChapterJump({
      targetUrl,
      fromChapterLabel: '术语索引',
      fromSnippet: termName,
    });
  }

  onMount(() => {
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
    return () => nightBtn?.removeEventListener('click', onNight);
  });
</script>

<main class="glossary-page">
  <header class="glossary-intro">
    <h1>核心术语索引</h1>
    <p>
      收录扫描电子显微镜主线与数学专题的 {CORE_GLOSSARY.length} 组高频概念。每条明确指定一处主讲位置，并横向关联对应实验、第八篇推导与折叠证明。按 <kbd>⌘K</kbd> 可在任意页面即时检索术语与全书正文。
    </p>
  </header>

  <section class="glossary-toolbar" aria-label="术语筛选与排序">
    <input
      type="search"
      class="glossary-filter"
      placeholder="筛选术语、缩写、符号或拼音（如 WD、Wobble、Cₛ、qiu cha）"
      aria-label="筛选术语"
      bind:value={filterText}
    />

    <div class="glossary-controls">
      <div class="topic-tabs" role="tablist" aria-label="按主题筛选">
        <button
          type="button"
          role="tab"
          aria-selected={activeTopic === 'all'}
          aria-pressed={activeTopic === 'all'}
          onclick={() => (activeTopic = 'all')}
        >
          全部
        </button>
        {#each topicKeys as key}
          <button
            type="button"
            role="tab"
            aria-selected={activeTopic === key}
            aria-pressed={activeTopic === key}
            onclick={() => (activeTopic = key)}
          >
            {TERM_TOPIC_LABELS[key]}
          </button>
        {/each}
      </div>

      <div class="sort-tabs" aria-label="排序方式">
        <button type="button" aria-pressed={sortMode === 'chapter'} onclick={() => (sortMode = 'chapter')}>
          按章节
        </button>
        <button type="button" aria-pressed={sortMode === 'pinyin'} onclick={() => (sortMode = 'pinyin')}>
          按拼音
        </button>
        <button type="button" aria-pressed={sortMode === 'en'} onclick={() => (sortMode = 'en')}>
          按英文
        </button>
      </div>
    </div>
  </section>

  <section class="glossary-list" aria-label="术语条目">
    {#if visibleTerms.length === 0}
      <p class="glossary-empty">当前筛选条件下无匹配术语。</p>
    {:else}
      {#each visibleTerms as term (term.id)}
        {@const primaryHref = hrefFor(term.primary.slug, term.primary.anchor)}
        <article class="glossary-row" id={`term-${term.id}`}>
          <div class="glossary-row-head">
            <a
              class="glossary-name"
              href={primaryHref}
              onclick={() => handleTermJump(primaryHref, term.zhName)}
            >
              <strong>{term.zhName}</strong>
              <span class="glossary-en">{term.enName}</span>
            </a>

            <div class="glossary-badges">
              {#each term.abbr as ab}
                <span class="badge-code">{ab}</span>
              {/each}
              {#if term.symbols.length}
                <span class="badge-sym">{term.symbols.slice(0, 3).join(' · ')}</span>
              {/if}
              <span class="badge-topic">{TERM_TOPIC_LABELS[term.topic]}</span>
            </div>
          </div>

          <p class="glossary-summary">{term.summary}</p>

          <div class="glossary-links">
            <a
              class="glink is-primary"
              href={primaryHref}
              onclick={() => handleTermJump(primaryHref, term.zhName)}
            >
              <em>主讲</em>第{CHAPTER_CATALOG[term.primary.chapterNumber - 1]?.zhNum}篇 · {term.primary.label.replace(/^第[一二三四五六七八]篇\s*·\s*/, '')}
            </a>

            {#each term.related as rel}
              {@const relHref = hrefFor(rel.slug, rel.anchor)}
              <a
                class="glink"
                class:is-proof={Boolean(rel.insideDetails)}
                href={relHref}
                onclick={() => handleTermJump(relHref, term.zhName)}
              >
                <em>{TARGET_ROLE_LABELS[rel.role]}</em>{rel.label}
              </a>
            {/each}
          </div>
        </article>
      {/each}
    {/if}
  </section>
</main>
