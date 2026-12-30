// 第四篇出版层增强：按原文唯一上下文定位 31 处核心短语并插入 4 处实验站锚点，不改作者原文一字。
const bindings = [
  ['外圈电子受到的向内拉力超过了', '外圈电子', 'spot:outer'],
  ['在下面一点的位置，中心电子聚成尖', '中心电子', 'spot:inner'],
  ['跑得稍慢的电子**惯性小','跑得稍慢的电子','spot:slow'],
  ['跑得稍快的电子**「冲劲儿」','跑得稍快的电子','spot:fast'],
  ['叫做**最小弥散圆', '最小弥散圆', 'spot:spherical'],
  ['球差带来的模糊就会直接暴涨', '球差带来的模糊', 'spot:spherical-alpha'],
  ['强方向焦距短，弱方向焦距长','强方向焦距短','spot:astig-early'],
  ['比正常焦点大一圈的模糊圆斑','模糊圆斑','spot:astig-middle'],
  ['截面立刻变成一条','水平方向的细线','spot:astig-late'],
  ['没有像散（纯离焦）','纯离焦','spot:astig-clear'],
  ['椭圆像散刚好斜着歪了','斜着歪了 30°','spot:stigmator-oblique'],
  ['拉丝方向会**严格旋转 90°**', '严格旋转 90°', 'spot:astig-flip'],
  ['标配了一圈**消像散器（Stigmator）**', '消像散器', 'spot:stigmator'],
  ['磁极方位与实际挤压/拉伸主轴必然错开', '磁极方位与实际挤压/拉伸主轴', 'spot:stigmator-45'],
  ['跑得快的电子反而拐得更小', '跑得快的电子', 'spot:chromatic-paradox'],
  ['色差瞬间暴涨 20 倍', '色差瞬间暴涨 20 倍', 'spot:chromatic-1kv'],
  ['物镜线圈电流抖动', '物镜线圈电流抖动', 'spot:ripple'],
  ['在屏幕上拖出一条清晰的**单边小尾巴**', '单边小尾巴', 'offaxis:coma'],
  ['四个角却隐约发虚', '四个角却隐约发虚', 'offaxis:curvature'],
  ['**解法——动态聚焦（Dynamic Focus）**', '动态聚焦', 'offaxis:dynamic-focus'],
  ['变成**枕形畸变（Pincushion Distortion）**', '枕形畸变', 'offaxis:pincushion'],
  ['叫做**螺旋畸变（Spiral / S-Distortion）**', '螺旋畸变', 'offaxis:spiral'],
  ['只要最大短板没解决', '最大短板', 'tradeoff:bottleneck'],
  ['（几何束斑）**', '几何束斑', 'tradeoff:current'],
  ['（衍射极限）**', '衍射极限', 'tradeoff:diffraction'],
  ['两个灾难同时爆发', '两个灾难同时爆发', 'tradeoff:lowkv'],
  ['枪内减速只解决了', '枪内减速', 'deceleration:gun-vs-stage'],
  ['高速过镜筒，落地前急刹车', '高速过镜筒，落地前急刹车', 'deceleration:stage'],
  ['紧贴样品表面的**静电浸没透镜**', '静电浸没透镜', 'deceleration:snell'],
  ['带负偏压的**能量过滤栅网（Energy Filter）**', '能量过滤栅网', 'deceleration:filter'],
  ['变成电子反射镜', '变成电子反射镜', 'deceleration:mirror'],
];

export function enhanceChapter04(body) {
  const lines = body.split('\n');
  for (const [context, term, action] of bindings) {
    const targets = lines.flatMap((line, i) => (line.includes(context) ? [i] : []));
    const i = targets[0];
    if (targets.length !== 1 || lines[i].split(term).length !== 2) {
      throw Error('第四篇短语未唯一定位 ' + term);
    }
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
    ['fig04_04c_axial_trio_summary', 'spot', false],
    ['fig04_07_distortion_types', 'offaxis', true],
    ['fig04_08_total_spot_and_low_kv', 'tradeoff', true],
    ['fig04_09b_retarding_lens_and_filter', 'deceleration', true],
  ]) {
    const i = lines.findIndex((line) => line.includes(marker));
    if (i < 0) throw Error('第四篇实验插图锚点未定位 ' + marker);
    lines.splice(i + Number(after), 0, '', '<Lab kind="' + kind + '" />', '');
  }

  return {
    body:
      `import Host from '@/experiments/ch04/Host.svelte';
import Lab from '@/experiments/ch04/Lab.astro';

<div data-atlas-added="" data-pagefind-ignore="all"><Host client:load /></div>

` + lines.join('\n'),
    phraseBindings: bindings.length,
  };
}
