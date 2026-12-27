<script lang="ts">
  import { onMount } from 'svelte';
  import { CH03_HEADINGS, CH03_QUICK_JUMPS } from '@/data/catalog';
  import ExpandDialog from '@/experiments/ch03/workbench/ExpandDialog.svelte';
  import { chapterBridge } from '@/stores/chapter-bridge';

  type SheetType = 'toc' | 'find' | 'zoom' | null;

  let panelEl = $state<HTMLDialogElement | null>(null);
  let searchInputEl = $state<HTMLInputElement | null>(null);
  let sheetType = $state<SheetType>(null);
  let query = $state('');
  let zoomImgSrc = $state('');
  let zoomImgAlt = $state('');
  let zoomNative = $state(false);
  let returnFocusEl: HTMLElement | null = null;

  interface FindEntry {
    id: string;
    label: string;
  }

  let searchResults = $state<FindEntry[]>([]);

  const TOC_EXTRAS: Record<string, { id: string; label: string }[]> = {
    'lens-structure': [{ id: 'lens0', label: '三维剖切与拆解' }],
    'flux-and-reluctance': [{ id: 'lens1', label: '轴上磁场探针' }],
    'magnetic-focusing': [
      { id: 'lens2', label: '单电子受力' },
      { id: 'lens3', label: '聚焦与球差' },
    ],
    'paraxial-focus-lock': [{ id: 'busch', label: '布施公式验算' }],
    'condenser-lens': [{ id: 'condense', label: '三维两级聚光镜' }],
    'objective-aperture': [
      { id: 'aperture3d', label: '三维物镜光阑与对中' },
      { id: 'wobble', label: 'Wobble 对中' },
      { id: 'sap', label: '三维三级与四级选孔' },
    ],
    'working-distance': [{ id: 'distance', label: '工作距离与景深' }],
    'xy-scan-coils': [{ id: 'raster', label: '光栅扫描' }],
    'dual-deflection': [{ id: 'pivot', label: '单偏转与双偏转' }],
  };

  const tocEntries = CH03_HEADINGS.filter((h) => h.level <= 3).flatMap((h) => {
    const items: { id: string; label: string; indent: boolean }[] = [
      { id: h.id, label: h.shortLabel, indent: h.level === 3 },
    ];
    for (const extra of TOC_EXTRAS[h.id] || []) {
      items.push({ id: extra.id, label: extra.label, indent: true });
    }
    return items;
  });

  function updateSearch(qStr: string) {
    query = qStr;
    const key = qStr.trim().toLowerCase();
    if (!key) {
      searchResults = CH03_QUICK_JUMPS.map((j) => ({ id: j.id, label: j.label }));
      return;
    }
    const matches: FindEntry[] = [];
    const nodes = [...document.querySelectorAll<HTMLElement>('article :is(h1,h2,h3,h4,p,li)')].filter(
      (el) => !el.closest('section') && !el.querySelector('ol,ul')
    );
    nodes.forEach((node, idx) => {
      const text = node.innerText || node.textContent || '';
      const pos = text.toLowerCase().indexOf(key);
      if (pos < 0) return;
      if (!node.id) node.id = `line-${idx}`;
      const snippet = (pos > 18 ? '…' : '') + text.slice(Math.max(0, pos - 18), pos + 45);
      matches.push({ id: node.id, label: snippet });
    });
    searchResults = matches;
  }

  function openSheet(type: Exclude<SheetType, null>) {
    if (!panelEl) return;
    returnFocusEl = document.activeElement as HTMLElement | null;
    sheetType = type;
    zoomNative = false;
    if (type === 'find') {
      updateSearch('');
    }
    if (!panelEl.open) panelEl.showModal();
    panelEl.scrollTop = 0;
    if (type === 'find') {
      requestAnimationFrame(() => searchInputEl?.focus());
    }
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
    const el = document.getElementById(id);
    if (!el) return;
    el.closest('details')?.setAttribute('open', '');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  }

  onMount(() => {
    chapterBridge.setDialogOpenProbe(() => !!panelEl?.open);

    const tocBtn = document.getElementById('toc');
    const labBtn = document.getElementById('lablink');
    const findBtn = document.getElementById('find');
    const nightBtn = document.getElementById('night');

    const onToc = () => openSheet('toc');
    const onLab = () => chapterBridge.openFirstVisibleLab();
    const onFind = () => openSheet('find');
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
    labBtn?.addEventListener('click', onLab);
    findBtn?.addEventListener('click', onFind);
    nightBtn?.addEventListener('click', onNight);

    const onKeyDown = (e: KeyboardEvent) => {
      const bigOpen = !!document.querySelector('dialog#big[open]');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !bigOpen) {
        e.preventDefault();
        if (panelEl?.open) closeSheet();
        else openSheet('find');
      }
    };
    document.addEventListener('keydown', onKeyDown);

    // 原图两段放大 + 30 处原文短语委托触发
    const article = document.querySelector('article');
    const onArticleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const phraseBtn = target.closest<HTMLButtonElement>('button[data-phrase-action]');
      if (phraseBtn) {
        chapterBridge.handlePhraseAction(
          phraseBtn.dataset.phraseAction || '',
          phraseBtn.dataset.phraseArg || ''
        );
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

    // 第二节单电子四步列表宽屏并读协调器
    const narrative = document.querySelector<HTMLElement>('[data-narrative="single-electron"]');
    const passage = narrative?.querySelector('ol');
    const items = passage ? ([...passage.children] as HTMLElement[]) : [];
    const lgQuery = window.matchMedia('(min-width:961px) and (min-height:666px)');
    let currentNarrativeStep = -1;

    const selectNarrativeStep = (idx: number, force: boolean) => {
      const st = chapterBridge.getStation('lens2');
      if (!st || !lgQuery.matches) return;
      if (panelEl?.open || document.querySelector('dialog#big[open]')) return;
      if (!force && (st.getCurrentMode() !== 2 || st.isPlaying() || currentNarrativeStep === idx)) return;
      if (!force && st.isUserPinned() && currentNarrativeStep === idx) return;
      if (st.getCurrentMode() !== 2) st.chooseMode(2);
      currentNarrativeStep = idx;
      st.setUserPinned(false);
      items.forEach((li, j) => li.classList.toggle('inview', j === idx));
      chapterBridge.applySingleElectronStep(st, idx);
    };

    const updateStory = () => {
      const st = chapterBridge.getStation('lens2');
      if (!lgQuery.matches || !passage || !passage.isConnected || !st?.isVisible()) return;
      const center = window.innerHeight * 0.46;
      let idx = -1;
      for (let i = items.length - 1; i >= 0; i--) {
        if (items[i].getBoundingClientRect().top <= center) {
          idx = i;
          break;
        }
      }
      if (idx >= 0 && passage.getBoundingClientRect().bottom > center) {
        selectNarrativeStep(idx, false);
      }
    };

    window.addEventListener('scroll', updateStory, { passive: true });
    window.addEventListener('resize', updateStory);
    const storyObserver = new IntersectionObserver(() => requestAnimationFrame(updateStory));
    if (passage) storyObserver.observe(passage);

    return () => {
      chapterBridge.setDialogOpenProbe(() => false);
      tocBtn?.removeEventListener('click', onToc);
      labBtn?.removeEventListener('click', onLab);
      findBtn?.removeEventListener('click', onFind);
      nightBtn?.removeEventListener('click', onNight);
      document.removeEventListener('keydown', onKeyDown);
      article?.removeEventListener('click', onArticleClick);
      article?.removeEventListener('keydown', onArticleKeyDown);
      window.removeEventListener('scroll', followToc);
      window.removeEventListener('scroll', updateStory);
      window.removeEventListener('resize', updateStory);
      storyObserver.disconnect();
    };
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
  id="panel"
  class={sheetType || ''}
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
      <h2>第三篇</h2>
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
    {:else if sheetType === 'find'}
      <h2>查找本篇</h2>
      <input
        type="search"
        placeholder="搜索原文、公式或术语"
        aria-label="搜索原文、公式或术语"
        value={query}
        bind:this={searchInputEl}
        oninput={(e) => updateSearch(e.currentTarget.value)}
      />
      <div>
        {#if searchResults.length}
          {#each searchResults as item}
            <a
              href={`#${item.id}`}
              onclick={(e) => {
                e.preventDefault();
                jumpTo(item.id);
              }}
            >
              {item.label}
            </a>
          {/each}
        {:else}
          <p class="empty-note">未找到匹配内容</p>
        {/if}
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

<ExpandDialog />
