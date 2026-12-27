<script lang="ts">
  // 仅在第三篇挂载：承载全屏三维展开弹窗、30 处原文短语联动与第二节宽屏并读协调器，
  // 让其余 7 篇纯静态阅读页保持零 Three.js 脚本开销。
  import { onMount } from 'svelte';
  import ExpandDialog from '@/experiments/ch03/workbench/ExpandDialog.svelte';
  import { chapterBridge } from '@/stores/chapter-bridge';

  onMount(() => {
    chapterBridge.setDialogOpenProbe(
      () => !!document.querySelector('dialog#panel[open], dialog#search-dialog[open]')
    );

    const labBtn = document.getElementById('lablink');
    const onLab = () => chapterBridge.openFirstVisibleLab();
    labBtn?.addEventListener('click', onLab);

    // 30 处原文短语委托触发
    const article = document.querySelector('article');
    const onArticleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const phraseBtn = target.closest<HTMLButtonElement>('button[data-phrase-action]');
      if (phraseBtn) {
        chapterBridge.handlePhraseAction(
          phraseBtn.dataset.phraseAction || '',
          phraseBtn.dataset.phraseArg || ''
        );
      }
    };
    article?.addEventListener('click', onArticleClick);

    // 第二节单电子四步列表宽屏并读协调器
    const narrative = document.querySelector<HTMLElement>('[data-narrative="single-electron"]');
    const passage = narrative?.querySelector('ol');
    const items = passage ? ([...passage.children] as HTMLElement[]) : [];
    const lgQuery = window.matchMedia('(min-width:961px) and (min-height:666px)');
    let currentNarrativeStep = -1;

    const selectNarrativeStep = (idx: number, force: boolean) => {
      const st = chapterBridge.getStation('lens2');
      if (!st || !lgQuery.matches) return;
      if (document.querySelector('dialog[open]')) return;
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
      labBtn?.removeEventListener('click', onLab);
      article?.removeEventListener('click', onArticleClick);
      window.removeEventListener('scroll', updateStory);
      window.removeEventListener('resize', updateStory);
      storyObserver.disconnect();
    };
  });
</script>

<ExpandDialog />
