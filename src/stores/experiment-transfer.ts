import { getChapterPath, CHAPTER_CATALOG } from '../data/catalog';

const STATION_CHAPTER: Record<string, number> = {
  spot: 4,
  offaxis: 4,
  tradeoff: 4,
  deceleration: 4,
  transport: 5,
  chamber: 5,
  contrast: 5,
  counting: 5,
  resolution: 6,
  sampling: 6,
  scan: 6,
  budget: 6,
  metrology: 6,
};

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
    const ch = STATION_CHAPTER[station];
    if (
      !ch ||
      !entry ||
      entry.to !== station ||
      Date.now() - entry.at > 120000 ||
      location.hash !== '#ch0' + ch + '-' + station + '-lab'
    )
      return null;
    sessionStorage.removeItem(key);
    return entry.state;
  } catch {
    return null;
  }
}
