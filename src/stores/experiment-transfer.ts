import { getChapterPath, CHAPTER_CATALOG } from '../data/catalog';
export function chapter(n: number, station: string) {
  return (
    getChapterPath(CHAPTER_CATALOG[n - 1].slug, import.meta.env.BASE_URL) +
    '#ch0' +
    n +
    '-' +
    station +
    '-lab'
  );
}
const key = 'atlas:experiment:1';
export function transfer(to: string, state: object) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ to, state, at: Date.now() }));
  } catch {}
}
export function take<T extends object>(station: string): Partial<T> | null {
  try {
    const entry = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (
      !entry ||
      entry.to !== station ||
      Date.now() - entry.at > 120000 ||
      location.hash !== '#ch0' + (station === 'transport' ? 5 : 6) + '-' + station + '-lab'
    )
      return null;
    sessionStorage.removeItem(key);
    return entry.state;
  } catch {
    return null;
  }
}
