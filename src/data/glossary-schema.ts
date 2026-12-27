// 术语库严格 Zod Schema 校验，供 Vitest 与 scripts/verify-fidelity.mjs 共用。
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
  for (const term of parsed.data) {
    if (ids.has(term.id)) errors.push(`重复术语 ID：${term.id}`);
    ids.add(term.id);

    const primaryMeta = CHAPTER_CATALOG.find((c) => c.slug === term.primary.slug);
    if (primaryMeta && primaryMeta.number !== term.primary.chapterNumber) {
      errors.push(`术语 ${term.id} primary 章节号与 slug 不一致`);
    }
    for (const rel of term.related) {
      const m = CHAPTER_CATALOG.find((c) => c.slug === rel.slug);
      if (m && m.number !== rel.chapterNumber) {
        errors.push(`术语 ${term.id} related(${rel.anchor}) 章节号与 slug 不一致`);
      }
    }
  }

  for (const term of parsed.data) {
    for (const refId of term.relatedTermIds) {
      if (!ids.has(refId)) {
        errors.push(`术语 ${term.id} 引用了不存在的 relatedTermId：${refId}`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
