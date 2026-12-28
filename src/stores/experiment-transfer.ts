import { getChapterPath, CHAPTER_CATALOG } from '../data/catalog';

const STATION_CHAPTER: Record<string, number> = {
  compare: 2,
  condense: 3,
  aperture3d: 3,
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
  motion: 7,
};

function anchor(number: number, station: string) {
  return number === 3 ? '#' + station : '#ch0' + number + '-' + station + '-lab';
}
export function chapter(n: number, station: string) {
  return getChapterPath(CHAPTER_CATALOG[n - 1].slug, import.meta.env.BASE_URL) + anchor(n, station);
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
      location.hash !== anchor(ch, station)
    )
      return null;
    sessionStorage.removeItem(key);
    return entry.state;
  } catch {
    return null;
  }
}
