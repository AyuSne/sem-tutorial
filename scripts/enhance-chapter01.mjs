const bindings = [
  ['可见光的波长大约', '1 毫米等于 100 万纳米', 'scale:mm'],
  ['戴着厚棉手套', '厚棉手套', 'zoom:wide'],
  ['一个点、一个点地扫描', '一个点、一个点地扫描', 'room:start'],
  ['报出一个数字', '「80」或「20」', 'room:pair'],
  ['扫完第一行', '一行一行', 'room:line'],
  ['相当于那支极细', '电子束', 'birth:beam'],
  ['相当于那个只会报数字', '探测器', 'birth:count'],
  ['小方格就是一个', '每个小方格', 'birth:pixel'],
  ['同一时刻，电子束', '一个位置上', 'birth:cross'],
  ['扫描位置决定', '画在哪个格子', 'birth:where'],
  ['扫描位置决定', '这个格子画多亮', 'birth:gray'],
  ['凸起的边缘往往', '凸起的边缘往往特别亮', 'relief:edge'],
  ['不代表亮的地方', '亮的地方就一定更高', 'relief:slope'],
  ['材料本身不一样', '材料本身不一样', 'relief:material'],
  ['放大靠的是缩小', '缩小电子束的扫描范围', 'zoom:field'],
  ['放大倍率高，不等于', '放大倍率高，不等于画面清晰', 'zoom:display'],
  ['普通人的头发丝', '头发丝', 'scale:hair'],
  ['如果墙上有两颗', '束斑直径有 30 纳米', 'zoom:spot'],
  ['打在 A 点时，信号不能', '串台', 'zoom:spread'],
];
export function enhanceChapter01(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const hits = lines.filter((line) => line.includes(context));
    if (hits.length !== 1 || hits[0].split(term).length !== 2)
      throw Error('第一篇短语未唯一定位 ' + term);
    lines[lines.indexOf(hits[0])] = hits[0].replace(
      term,
      '<span>' +
        term +
        '<button hidden type="button" aria-label="观察' +
        term +
        '" data-atlas-added="" data-pagefind-ignore="all" data-lab-action="' +
        action +
        '">↗</button></span>',
    );
  }
  for (const [marker, kind] of [
    ['为了看清几十', 'scale'],
    ['SEM 的成像方式', 'room'],
    ['fig01_04_', 'birth'],
    ['所以，SEM 的本质', 'relief'],
    ['为了对这些尺度', 'zoom'],
  ]) {
    const index = lines.findIndex((line) => line.includes(marker));
    if (index < 0) throw Error('第一篇实验未定位 ' + kind);
    lines.splice(index, 0, '', '<Lab kind="' + kind + '" />', '');
  }
  return {
    body:
      `import Host from '@/experiments/ch01/Host.svelte';
import Lab from '@/experiments/ch01/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` + lines.join('\n'),
    phraseBindings: bindings.length,
  };
}
