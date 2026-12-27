export function activate(node: HTMLElement, action: string) {
  node.dataset.pending = action;
  node.dispatchEvent(new Event('lab-action'));
}
export function listen(node: HTMLElement, run: (action: string) => void) {
  function handle() {
    const action = node.dataset.pending;
    if (action) {
      delete node.dataset.pending;
      run(action);
    }
  }
  node.addEventListener('lab-action', handle);
  handle();
  return () => node.removeEventListener('lab-action', handle);
}
export function jump(from: EventTarget | null, kind: string, action: string) {
  document.dispatchEvent(new CustomEvent('l5-jump', { detail: { from, kind, action } }));
}
export function restore<T extends object>(kind: string, initial: T): T {
  try {
    return { ...initial, ...JSON.parse(sessionStorage.getItem('atlas5-1-' + kind) || '{}') };
  } catch {
    return { ...initial };
  }
}
export function save(kind: string, state: object) {
  try {
    sessionStorage.setItem('atlas5-1-' + kind, JSON.stringify(state));
  } catch {}
}
export function nm(value: number | null) {
  return value === null
    ? '—'
    : value >= 1000
      ? (value / 1000).toFixed(2) + ' μm'
      : value.toFixed(value < 100 ? 1 : 0) + ' nm';
}
