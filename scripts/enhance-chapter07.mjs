const bindings = [
  ['一颗电子在气体里', '平均自由程', 'vacuum:path'],
  ['前级机械泵 /', '前级机械泵', 'vacuum:rough'],
  ['**定向拍击原理', '定向拍击原理', 'vacuum:turbo'],
  ['溅射离子泵（IGP）：', '溅射离子泵', 'vacuum:ion'],
  ['**动态平衡**', '动态平衡', 'vacuum:aperture'],
  ['**电子束不会全撞散吗', '电子裙边', 'vacuum:skirt'],
  ['表面攒了**负电', '负电', 'charge:minus'],
  ['表面攒了**正电', '正电', 'charge:plus'],
  ['自带一个很妙', '自动稳压机制', 'charge:balance'],
  ['降束流 + 快扫多帧平均', '快扫多帧平均', 'charge:fast'],
  ['工频杂散磁场（50', '工频杂散磁场', 'motion:magnetic'],
  ['机械振动与声波干扰', '声波干扰', 'motion:mechanical'],
  ['慢扫（比如一帧扫', '斜拉', 'motion:drift'],
  ['帧间漂移对齐叠加', '帧间漂移对齐叠加', 'motion:combined'],
  ['暗黑色的正方形补丁', '正方形补丁', 'surface:film'],
  ['**表面扩散', '表面扩散', 'surface:diffusion'],
  ['旁区调焦，正区出片', '旁区调焦', 'surface:beside'],
  ['导致样品起泡', '收缩', 'surface:damage'],
  ['学会像老医生一样', '看片识病', 'diagnosis:unknown'],
];

export function enhanceChapter07(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const targets = lines.flatMap((line, index) => (line.includes(context) ? [index] : []));
    const index = targets[0];
    if (targets.length !== 1 || lines[index].split(term).length !== 2)
      throw Error('第七篇短语未唯一定位 ' + term);
    lines[index] = lines[index].replace(
      term,
      `<span>${term}<button type="button" data-atlas-added="" data-pagefind-ignore="all" hidden data-lab-action="${action}" aria-label="观察${term}">↗</button></span>`,
    );
  }
  for (const [marker, kind] of [
    ['fig06_02c_', 'vacuum'],
    ['fig06_03b_', 'charge'],
    ['帧间漂移对齐叠加', 'motion'],
    ['fig06_05b_', 'surface'],
    ['fig06_05c_', 'diagnosis'],
  ]) {
    const index = lines.findIndex((line) => line.includes(marker));
    if (index < 0) throw Error('第七篇实验未定位 ' + kind);
    lines.splice(index + 1, 0, '', '<Lab kind="' + kind + '" />', '');
  }
  return {
    body:
      `import Host from '@/experiments/ch07/Host.svelte';
import Lab from '@/experiments/ch07/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` +
      lines.join('\n').trimEnd() +
      '\n',
    phraseBindings: bindings.length,
  };
}
