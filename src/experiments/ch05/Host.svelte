<script lang="ts">
  import { onMount, mount, unmount } from 'svelte';
  import { recordCrossChapterJump } from '../../stores/reading-return';
  import { activate } from './shared';
  onMount(() => {
    const load = {
      transport: () => import('./Transport.svelte'),
      chamber: () => import('./Chamber.svelte'),
      contrast: () => import('./Contrast.svelte'),
      counting: () => import('./Counting.svelte'),
    };
    const nodes = [...document.querySelectorAll<HTMLElement>('.lab5')];
    const instances: Record<string, object> = {};
    const mounted = new Set<string>();
    const controller = new AbortController();
    const opt = { signal: controller.signal };
    let origin: HTMLElement | undefined,
      offset = 0;
    const dialog = document.createElement('dialog');
    dialog.className = 'l5-dialog';
    dialog.setAttribute('data-atlas-added', '');
    dialog.setAttribute('data-pagefind-ignore', 'all');
    dialog.setAttribute('aria-label', '展开第五篇实验');
    document.body.append(dialog);
    let holder: HTMLElement | undefined;
    function close() {
      if (dialog.open) return;
      const lab = dialog.querySelector<HTMLElement>('.lab5');
      if (lab && holder) {
        holder.replaceWith(lab);
        lab.querySelector('.l5-expand')!.textContent = '展开';
        lab.querySelector<HTMLButtonElement>('.l5-expand')!.focus({ preventScroll: true });
      }
    }
    dialog.addEventListener('close', close, opt);
    dialog.addEventListener(
      'click',
      (e) => {
        const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-cross-chapter-link]');
        if (!link) return;
        dialog.close();
        close();
        recordCrossChapterJump({
          targetUrl: link.href,
          fromChapterLabel: '第五篇',
          fromAnchor: link.dataset.originAnchor,
        });
      },
      opt,
    );
    function back() {
      if (!origin) return;
      if (dialog.open) {
        dialog.close();
        close();
      }
      window.scrollBy({ top: origin.getBoundingClientRect().top - offset, behavior: 'instant' });
      origin.focus({ preventScroll: true });
      origin = undefined;
      for (const node of nodes) node.querySelector<HTMLButtonElement>('.l5-back')!.hidden = true;
    }
    async function ensure(node: HTMLElement) {
      const kind = node.dataset.kind as keyof typeof load;
      if (mounted.has(kind)) return;
      mounted.add(kind);
      try {
        const component = await load[kind]();
        if (!controller.signal.aborted)
          instances[kind] = mount(component.default, {
            target: node.querySelector('.l5-mount')!,
            props: { lab: node },
          });
      } catch {
        node.classList.remove('ready');
        mounted.delete(kind);
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const item of entries) if (item.isIntersecting) ensure(item.target as HTMLElement);
      },
      { rootMargin: '240px' },
    );
    for (const node of nodes) {
      io.observe(node);
      const expand = node.querySelector<HTMLButtonElement>('.l5-expand')!;
      expand.hidden = false;
      expand.addEventListener(
        'click',
        () => {
          if (dialog.open) {
            dialog.close();
            return;
          }
          holder = document.createElement('div');
          holder.style.height = node.offsetHeight + 'px';
          node.replaceWith(holder);
          dialog.append(node);
          expand.textContent = '收起';
          dialog.showModal();
        },
        opt,
      );
      node.querySelector('.l5-back')!.addEventListener('click', back, opt);
    }
    function go(node: HTMLElement, action: string, from: HTMLElement) {
      origin = from;
      offset = from.getBoundingClientRect().top;
      for (const lab of nodes) lab.querySelector<HTMLButtonElement>('.l5-back')!.hidden = lab !== node;
      activate(node, action);
      ensure(node);
      node.scrollIntoView({ block: 'center', behavior: 'instant' });
      node.focus({ preventScroll: true });
    }
    for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-lab-action]')) {
      btn.hidden = false;
      const link = btn.parentElement!;
      link.classList.add('l5-active');
      link.addEventListener(
        'click',
        () => {
          const [kind, action] = btn.dataset.labAction!.split(':');
          go(
            nodes.find((n) => n.dataset.kind === kind)!,
            action,
            btn,
          );
        },
        opt,
      );
    }
    document.addEventListener(
      'l5-jump',
      (event) => {
        const { kind, action, from } = (event as CustomEvent).detail;
        if (dialog.open) {
          dialog.close();
          close();
        }
        go(
          nodes.find((n) => n.dataset.kind === kind)!,
          action,
          from,
        );
      },
      opt,
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && !dialog.open && origin && !document.querySelector('dialog[open]'))
          back();
      },
      opt,
    );
    return () => {
      io.disconnect();
      controller.abort();
      for (const item of Object.values(instances)) unmount(item);
      dialog.remove();
    };
  });
</script>
