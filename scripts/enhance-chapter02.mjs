const bindings = [
  ['电子源（Electron Source）', '电子源', 'assembly:tip'],
  ['电子枪（Electron Gun）', '电子枪（Electron Gun）', 'assembly:whole'],
  ['功函数（Work Function）', '功函数', 'barrier:work'],
  ['随机分配与「尾巴」', '随机分配', 'barrier:hot'],
  ['温度再往上只提高', '3000 K', 'barrier:hotter'],
  ['另一种热发射材料', '六硼化镧', 'assembly:lab6'],
  ['第一步：尖端电场增强', '尖端电场增强', 'barrier:radius'],
  ['宽度有限的三角形墙', '三角形墙', 'barrier:triangle'],
  ['这叫**镜像电荷效应', '镜像电荷效应', 'barrier:image'],
  ['量子隧穿效应（Quantum', '量子隧穿效应', 'barrier:cold'],
  ['肖特基势垒降低**', '肖特基势垒降低', 'barrier:schottky'],
  ['陶瓷绝缘底座**', '陶瓷绝缘底座', 'assembly:insulator'],
  ['电子只关心电势差', '电势差', 'wehnelt:zero'],
  ['具有**静电屏蔽', '静电屏蔽', 'wehnelt:field'],
  ['截止偏压）', '截止偏压', 'wehnelt:cut'],
  ['这种完全不需要磁场', '静电透镜', 'wehnelt:focus'],
  ['**浮地供电**', '浮地供电', 'wehnelt:heater'],
  ['**探针电流（Probe', '探针电流', 'wehnelt:current'],
  ['**抑制极（Suppressor', '抑制极', 'assembly:schottky'],
  ['**引出极（Extractor', '引出极', 'assembly:cold-feg'],
  ['**高电压成像', '高电压成像', 'anodes:high'],
  ['**低电压成像', '低电压成像', 'anodes:low'],
  ['闪烧（Flashing）', '闪烧', 'compare:flash'],
  ['交叉点（Crossover）', '交叉点', 'origin:real'],
  ['有效源尺寸只有几纳米', '有效源尺寸', 'origin:virtual'],
  ['能量分散（Energy Spread）', '能量分散', 'compare:spread'],
  ['亮度守恒（Brightness', '亮度守恒', 'compare:brightness'],
  ['空间电荷效应与 Boersch', 'Boersch 效应', 'compare:charge'],
];
export function enhanceChapter02(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const targets = lines.flatMap((line, i) => (line.includes(context) ? [i] : []));
    const i = targets[0];
    if (targets.length !== 1 || lines[i].split(term).length !== 2) {
      throw Error('第二篇短语未唯一定位 ' + term);
    }
    if (action === 'barrier:image')
      lines[i] = lines[i].replace('**' + term + '**', '<strong>' + term + '</strong>');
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
    ['fig02_01', 'assembly', true],
    ['fig02_03', 'barrier', true],
    ['fig02_08', 'wehnelt', true],
    ['fig02_11', 'anodes', true],
    ['fig02_12', 'origin', true],
    ['fig02_15', 'compare', true],
  ]) {
    const i = lines.findIndex((line) => line.includes(marker));
    if (i < 0) throw Error('第二篇实验插图锚点未定位 ' + marker);
    lines.splice(i + Number(after), 0, '', '<Lab kind="' + kind + '" />', '');
  }

  return {
    body:
      `import Host from '@/experiments/ch02/Host.svelte';
import Lab from '@/experiments/ch02/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` + lines.join('\n'),
    phraseBindings: bindings.length,
  };
}
