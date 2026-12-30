// 全书索引库严格 Zod Schema 校验，供 Vitest 与 scripts/verify-fidelity.mjs 共用。
import { z } from 'zod';
import { CHAPTER_CATALOG } from './catalog.ts';
import { CORE_GLOSSARY } from './glossary.ts';

const validSlugs = new Set(CHAPTER_CATALOG.map((c) => c.slug));

export const TermTargetRefSchema = z.object({
  chapterNumber: z.number().int().min(1).max(8),
  slug: z.string().refine((s) => validSlugs.has(s), { message: '未知章节 slug' }),
  anchor: z.string().min(1),
  label: z.string().min(1),
  role: z.enum([
    'primary',
    'intuition',
    'principle',
    'derivation',
    'proof',
    'experiment',
    'impact',
    'instrument',
  ]),
  insideDetails: z.boolean().optional(),
});

export const GlossaryTermSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  zhName: z.string().min(1),
  enName: z.string().min(1),
  abbr: z.array(z.string()),
  symbols: z.array(z.string()),
  aliases: z.array(z.string()),
  pinyin: z.string().min(1),
  kind: z.enum(['component', 'concept', 'artifact', 'method', 'formula']),
  topic: z.enum([
    'imaging',
    'source',
    'optics',
    'aberration',
    'interaction',
    'sampling',
    'vacuum',
    'math',
  ]),
  beamZone: z.enum([
    'gun',
    'condenser',
    'aperture',
    'scan',
    'objective',
    'detectors',
    'stage',
    'vacuum',
    'full-chain',
  ]),
  beamOrder: z.number().int().positive().optional(),
  formula: z.string().min(1).optional(),
  summary: z.string().min(10),
  primary: TermTargetRefSchema.refine((t) => t.role === 'primary', {
    message: 'primary 目标必须标记 role = primary',
  }),
  related: z.array(TermTargetRefSchema),
  relatedTermIds: z.array(z.string()),
  columnRegionId: z
    .enum([
      'beam-chain',
      'gun',
      'condenser-column',
      'objective',
      'detectors',
      'stage',
      'vacuum',
      'objective-math',
    ])
    .optional(),
  homeQuery: z.string().startsWith('?').optional(),
  homeLabel: z.string().min(1).optional(),
});

export function validateGlossaryIntegrity(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const parsed = z.array(GlossaryTermSchema).safeParse(CORE_GLOSSARY);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`Schema 校验失败 [${issue.path.join('.')}]: ${issue.message}`);
    }
    return { ok: false, errors };
  }

  const ids = new Set<string>();
  const componentOrders = new Set<number>();

  for (const term of parsed.data) {
    if (ids.has(term.id)) errors.push(`重复索引 ID：${term.id}`);
    ids.add(term.id);

    if (term.kind === 'component') {
      if (term.beamOrder === undefined) {
        errors.push(`设备部件 ${term.id} 缺少 beamOrder`);
      } else if (componentOrders.has(term.beamOrder)) {
        errors.push(`设备部件 ${term.id} 的 beamOrder (${term.beamOrder}) 重复`);
      } else {
        componentOrders.add(term.beamOrder);
      }
      if (term.beamZone === 'full-chain') {
        errors.push(`设备部件 ${term.id} 不能使用 full-chain 光路区段`);
      }
    }

    if (Boolean(term.homeQuery) !== Boolean(term.homeLabel)) {
      errors.push(`条目 ${term.id} 的 homeQuery 与 homeLabel 必须成对出现`);
    }

    const primaryMeta = CHAPTER_CATALOG.find((c) => c.slug === term.primary.slug);
    if (primaryMeta && primaryMeta.number !== term.primary.chapterNumber) {
      errors.push(`条目 ${term.id} primary 章节号与 slug 不一致`);
    }
    for (const rel of term.related) {
      const m = CHAPTER_CATALOG.find((c) => c.slug === rel.slug);
      if (m && m.number !== rel.chapterNumber) {
        errors.push(`条目 ${term.id} related(${rel.anchor}) 章节号与 slug 不一致`);
      }
    }
  }

  for (const term of parsed.data) {
    for (const refId of term.relatedTermIds) {
      if (!ids.has(refId)) {
        errors.push(`条目 ${term.id} 引用了不存在的 relatedTermId：${refId}`);
      }
      if (refId === term.id) {
        errors.push(`条目 ${term.id} 不能自引用 relatedTermIds`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
