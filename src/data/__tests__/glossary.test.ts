import { describe, expect, it } from 'vitest';
import { CHAPTER_CATALOG } from '../catalog.ts';
import { CORE_GLOSSARY, normalizeTermKey, searchGlossaryTerms } from '../glossary.ts';
import { validateGlossaryIntegrity } from '../glossary-schema.ts';
import { normalizeSingleLineDisplayMath } from '../../publishing/normalize-math.ts';

describe('CORE_GLOSSARY 与术语消歧检索', () => {
  it('全部术语通过 Zod schema 与引用完整性检查', () => {
    const res = validateGlossaryIntegrity();
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);
    expect(CORE_GLOSSARY.length).toBeGreaterThanOrEqual(18);
  });

  it('覆盖核心要求的全部高频概念并具备明确主讲位置', () => {
    const requiredIds = [
      'wd',
      'wobble',
      'spherical-aberration',
      'busch-formula',
      'larmor-rotation',
      'spot-size',
      'depth-of-field',
      'secondary-electrons',
      'backscattered-electrons',
    ];
    for (const id of requiredIds) {
      const term = CORE_GLOSSARY.find((t) => t.id === id);
      expect(term, `缺少核心术语 ${id}`).toBeDefined();
      expect(term!.primary.role).toBe('primary');
      expect(term!.related.length).toBeGreaterThan(0);
    }
  });

  it('支持缩写、上下标、全半角与拼音归一化精确排序', () => {
    expect(normalizeTermKey('Cₛ')).toBe('cs');
    expect(normalizeTermKey('C_s')).toBe('cs');
    expect(normalizeTermKey('ＷＤ')).toBe('wd');

    expect(searchGlossaryTerms('WD')[0]?.term.id).toBe('wd');
    expect(searchGlossaryTerms('Wobble')[0]?.term.id).toBe('wobble');
    expect(searchGlossaryTerms('Cₛ')[0]?.term.id).toBe('spherical-aberration');
    expect(searchGlossaryTerms('C_s')[0]?.term.id).toBe('spherical-aberration');
    expect(searchGlossaryTerms('球差')[0]?.term.id).toBe('spherical-aberration');
    expect(searchGlossaryTerms('布施公式')[0]?.term.id).toBe('busch-formula');
    expect(searchGlossaryTerms('拉莫尔')[0]?.term.id).toBe('larmor-rotation');
    expect(searchGlossaryTerms('DoF')[0]?.term.id).toBe('depth-of-field');
    expect(searchGlossaryTerms('SE1')[0]?.term.id).toBe('secondary-electrons');
    expect(searchGlossaryTerms('BSE')[0]?.term.id).toBe('backscattered-electrons');
    expect(searchGlossaryTerms('qiu cha')[0]?.term.id).toBe('spherical-aberration');
  });

  it('全书 8 篇目录均已迁入且路由连续', () => {
    expect(CHAPTER_CATALOG).toHaveLength(8);
    expect(CHAPTER_CATALOG.every((c) => c.migrated)).toBe(true);
  });
});

describe('normalizeSingleLineDisplayMath', () => {
  it('正确展开普通、缩进列表与引用块内的单行 $$...$$ 公式', () => {
    const sample = [
      '前文',
      '$$E = mc^2$$',
      '   $$a = b + c$$',
      '> 引用说明',
      '> $$B_z(r, z) \\approx B_z(0, z) - \\frac{r^2}{4} B_z\'\'(z)$$',
      '> 后文',
    ].join('\n');

    const out = normalizeSingleLineDisplayMath(sample);
    expect(out).toContain('$$\nE = mc^2\n$$');
    expect(out).toContain('   $$\n   a = b + c\n   $$');
    expect(out).toContain('>\n> $$\n> B_z(r, z) \\approx B_z(0, z) - \\frac{r^2}{4} B_z\'\'(z)\n> $$\n>');
  });
});
