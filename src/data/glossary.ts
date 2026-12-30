// 全书类型化索引库（91 项，覆盖设备部件、物理概念、像差与伪影、成像方法与核心公式）。
// 所有 (slug, anchor) 与 insideDetails 均由 scripts/verify-fidelity.mjs 校验真实 DOM。
import type { ColumnRegionId } from '../instrument/reference-column.ts';
import {
  BEAM_ZONES,
  BEAM_ZONE_LABELS,
  BEAM_ZONE_ORDER,
  INDEX_KIND_LABELS,
  INDEX_KIND_ORDER,
  type BeamZoneId,
  type BeamZoneSpec,
  type IndexKind,
} from './glossary-anatomy.ts';
import { COMPONENT_GLOSSARY } from './glossary-components.ts';
import { NON_COMPONENT_GLOSSARY } from './glossary-entries.ts';

export {
  BEAM_ZONES,
  BEAM_ZONE_LABELS,
  BEAM_ZONE_ORDER,
  INDEX_KIND_LABELS,
  INDEX_KIND_ORDER,
};
export type { BeamZoneId, BeamZoneSpec, IndexKind };

export type TermTopic =
  | 'imaging'
  | 'source'
  | 'optics'
  | 'aberration'
  | 'interaction'
  | 'sampling'
  | 'vacuum'
  | 'math';

export const TERM_TOPIC_LABELS: Record<TermTopic, string> = {
  imaging: '成像原理',
  source: '电子源与电子枪',
  optics: '透镜、光阑与扫描',
  aberration: '像差与束流减速',
  interaction: '相互作用与探测',
  sampling: '分辨率与采样',
  vacuum: '真空与伪影',
  math: '核心数学推导',
};

export type TargetRole =
  | 'primary'
  | 'intuition'
  | 'principle'
  | 'derivation'
  | 'proof'
  | 'experiment'
  | 'impact'
  | 'instrument';

export const TARGET_ROLE_LABELS: Record<TargetRole, string> = {
  primary: '主讲',
  intuition: '直觉',
  principle: '原理',
  derivation: '推导',
  proof: '折叠证明',
  experiment: '实验',
  impact: '成像影响',
  instrument: '整机位置',
};

export interface TermTargetRef {
  chapterNumber: number;
  slug: string;
  anchor: string;
  label: string;
  role: TargetRole;
  insideDetails?: boolean;
}

export interface GlossaryTerm {
  id: string;
  zhName: string;
  enName: string;
  abbr: readonly string[];
  symbols: readonly string[];
  aliases: readonly string[];
  pinyin: string;
  kind: IndexKind;
  topic: TermTopic;
  beamZone: BeamZoneId;
  beamOrder?: number;
  formula?: string;
  summary: string;
  primary: TermTargetRef;
  related: readonly TermTargetRef[];
  relatedTermIds: readonly string[];
  columnRegionId?: ColumnRegionId;
  homeQuery?: string;
  homeLabel?: string;
}

export const CORE_GLOSSARY: readonly GlossaryTerm[] = [
  ...COMPONENT_GLOSSARY,
  ...NON_COMPONENT_GLOSSARY,
];

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  ₛ: 's',
  ₐ: 'a',
  ₑ: 'e',
  ₒ: 'o',
  ₓ: 'x',
  '²': '2',
  '³': '3',
};

// 归一化查询词：全角转半角、上下标转普通字符、统一小写并折叠空白与连接符
export function normalizeTermKey(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/[₀-₉ₛₐₑₒₓ²³]/g, (ch) => SUBSCRIPT_MAP[ch] || ch)
    .toLowerCase()
    .replace(/[_\s\-—·/]+/g, '')
    .trim();
}

export interface GlossaryMatch {
  term: GlossaryTerm;
  score: number;
  matchedBy: 'exact' | 'prefix' | 'alias' | 'summary';
}

export function searchGlossaryTerms(rawQuery: string, limit = 8): GlossaryMatch[] {
  const q = rawQuery.trim();
  if (!q) return [];
  const norm = normalizeTermKey(q);
  if (!norm) return [];

  const scored: GlossaryMatch[] = [];

  for (const term of CORE_GLOSSARY) {
    const zhNorm = normalizeTermKey(term.zhName);
    const enNorm = normalizeTermKey(term.enName);
    const pinyinNorm = normalizeTermKey(term.pinyin);
    const abbrNorms = term.abbr.map(normalizeTermKey);
    const symbolNorms = term.symbols.map(normalizeTermKey);
    const aliasNorms = term.aliases.map(normalizeTermKey);
    const formulaNorm = term.formula ? normalizeTermKey(term.formula) : '';

    let score = 0;
    let matchedBy: GlossaryMatch['matchedBy'] = 'summary';

    if (zhNorm === norm || enNorm === norm || abbrNorms.includes(norm) || symbolNorms.includes(norm)) {
      score = 100;
      matchedBy = 'exact';
    } else if (aliasNorms.includes(norm)) {
      score = 94;
      matchedBy = 'exact';
    } else if (
      zhNorm.startsWith(norm) ||
      enNorm.startsWith(norm) ||
      abbrNorms.some((a) => a.startsWith(norm)) ||
      symbolNorms.some((s) => s.startsWith(norm)) ||
      pinyinNorm.startsWith(norm)
    ) {
      score = 78;
      matchedBy = 'prefix';
    } else if (
      zhNorm.includes(norm) ||
      enNorm.includes(norm) ||
      abbrNorms.some((a) => a.includes(norm)) ||
      symbolNorms.some((s) => s.includes(norm)) ||
      aliasNorms.some((a) => a.includes(norm)) ||
      pinyinNorm.includes(norm) ||
      (formulaNorm && formulaNorm.includes(norm))
    ) {
      score = 60;
      matchedBy = 'alias';
    } else if (normalizeTermKey(term.summary).includes(norm)) {
      score = 32;
      matchedBy = 'summary';
    }

    if (score > 0) {
      scored.push({ term, score, matchedBy });
    }
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.term.zhName.length - b.term.zhName.length ||
      a.term.pinyin.localeCompare(b.term.pinyin)
  );
  return scored.slice(0, limit);
}

export type GlossarySortMode = 'beam' | 'chapter' | 'pinyin' | 'en';

export interface GlossaryFilterOptions {
  kind?: 'all' | IndexKind;
  zone?: 'all' | BeamZoneId;
  query?: string;
  sort?: GlossarySortMode;
}

export function compareByBeamOrder(a: GlossaryTerm, b: GlossaryTerm): number {
  const zoneDiff = BEAM_ZONE_ORDER[a.beamZone] - BEAM_ZONE_ORDER[b.beamZone];
  if (zoneDiff !== 0) return zoneDiff;
  const aIsComp = a.kind === 'component';
  const bIsComp = b.kind === 'component';
  if (aIsComp !== bIsComp) return aIsComp ? -1 : 1;
  if (a.beamOrder !== undefined && b.beamOrder !== undefined && a.beamOrder !== b.beamOrder) {
    return a.beamOrder - b.beamOrder;
  }
  return a.primary.chapterNumber - b.primary.chapterNumber || a.pinyin.localeCompare(b.pinyin);
}

export function filterGlossaryEntries(options: GlossaryFilterOptions = {}): GlossaryTerm[] {
  const { kind = 'all', zone = 'all', query = '', sort = 'beam' } = options;
  const trimmed = query.trim();

  let list: GlossaryTerm[] = trimmed
    ? searchGlossaryTerms(trimmed, CORE_GLOSSARY.length).map((m) => m.term)
    : [...CORE_GLOSSARY];

  if (kind !== 'all') {
    list = list.filter((t) => t.kind === kind);
  }
  if (zone !== 'all') {
    list = list.filter((t) => t.beamZone === zone);
  }

  if (!trimmed) {
    if (sort === 'beam') {
      list.sort(compareByBeamOrder);
    } else if (sort === 'pinyin') {
      list.sort((a, b) => a.pinyin.localeCompare(b.pinyin));
    } else if (sort === 'en') {
      list.sort((a, b) => a.enName.localeCompare(b.enName));
    } else {
      list.sort(
        (a, b) =>
          a.primary.chapterNumber - b.primary.chapterNumber || a.pinyin.localeCompare(b.pinyin)
      );
    }
  }

  return list;
}

export function getBeamZoneCounts(
  entries: readonly GlossaryTerm[] = CORE_GLOSSARY
): Record<BeamZoneId, number> {
  const counts: Record<BeamZoneId, number> = {
    gun: 0,
    condenser: 0,
    aperture: 0,
    scan: 0,
    objective: 0,
    detectors: 0,
    stage: 0,
    vacuum: 0,
    'full-chain': 0,
  };
  for (const entry of entries) {
    counts[entry.beamZone] = (counts[entry.beamZone] || 0) + 1;
  }
  return counts;
}

export function getTermById(id: string): GlossaryTerm | undefined {
  return CORE_GLOSSARY.find((t) => t.id === id);
}
