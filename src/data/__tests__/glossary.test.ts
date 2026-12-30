import { describe, expect, it } from 'vitest';
import { CHAPTER_CATALOG } from '../catalog.ts';
import {
  CORE_GLOSSARY,
  filterGlossaryEntries,
  normalizeTermKey,
  searchGlossaryTerms,
} from '../glossary.ts';
import { BEAM_ZONES, INDEX_KIND_ORDER } from '../glossary-anatomy.ts';
import { validateGlossaryIntegrity } from '../glossary-schema.ts';
import { normalizeSingleLineDisplayMath } from '../../publishing/normalize-math.ts';

describe('CORE_GLOSSARY 与全书索引检索', () => {
  it('全部条目通过 Zod schema 与引用完整性检查，并覆盖设备部件与多维索引', () => {
    const res = validateGlossaryIntegrity();
    expect(res.errors).toEqual([]);
    expect(res.ok).toBe(true);
    expect(CORE_GLOSSARY.length).toBeGreaterThanOrEqual(80);

    for (const kind of INDEX_KIND_ORDER) {
      const count = CORE_GLOSSARY.filter((t) => t.kind === kind).length;
      expect(count, `索引类别 ${kind} 条目过少`).toBeGreaterThanOrEqual(8);
    }

    const components = CORE_GLOSSARY.filter((t) => t.kind === 'component');
    expect(components.length).toBeGreaterThanOrEqual(20);
    expect(components.every((c) => typeof c.beamOrder === 'number')).toBe(true);

    const validZones = new Set<string>([...BEAM_ZONES.map((z) => z.id), 'full-chain']);
    for (const term of CORE_GLOSSARY) {
      expect(validZones.has(term.beamZone), `未知光路区段 ${term.beamZone}`).toBe(true);
    }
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
      'wehnelt-cylinder',
      'spray-aperture',
      'et-detector',
      'segmented-bse-detector',
      'sdd-eds-detector',
      'specimen-stage',
      'vacuum-pumping-system',
    ];
    for (const id of requiredIds) {
      const term = CORE_GLOSSARY.find((t) => t.id === id);
      expect(term, `缺少核心条目 ${id}`).toBeDefined();
      expect(term!.primary.role).toBe('primary');
      expect(term!.related.length).toBeGreaterThan(0);
    }
  });

  it('支持缩写、上下标、全半角、设备部件名与拼音归一化精确排序', () => {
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
    expect(searchGlossaryTerms('SE1')[0]?.term.id).toBe('secondary-origin');
    expect(searchGlossaryTerms('SE')[0]?.term.id).toBe('secondary-electrons');
    expect(searchGlossaryTerms('BSE')[0]?.term.id).toBe('backscattered-electrons');
    expect(searchGlossaryTerms('qiu cha')[0]?.term.id).toBe('spherical-aberration');

    // 设备部件与新增索引精准命中
    expect(searchGlossaryTerms('喷射光阑')[0]?.term.id).toBe('spray-aperture');
    expect(searchGlossaryTerms('韦内尔特杯')[0]?.term.id).toBe('wehnelt-cylinder');
    expect(searchGlossaryTerms('ET 探测器')[0]?.term.id).toBe('et-detector');
    expect(searchGlossaryTerms('SDD')[0]?.term.id).toBe('sdd-eds-detector');
    expect(searchGlossaryTerms('碳污染')[0]?.term.id).toBe('hydrocarbon-contamination');
    expect(searchGlossaryTerms('电子斯涅尔定律')[0]?.term.id).toBe('electron-snell-law');
  });

  it('按类型、光路区段与排序模式筛选时结果稳定且部件按沿束顺序排列', () => {
    const components = filterGlossaryEntries({ kind: 'component', sort: 'beam' });
    expect(components.length).toBeGreaterThanOrEqual(20);
    for (let i = 1; i < components.length; i++) {
      expect(components[i].beamOrder!).toBeGreaterThan(components[i - 1].beamOrder!);
    }
    expect(components[0].beamZone).toBe('gun');
    expect(components[components.length - 1].beamZone).toBe('vacuum');

    const detectorEntries = filterGlossaryEntries({ zone: 'detectors' });
    expect(detectorEntries.length).toBeGreaterThanOrEqual(6);
    expect(detectorEntries.every((t) => t.beamZone === 'detectors')).toBe(true);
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
