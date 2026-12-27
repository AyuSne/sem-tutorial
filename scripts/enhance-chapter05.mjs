const bindings = [
  ['高速电子扎进样品后', '细脖子＋大肚子', 'transport:cloud'],
  ['**加速电压 $E_0$', '20 kV', 'transport:high'],
  ['**加速电压 $E_0$', '1 kV', 'transport:low'],
  ['轻元素（如碳', '又细又深', 'transport:C'],
  ['重元素（如金', '又浅又胖', 'transport:Au'],
  ['SE1（黄金', 'SE1', 'transport:se1'],
  ['SE2（附带', 'SE2', 'transport:se2'],
  ['电压不能太低', '过压比法则', 'transport:x'],
  ['收集栅网（Faraday', '收集栅网', 'chamber:positive'],
  ['如果把栅网电压改成', '-50 V 负偏压', 'chamber:negative'],
  ['靠「磁/电双吸管', '磁/电双吸管', 'chamber:lens'],
  ['专用的 **BSE', '超薄圆环', 'chamber:ring'],
  ['成分模式（COMPO', '成分模式', 'contrast:sum'],
  ['形貌模式（TOPO', '形貌模式', 'contrast:diff'],
  ['降噪代价是平方级', '降噪代价是平方级', 'counting:four'],
  ['一条红线（截断', '截断即失真', 'counting:clip'],
];
export function enhanceChapter05(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const indexes = lines.flatMap((line, i) => (line.includes(context) ? [i] : []));
    const i = indexes[0];
    if (indexes.length !== 1 || lines[i].split(term).length !== 2)
      throw Error('第五篇短语未唯一定位 ' + term);
    lines[i] = lines[i].replace(
      term,
      '<span>' +
        term +
        '<button type="button" data-atlas-added="" data-pagefind-ignore="all" hidden data-lab-action="' +
        action +
        '" aria-label="观察' +
        term +
        '">↗</button></span>',
    );
  }
  for (const [marker, kind, after] of [
    ['fig05_02_', 'transport', false],
    ['fig05_07_', 'chamber', true],
    ['fig05_10_segmented', 'contrast', false],
    ['fig05_12_', 'counting', true],
  ]) {
    const i = lines.findIndex((line) => line.includes(marker));
    if (i < 0) throw Error('第五篇插图未定位 ' + marker);
    lines.splice(i + Number(after), 0, '', '<Lab kind="' + kind + '" />', '');
  }
  return {
    body:
      `import Host from '@/experiments/ch05/Host.svelte';
import Lab from '@/experiments/ch05/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` + lines.join('\n'),
    phraseBindings: bindings.length,
  };
}
