<script lang="ts">
  import { onMount } from 'svelte';
  import type { ChapterTocEntry } from '@/data/catalog';
  import {
    type ReadingOrigin,
    consumePendingScrollRestore,
    dismissReturnOrigin,
    navigateBackToOrigin,
    peekReturnOrigin,
    recordCrossChapterJump,
    revealAndScrollToAnchor,
  } from '@/stores/reading-return';
  import GlobalSearchDialog from './GlobalSearchDialog.svelte';

  interface Props {
    baseUrl: string;
    slug: string;
    chapterNumber: number;
    chapterZhNum: string;
    shortTitle: string;
    tocEntries: readonly ChapterTocEntry[];
    quickAnchors: readonly { id: string; label: string }[];
  }

  let {
    baseUrl,
    slug,
    chapterNumber,
    chapterZhNum,
    shortTitle,
    tocEntries,
    quickAnchors,
  }: Props = $props();

  type SheetType = 'toc' | 'zoom' | null;

  let panelEl = $state<HTMLDialogElement | null>(null);
  let sheetType = $state<SheetType>(null);
  let zoomImgSrc = $state('');
  let zoomImgAlt = $state('');
  let zoomNative = $state(false);
  let returnOrigin = $state<ReadingOrigin | null>(null);
  let returnFocusEl: HTMLElement | null = null;

  const currentChapterLabel = $derived(`第${chapterZhNum}篇 · ${shortTitle}`);

  function openSheet(type: Exclude<SheetType, null>) {
    if (!panelEl) return;
    returnFocusEl = document.activeElement as HTMLElement | null;
    sheetType = type;
    zoomNative = false;
    if (!panelEl.open) panelEl.showModal();
    panelEl.scrollTop = 0;
  }

  function closeSheet() {
    if (panelEl?.open) panelEl.close();
  }

  function handleSheetClose() {
    sheetType = null;
    if (returnFocusEl?.isConnected) {
      returnFocusEl.focus({ preventScroll: true });
    }
    returnFocusEl = null;
    document.dispatchEvent(new CustomEvent('atlas-dialog-close'));
  }

  function jumpTo(id: string) {
    closeSheet();
    revealAndScrollToAnchor(id, { smooth: true, highlight: true });
  }

  function handleReturnBack() {
    navigateBackToOrigin();
  }

  function handleDismissReturn() {
    dismissReturnOrigin();
    returnOrigin = null;
  }

  onMount(() => {
    const tocBtn = document.getElementById('toc');
    const nightBtn = document.getElementById('night');

    const onToc = () => openSheet('toc');
    const onNight = () => {
      const isNight = document.body.classList.toggle('night');
      try {
        localStorage.setItem('sem-atlas-theme', isNight ? 'night' : 'light');
      } catch {
        // 忽略受限存储
      }
      document.dispatchEvent(new CustomEvent('atlas-themechange'));
    };

    tocBtn?.addEventListener('click', onToc);
    nightBtn?.addEventListener('click', onNight);

    // 跨章返回原句浮条与按原句偏移的布局稳定后校正恢复
    returnOrigin = peekReturnOrigin();
    const pendingRestore = consumePendingScrollRestore();
    const restoreTimers: number[] = [];
    let userInterruptedRestore = false;
    const cancelRestore = () => {
      userInterruptedRestore = true;
      for (const tid of restoreTimers) window.clearTimeout(tid);
      restoreTimers.length = 0;
    };

    if (pendingRestore) {
      const applyRestore = (flash: boolean) => {
        if (userInterruptedRestore) return;
        const anchorEl = pendingRestore.anchor ? document.getElementById(pendingRestore.anchor) : null;
        if (anchorEl) {
          let cur: HTMLElement | null = anchorEl;
          while (cur) {
            if (cur.tagName === 'DETAILS') (cur as HTMLDetailsElement).open = true;
            cur = cur.parentElement;
          }
          const desiredOffset = pendingRestore.anchorOffsetTop ?? 92;
          const targetTop = Math.max(
            0,
            Math.round(window.scrollY + anchorEl.getBoundingClientRect().top - desiredOffset)
          );
          window.scrollTo({ top: targetTop, behavior: 'instant' });
          if (flash) {
            anchorEl.classList.add('anchor-flash');
            window.setTimeout(() => anchorEl.classList.remove('anchor-flash'), 1800);
          }
        } else {
          window.scrollTo({ top: pendingRestore.scrollY, behavior: 'instant' });
        }
      };

      window.addEventListener('wheel', cancelRestore, { passive: true, once: true });
      window.addEventListener('touchstart', cancelRestore, { passive: true, once: true });
      window.addEventListener('pointerdown', cancelRestore, { passive: true, once: true });
      window.addEventListener('keydown', cancelRestore, { once: true });

      requestAnimationFrame(() => applyRestore(true));
      // 在 client:idle 三维站与懒加载原图完成首轮布局后静默校准，用户主动交互即让权
      for (const delay of [120, 320, 680]) {
        restoreTimers.push(window.setTimeout(() => applyRestore(false), delay));
      }
      if (document.readyState !== 'complete') {
        window.addEventListener('load', () => applyRestore(false), { once: true });
      }
    } else if (window.location.hash) {
      // 页面携带 #hash 进入时，若落点位于 <details> 折叠证明内则自动展开并定位
      const targetId = window.location.hash.slice(1);
      requestAnimationFrame(() => {
        revealAndScrollToAnchor(targetId, { smooth: false, highlight: true });
      });
    }

    const onHashChange = () => {
      if (!window.location.hash) return;
      revealAndScrollToAnchor(window.location.hash.slice(1), { smooth: true, highlight: true });
    };
    window.addEventListener('hashchange', onHashChange);

    // 作者原图两段缩放（适应视口 ↔ 1:1 原始像素）+ 跨章推导入口自动记录返回现场
    const article = document.querySelector('article');
    const onArticleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      const crossLink = target.closest<HTMLAnchorElement>('a[data-cross-chapter-link]');
      if (crossLink && crossLink.href) {
        recordCrossChapterJump({
          targetUrl: crossLink.href,
          fromChapterLabel: currentChapterLabel,
          fromAnchor: crossLink.dataset.originAnchor || undefined,
          fromSnippet: crossLink.dataset.originSnippet || undefined,
        });
        return;
      }

      const authorImg = target.closest<HTMLImageElement>('img[data-author-figure]');
      if (authorImg) {
        zoomImgSrc = authorImg.currentSrc || authorImg.src;
        zoomImgAlt = authorImg.alt || '';
        openSheet('zoom');
      }
    };

    const onArticleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement;
      if (target.matches('img[data-author-figure]')) {
        const img = target as HTMLImageElement;
        zoomImgSrc = img.currentSrc || img.src;
        zoomImgAlt = img.alt || '';
        openSheet('zoom');
      }
    };

    article?.addEventListener('click', onArticleClick);
    article?.addEventListener('keydown', onArticleKeyDown);

    // 左侧粘性目录当前段落高亮跟随
    const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('aside a[href^="#"]')];
    let prevHash = '';
    const followToc = () => {
      const threshold = Math.min(280, window.innerHeight * 0.36);
      const passed = tocLinks.filter((a) => {
        const target = document.getElementById(a.hash.slice(1));
        return (target?.getBoundingClientRect().top ?? Infinity) < threshold;
      });
      const active = passed[passed.length - 1] || tocLinks[0];
      if (!active || active.hash === prevHash) return;
      prevHash = active.hash;
      tocLinks.forEach((a) => {
        const next = a.nextElementSibling;
        const isGroupActive = a === active || (!!next?.matches('div') && next.contains(active));
        a.classList.toggle('active', isGroupActive);
      });
    };
    window.addEventListener('scroll', followToc, { passive: true });
    followToc();

    return () => {
      cancelRestore();
      tocBtn?.removeEventListener('click', onToc);
      nightBtn?.removeEventListener('click', onNight);
      window.removeEventListener('hashchange', onHashChange);
      article?.removeEventListener('click', onArticleClick);
      article?.removeEventListener('keydown', onArticleKeyDown);
      window.removeEventListener('scroll', followToc);
    };
  });
</script>

{#if returnOrigin}
  <div class="return-pill" data-atlas-added="return-bar" data-pagefind-ignore="all" role="region" aria-label="返回原句">
    <button type="button" class="return-pill-btn" onclick={handleReturnBack}>
      <span aria-hidden="true">←</span>
      <span>
        返回原句：{returnOrigin.fromChapterLabel}
        {#if returnOrigin.fromSnippet}
          <em>「{returnOrigin.fromSnippet}」</em>
        {/if}
      </span>
    </button>
    <button
      type="button"
      class="return-pill-close"
      aria-label="隐藏返回提示"
      title="隐藏返回提示"
      onclick={handleDismissReturn}
    >
      ×
    </button>
  </div>
{/if}

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
  id="panel"
  class={sheetType || ''}
  data-pagefind-ignore="all"
  bind:this={panelEl}
  onclose={handleSheetClose}
  onclick={(e) => {
    if (e.target === panelEl) closeSheet();
  }}
>
  <button type="button" class="close" aria-label="关闭" title="关闭" onclick={closeSheet}>
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 5l14 14M5 19 19 5" />
    </svg>
  </button>

  <div class="sheet">
    {#if sheetType === 'toc'}
      <h2>第{chapterZhNum}篇 · {shortTitle}</h2>
      <div>
        {#each tocEntries as entry}
          <a
            href={`#${entry.id}`}
            class:indent={entry.indent}
            onclick={(e) => {
              e.preventDefault();
              jumpTo(entry.id);
            }}
          >
            {entry.label}
          </a>
        {/each}
      </div>
    {:else if sheetType === 'zoom' && zoomImgSrc}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
      <img
        src={zoomImgSrc}
        alt={zoomImgAlt}
        class:native={zoomNative}
        onclick={() => (zoomNative = !zoomNative)}
      />
    {/if}
  </div>
</dialog>

<GlobalSearchDialog
  {baseUrl}
  currentSlug={slug}
  {currentChapterLabel}
  {quickAnchors}
/>
