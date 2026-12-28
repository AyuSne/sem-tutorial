const bindings = [
  ['笔尖越细', '笔尖越细', 'resolution:spot'],
  ['晕开 50 nm', '晕开 50 nm', 'resolution:signal'],
  ['像素尺寸（Pixel Size）', '像素尺寸', 'resolution:grid'],
  ['Rose 判据（罗斯判据）', 'Rose 判据', 'resolution:rose'],
  ['约 **0.98 nm', '0.98 nm', 'sampling:1024'],
  ['约 **0.24 nm', '0.24 nm', 'sampling:4096'],
  ['① 欠采样', '欠采样', 'sampling:coarse'],
  ['② 黄金匹配', '黄金匹配', 'sampling:match'],
  ['③ 空放大', '空放大', 'sampling:empty'],
  ['总共花 30 微秒', '总共花 30 微秒', 'scan:time'],
  ['第 1 行飞快地来回扫 8 遍', '来回扫 8 遍', 'scan:line'],
  ['边缘发虚、出现重影', '出现重影', 'scan:ghost'],
  ['直接累加不除', '直接累加不除', 'scan:sum'],
  ['图像配准算法（如相位相关）', '相位相关', 'scan:dcfi'],
  ['最怕什么', '最怕什么', 'budget:choice'],
  ['突然翻转 90°', '突然翻转 90°', 'metrology:astig'],
  ['25% 爬升到 75%', '25% 爬升到 75%', 'metrology:edge'],
  ['2D FFT（二维傅里叶变换）', '二维傅里叶变换', 'metrology:fft'],
];
export function enhanceChapter06(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const targets = lines.flatMap((line, i) => (line.includes(context) ? [i] : []));
    const i = targets[0];
    if (targets.length !== 1 || lines[i].split(term).length !== 2)
      throw Error('第六篇短语未唯一定位 ' + term);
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
  for (const [marker, kind] of [
    ['fig06_res_01_', 'resolution'],
    ['> **自查小习惯', 'sampling'],
    ['fig06_res_02_', 'scan'],
    ['fig06_res_03_', 'budget'],
    ['### 2. 怎么科学测量', 'metrology'],
  ]) {
    const i = lines.findIndex((l) => l.includes(marker));
    if (i < 0) throw Error('第六篇实验未定位 ' + kind);
    lines.splice(i, 0, '', '<Lab kind="' + kind + '" />', '');
  }
  return {
    body:
      `import Host from '@/experiments/ch06/Host.svelte';
import Lab from '@/experiments/ch06/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` + lines.join('\n'),
    phraseBindings: bindings.length,
  };
}
