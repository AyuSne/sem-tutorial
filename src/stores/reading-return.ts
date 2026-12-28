// 跨章往返与 <details> 折叠证明自动展开工具：
// 负责在从主线跳入第八篇推导/证明时记录来源原句与滚动位置，并在目标页自动展开祖先 <details> 后精准落点，
// 点击「返回原句」或浏览器后退时恢复来源原句与阅读位置。

export interface ReadingOrigin {
  fromUrl: string;
  fromPathname: string;
  fromChapterLabel: string;
  fromAnchor: string;
  fromAnchorOffsetTop: number | null;
  fromScrollY: number;
  fromSnippet: string;
  targetPathname: string;
  targetAnchor: string;
  searchQuery?: string;
  createdAt: number;
}

interface PendingScrollRestore {
  pathname: string;
  scrollY: number;
  anchor: string;
  anchorOffsetTop: number | null;
  createdAt: number;
}

const STACK_KEY = 'sem-atlas-return-stack-v1';
const RESTORE_KEY = 'sem-atlas-restore-scroll-v1';

function normalizePathname(pathname: string): string {
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

function readStack(): ReadingOrigin[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStack(items: ReadingOrigin[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (items.length) {
      window.sessionStorage.setItem(STACK_KEY, JSON.stringify(items.slice(-8)));
    } else {
      window.sessionStorage.removeItem(STACK_KEY);
    }
  } catch {
    // 忽略受限存储环境
  }
}

// 寻找当前视口中最贴近阅读起点的稳定锚点与短摘录
export function detectCurrentReadingContext(): { anchor: string; snippet: string } {
  if (typeof document === 'undefined') return { anchor: '', snippet: '' };
  const article = document.querySelector('article');
  if (!article) return { anchor: '', snippet: '' };

  const threshold = Math.min(260, window.innerHeight * 0.35);
  const candidates = [...article.querySelectorAll<HTMLElement>('[id]')].filter(
    (el) => el.id && !el.closest('dialog') && el.getBoundingClientRect().height > 0
  );
  const passed = candidates.filter((el) => el.getBoundingClientRect().top <= threshold);
  const picked = passed[passed.length - 1] || candidates[0];
  if (!picked) return { anchor: '', snippet: '' };

  const rawText = (picked.getAttribute('aria-label') || picked.textContent || '')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    anchor: picked.id,
    snippet: rawText.slice(0, 26),
  };
}

export function recordCrossChapterJump(params: {
  targetUrl: string;
  fromChapterLabel: string;
  fromAnchor?: string;
  fromSnippet?: string;
  searchQuery?: string;
}): void {
  if (typeof window === 'undefined') return;
  const parsedTarget = new URL(params.targetUrl, window.location.href);
  const targetPathname = normalizePathname(parsedTarget.pathname);
  const fromPathname = normalizePathname(window.location.pathname);
  if (targetPathname === fromPathname) return;

  const detected = detectCurrentReadingContext();
  const anchor = params.fromAnchor ?? detected.anchor;
  const snippet = (params.fromSnippet ?? detected.snippet).trim();
  const anchorEl = anchor ? document.getElementById(anchor) : null;
  const rawOffset = anchorEl ? Math.round(anchorEl.getBoundingClientRect().top) : null;
  const visibleExperiment = anchorEl?.matches('section[data-atlas-added]') && anchorEl.getBoundingClientRect().bottom > 40;
  const fromAnchorOffsetTop =
    rawOffset !== null && (rawOffset >= -160 || visibleExperiment) && rawOffset <= window.innerHeight - 40
      ? rawOffset
      : null;
  const fromUrl = `${fromPathname}${window.location.search}${anchor ? `#${anchor}` : ''}`;

  const stack = readStack().filter((item) => item.targetPathname !== targetPathname);
  stack.push({
    fromUrl,
    fromPathname,
    fromChapterLabel: params.fromChapterLabel,
    fromAnchor: anchor,
    fromAnchorOffsetTop,
    fromScrollY: Math.round(window.scrollY),
    fromSnippet: snippet,
    targetPathname,
    targetAnchor: parsedTarget.hash.replace(/^#/, ''),
    searchQuery: params.searchQuery,
    createdAt: Date.now(),
  });
  writeStack(stack);
}

export function peekReturnOrigin(): ReadingOrigin | null {
  if (typeof window === 'undefined') return null;
  const current = normalizePathname(window.location.pathname);
  const stack = readStack();
  for (let i = stack.length - 1; i >= 0; i--) {
    const item = stack[i];
    if (item.targetPathname === current && item.fromPathname !== current) {
      return item;
    }
  }
  return null;
}

export function dismissReturnOrigin(): void {
  if (typeof window === 'undefined') return;
  const current = normalizePathname(window.location.pathname);
  writeStack(readStack().filter((item) => item.targetPathname !== current));
}

export function navigateBackToOrigin(): boolean {
  if (typeof window === 'undefined') return false;
  const origin = peekReturnOrigin();
  if (!origin) return false;

  const current = normalizePathname(window.location.pathname);
  writeStack(readStack().filter((item) => item.targetPathname !== current));

  try {
    const restore: PendingScrollRestore = {
      pathname: origin.fromPathname,
      scrollY: origin.fromScrollY,
      anchor: origin.fromAnchor,
      anchorOffsetTop: origin.fromAnchorOffsetTop,
      createdAt: Date.now(),
    };
    window.sessionStorage.setItem(RESTORE_KEY, JSON.stringify(restore));
  } catch {
    // 忽略受限存储
  }

  window.location.href = origin.fromUrl;
  return true;
}

export function consumePendingScrollRestore(): PendingScrollRestore | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(RESTORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingScrollRestore;
    if (normalizePathname(window.location.pathname) !== parsed.pathname) return null;
    window.sessionStorage.removeItem(RESTORE_KEY);
    // 超过 5 分钟视为过期记录，不再强行改滚动位置
    if (Date.now() - parsed.createdAt > 5 * 60 * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

// 逐层展开目标锚点所在的所有祖先 <details>（及目标自身若为 <details>），等待回流后再精准滚动与短暂高亮
export function revealAndScrollToAnchor(
  rawId: string,
  options: { smooth?: boolean; highlight?: boolean } = {}
): { found: boolean; openedDetails: boolean } {
  if (typeof document === 'undefined') return { found: false, openedDetails: false };
  const id = decodeURIComponent(rawId.replace(/^#/, ''));
  if (!id) return { found: false, openedDetails: false };

  const target = document.getElementById(id);
  if (!target) return { found: false, openedDetails: false };

  let openedDetails = false;
  let cur: HTMLElement | null = target;
  while (cur) {
    if (cur.tagName === 'DETAILS') {
      const det = cur as HTMLDetailsElement;
      if (!det.open) {
        det.open = true;
        openedDetails = true;
      }
    }
    cur = cur.parentElement;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = options.smooth && !reduced ? 'smooth' : 'instant';

  const scrollAndFlash = () => {
    target.scrollIntoView({ behavior, block: 'start' });
    if (options.highlight !== false) {
      target.classList.remove('anchor-flash');
      // 触发重排以允许重复高亮同一目标
      void target.offsetWidth;
      target.classList.add('anchor-flash');
      window.setTimeout(() => target.classList.remove('anchor-flash'), 1800);
    }
  };

  if (openedDetails) {
    requestAnimationFrame(() => requestAnimationFrame(scrollAndFlash));
  } else {
    scrollAndFlash();
  }

  return { found: true, openedDetails };
}
