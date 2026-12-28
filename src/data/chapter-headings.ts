// 全书八篇稳定语义标题锚点表（h1–h5，共 188 处）与侧栏目录构建器。
// 锚点 ID 与行号和文件位置解耦，供 rehype-semantic-headings、术语索引与自动化保真门禁共用。

export interface ChapterHeadingSpec {
  level: 1 | 2 | 3 | 4 | 5;
  id: string;
  matchText: string;
  shortLabel: string;
}

export interface SidebarItem {
  id: string;
  label: string;
}

export interface SidebarGroup {
  id: string;
  label: string;
  children: readonly SidebarItem[];
}

export const CH01_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch01-top', matchText: '第一阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch01-wavelength-limit', matchText: '一、为什么普通显微镜看不了更小的东西', shortLabel: '波长极限' },
  { level: 2, id: 'ch01-measure-not-photograph', matchText: '二、SEM 不是「拍」照片', shortLabel: '逐点测量成像' },
  { level: 3, id: 'ch01-midair-crossing', matchText: '一个很自然的疑问：电子飞到探测器的路上', shortLabel: '时间对应位置' },
  { level: 2, id: 'ch01-contrast-origin', matchText: '三、用同一束电子扫描，为什么不同地方有亮有暗', shortLabel: '明暗衬度来源' },
  { level: 2, id: 'ch01-mag-and-resolution', matchText: '四、从这个原理，直接看懂两个关键问题', shortLabel: '放大与分辨率' },
  { level: 3, id: 'ch01-magnification', matchText: '1. SEM 是怎么实现「放大」的', shortLabel: '扫描放大原理' },
  { level: 3, id: 'ch01-resolution-factors', matchText: '2. 那 SEM 的分辨率，到底由什么决定', shortLabel: '分辨率决定因素' },
] as const;

export const CH02_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch02-top', matchText: '第二阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch02-work-function', matchText: '一、电子本来就在金属里', shortLabel: '功函数与势垒' },
  { level: 2, id: 'ch02-three-emission-modes', matchText: '二、让电子突破「围墙」的三种办法', shortLabel: '三种发射机制' },
  { level: 3, id: 'ch02-thermionic', matchText: '1. 热电子发射', shortLabel: '热电子发射' },
  { level: 3, id: 'ch02-cold-fe', matchText: '2. 冷场发射', shortLabel: '冷场发射' },
  { level: 3, id: 'ch02-schottky', matchText: '3. 肖特基发射', shortLabel: '肖特基发射' },
  { level: 3, id: 'ch02-source-comparison', matchText: '四种常见电子源对比', shortLabel: '四种电子源对比' },
  { level: 2, id: 'ch02-electron-gun', matchText: '三、电子出来后，电子枪怎么让它「听话」', shortLabel: '电子枪结构' },
  { level: 3, id: 'ch02-wehnelt-potential', matchText: '最容易看懵的地方：电势到底是怎么控制电子的', shortLabel: '栅极电势控制' },
  { level: 3, id: 'ch02-gun-engineering-details', matchText: '顺带搞清三个实用工程细节', shortLabel: '饱和与三电流' },
  { level: 3, id: 'ch02-feg-structure', matchText: '场发射电子枪的结构有什么不同', shortLabel: '场发射枪结构' },
  { level: 2, id: 'ch02-crossover-and-limits', matchText: '四、交叉点与电子源的三个硬性限制', shortLabel: '交叉点与极限' },
  { level: 3, id: 'ch02-why-small-crossover', matchText: '一个很关键的疑惑：经过交叉点后电子束还是会发散', shortLabel: '缩小交叉点意义' },
  { level: 3, id: 'ch02-three-limits', matchText: '决定电子源性能上限的三个底层约束', shortLabel: '亮度、能散与空间电荷' },
] as const;

export const CH03_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch03-top', matchText: '第三阶段：', shortLabel: '开篇' },
  { level: 2, id: 'lens-structure', matchText: '一、电磁透镜长什么样', shortLabel: '透镜结构' },
  { level: 3, id: 'bare-coil-field', matchText: '1. 从一圈电线开始', shortLabel: '闭合磁场' },
  { level: 3, id: 'yoke-and-pole-piece', matchText: '2. 如果只用裸线圈', shortLabel: '磁轭与极靴' },
  { level: 3, id: 'flux-and-reluctance', matchText: '3. 核心概念：为什么磁感线', shortLabel: '磁通与磁阻' },
  { level: 2, id: 'magnetic-focusing', matchText: '二、最反直觉的物理', shortLabel: '磁场聚焦' },
  { level: 3, id: 'paraxial-focus-lock', matchText: '一个很自然的疑问', shortLabel: '近轴聚焦' },
  { level: 4, id: 'paraxial-proof', matchText: '通俗证明：为什么离轴远近不同', shortLabel: '通俗证明' },
  { level: 4, id: 'busch-derivation', matchText: '进阶补充：常数', shortLabel: '布施公式推导' },
  { level: 3, id: 'larmor-and-hysteresis', matchText: '由此直接带来的两个', shortLabel: '旋转与磁滞' },
  { level: 2, id: 'column-three-stages', matchText: '三、镜筒里的三道关卡', shortLabel: '镜筒与光阑' },
  { level: 3, id: 'condenser-lens', matchText: '1. 聚光镜（Condenser Lens）', shortLabel: '聚光镜' },
  { level: 4, id: 'spot-current-noise', matchText: '顺手厘清：束斑、束流', shortLabel: '束斑与噪点' },
  { level: 4, id: 'dual-condenser-c1-c2', matchText: '为什么实际 SEM 普遍要用两级聚光镜', shortLabel: '两级聚光镜' },
  { level: 3, id: 'objective-aperture', matchText: '2. 物镜光阑（Objective Aperture）', shortLabel: '物镜光阑' },
  { level: 4, id: 'deflection-aperture-switch', matchText: '进阶拆解：电子束偏转式光阑切换', shortLabel: '偏转选孔' },
  { level: 3, id: 'objective-lens', matchText: '3. 物镜（Objective Lens）', shortLabel: '物镜' },
  { level: 2, id: 'wd-and-diffraction', matchText: '四、两个核心权衡', shortLabel: '工作距离与衍射' },
  { level: 3, id: 'working-distance', matchText: '1. 工作距离（Working Distance, WD）', shortLabel: '工作距离' },
  { level: 4, id: 'depth-of-field', matchText: '什么是景深', shortLabel: '景深原理' },
  { level: 3, id: 'diffraction-limit', matchText: '2. 既然小光阑能让像差变小', shortLabel: '衍射极限' },
  { level: 2, id: 'scan-and-magnification', matchText: '五、怎么让电子束满场挪动', shortLabel: '扫描与倍率' },
  { level: 3, id: 'xy-scan-coils', matchText: '1. XY 扫描线圈', shortLabel: '扫描线圈' },
  { level: 3, id: 'dual-deflection', matchText: '2. 为什么必须用「双偏转', shortLabel: '双偏转' },
  { level: 3, id: 'magnification-truth', matchText: '3. 破除直觉误区', shortLabel: '放大倍率' },
] as const;

export const CH04_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch04-top', matchText: '第四阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch04-three-layer-model', matchText: '一、先立总框架：把六大像差装进「三层模型」', shortLabel: '像差三层模型' },
  { level: 2, id: 'ch04-axial-trio', matchText: '二、第一层（轴上三巨头）', shortLabel: '轴上三大像差' },
  { level: 3, id: 'ch04-spherical-aberration', matchText: '1. 球差（Spherical Aberration）', shortLabel: '球差' },
  { level: 3, id: 'ch04-astigmatism', matchText: '2. 像散（Astigmatism）', shortLabel: '像散' },
  { level: 3, id: 'ch04-chromatic-aberration', matchText: '3. 色差（Chromatic Aberration）', shortLabel: '色差' },
  { level: 2, id: 'ch04-off-axis-trio', matchText: '三、第二层与第三层（离轴三兄弟）', shortLabel: '离轴三大像差' },
  { level: 3, id: 'ch04-coma', matchText: '1. 彗差（Coma）', shortLabel: '彗差' },
  { level: 3, id: 'ch04-field-curvature', matchText: '2. 场曲（Field Curvature）', shortLabel: '场曲' },
  { level: 3, id: 'ch04-distortion', matchText: '3. 畸变（Distortion）', shortLabel: '畸变' },
  { level: 2, id: 'ch04-low-voltage-dilemma', matchText: '四、汇总成一张账单：为什么「低电压」让人又爱又恨', shortLabel: '低电压账单' },
  { level: 2, id: 'ch04-beam-deceleration', matchText: '五、终极破局黑科技：束减速模式', shortLabel: '束减速模式' },
  { level: 3, id: 'ch04-deceleration-bonuses', matchText: '两个顺带而来的「附赠红利」', shortLabel: '减速附赠红利' },
  { level: 3, id: 'ch04-deceleration-redlines', matchText: '使用束减速模式的三条工程红线', shortLabel: '三条工程红线' },
] as const;

export const CH05_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch05-top', matchText: '第五阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch05-interaction-volume-section', matchText: '一、电子扎进样品后：两种碰撞与「梨形相互作用区」', shortLabel: '梨形相互作用区' },
  { level: 3, id: 'ch05-elastic-vs-inelastic', matchText: '1. 弹性散射 vs 非弹性散射', shortLabel: '弹性与非弹性散射' },
  { level: 3, id: 'ch05-interaction-volume', matchText: '2. 相互作用区（Interaction Volume）', shortLabel: '相互作用区尺度' },
  { level: 2, id: 'ch05-signal-family', matchText: '二、信号全家福：从最浅到最深', shortLabel: '四大核心信号' },
  { level: 3, id: 'ch05-secondary-electrons', matchText: '1. 二次电子（Secondary Electrons, SE）', shortLabel: '二次电子 SE' },
  { level: 3, id: 'ch05-backscattered-electrons', matchText: '2. 背散射电子（Backscattered Electrons, BSE）', shortLabel: '背散射电子 BSE' },
  { level: 3, id: 'ch05-eds-xrays', matchText: '3. 特征 X 射线（Characteristic X-rays / EDS）', shortLabel: '特征 X 射线 EDS' },
  { level: 3, id: 'ch05-ebsd', matchText: '4. 电子背散射衍射（EBSD）', shortLabel: 'EBSD 晶体衍射' },
  { level: 2, id: 'ch05-detectors', matchText: '三、探测器家族：怎么把看不见的电子变成屏幕灰度', shortLabel: '探测器家族' },
  { level: 3, id: 'ch05-et-detector', matchText: '1. ET 探测器（Everhart-Thornley）', shortLabel: 'ET 探测器' },
  { level: 3, id: 'ch05-inlens-detector', matchText: '2. 镜筒内探测器（In-lens / TLD）', shortLabel: '镜筒内探测器' },
  { level: 3, id: 'ch05-segmented-bse', matchText: '3. 环状分瓣背散射探测器（Segmented BSE）', shortLabel: '分瓣 BSE 探测器' },
  { level: 3, id: 'ch05-sdd-detector', matchText: '4. 硅漂移探测器（SDD）', shortLabel: 'SDD 能谱探头' },
  { level: 2, id: 'ch05-snr-and-histogram', matchText: '四、从电子到像素：驻留时间、信噪比（SNR）与直方图铁律', shortLabel: '信噪比与直方图' },
  { level: 3, id: 'ch05-snr-four-times', matchText: '1. 为什么想把噪点减半，拍照时间要拉长 4 倍', shortLabel: '信噪比 4 倍法则' },
  { level: 3, id: 'ch05-brightness-contrast', matchText: '2. 亮度（Brightness）与对比度（Contrast）', shortLabel: '亮度与对比度' },
] as const;

export const CH06_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch06-top', matchText: '第六阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch06-four-gates', matchText: '一、打破迷思：决定真实分辨率的「四道关卡」', shortLabel: '分辨率四道关卡' },
  { level: 3, id: 'ch06-gate-spot', matchText: '1. 第一关：画笔本身有多细', shortLabel: '物理束斑' },
  { level: 3, id: 'ch06-gate-escape', matchText: '2. 第二关：墨水滴在纸上晕开多大', shortLabel: '信号逃逸范围' },
  { level: 3, id: 'ch06-gate-sampling', matchText: '3. 第三关：格子纸够不够密', shortLabel: '像素与采样率' },
  { level: 3, id: 'ch06-gate-snr', matchText: '4. 第四关：画出来的细节，有没有被「雪花」盖住', shortLabel: '信噪比与 Rose 判据' },
  { level: 2, id: 'ch06-hfw-and-sampling', matchText: '二、格子纸的学问：像素尺寸、HFW 与「空放大」陷阱', shortLabel: 'HFW 与空放大' },
  { level: 3, id: 'ch06-hfw', matchText: '1. 为什么行家看「视场宽度 HFW」', shortLabel: '视场宽度 HFW' },
  { level: 3, id: 'ch06-sampling-states', matchText: '2. 三种采样状态：欠采样、黄金匹配与「空放大」', shortLabel: '三种采样状态' },
  { level: 2, id: 'ch06-scan-integration', matchText: '三、雨滴与雪花：驻留时间、线平均、帧平均与 DCFI 漂移校正', shortLabel: '扫描与积分策略' },
  { level: 3, id: 'ch06-slow-scan', matchText: '1. 慢扫 1 帧', shortLabel: '慢扫单帧' },
  { level: 3, id: 'ch06-line-averaging', matchText: '2. 线平均', shortLabel: '线平均' },
  { level: 3, id: 'ch06-frame-averaging', matchText: '3. 帧平均 / 帧积分', shortLabel: '帧平均与帧积分' },
  { level: 3, id: 'ch06-dcfi', matchText: '4. 漂移校正帧积分（DCFI', shortLabel: 'DCFI 漂移校正' },
  { level: 2, id: 'ch06-practical-recipes', matchText: '四、打破「画质死循环」：不同样品的扫描参数实战配方', shortLabel: '实战参数配方' },
  { level: 2, id: 'ch06-blur-diagnosis', matchText: '五、告别肉眼玄学：30 秒辨「糊因」与分辨率科学验收', shortLabel: '辨糊因与验收' },
  { level: 3, id: 'ch06-six-blur-fingerprints', matchText: '1. 30 秒一眼辨「糊因」：六种画面指纹', shortLabel: '六种画面指纹' },
  { level: 3, id: 'ch06-resolution-measurement', matchText: '2. 怎么科学测量 SEM 的真实分辨率', shortLabel: '真实分辨率验收' },
] as const;

export const CH07_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch07-top', matchText: '第七阶段：', shortLabel: '开篇' },
  { level: 2, id: 'ch07-vacuum-system', matchText: '一、真空系统：为什么 SEM 非要抽到近乎绝对的真空', shortLabel: '真空系统' },
  { level: 3, id: 'ch07-mean-free-path', matchText: '1. 平均自由程（Mean Free Path）', shortLabel: '平均自由程' },
  { level: 3, id: 'ch07-differential-pumping', matchText: '2. 三级泵接力与「差动抽气」', shortLabel: '三级泵与差动抽气' },
  { level: 2, id: 'ch07-five-artifacts', matchText: '二、现实世界五大经典伪影', shortLabel: '五大经典伪影' },
  { level: 3, id: 'ch07-charging', matchText: '1. 荷电效应（Charging）', shortLabel: '荷电效应' },
  { level: 3, id: 'ch07-vibration-emi', matchText: '2. 机械振动与工频电磁干扰', shortLabel: '振动与电磁干扰' },
  { level: 3, id: 'ch07-specimen-drift', matchText: '3. 样品漂移（Specimen Drift）', shortLabel: '样品漂移' },
  { level: 3, id: 'ch07-contamination', matchText: '4. 碳氢化合物污染（Hydrocarbon Contamination）', shortLabel: '碳氢污染' },
  { level: 3, id: 'ch07-beam-damage', matchText: '5. 电子束损伤（Beam Damage）', shortLabel: '电子束损伤' },
] as const;

export const CH08_HEADINGS: readonly ChapterHeadingSpec[] = [
  { level: 1, id: 'ch08-top', matchText: '电磁透镜完整数学推导', shortLabel: '开篇' },
  { level: 2, id: 'ch08-overview', matchText: '全篇总览：一个核心方程', shortLabel: '全篇总览' },
  { level: 2, id: 'ch08-conventions', matchText: '全篇统一约定', shortLabel: '统一约定' },
  { level: 3, id: 'ch08-virtual-sem-params', matchText: '1. 标准虚拟 SEM 物镜参数', shortLabel: '虚拟 SEM 参数' },
  { level: 3, id: 'ch08-coordinate-conventions', matchText: '2. 配图统一配色与坐标系约定', shortLabel: '配色与坐标系' },

  { level: 2, id: 'ch08-module-1', matchText: '模块一：理想聚焦底座', shortLabel: '模块一 · 理想聚焦' },
  { level: 3, id: 'ch08-1-1-radial-field', matchText: '1.1 推导第一步：极靴狭缝的磁场形状', shortLabel: '1.1 径向磁场 Br' },
  { level: 3, id: 'ch08-1-2-lorentz-relay', matchText: '1.2 推导第二步：洛伦兹力两级接力', shortLabel: '1.2 洛伦兹两级接力' },
  { level: 4, id: 'ch08-1-2-stage-1', matchText: '阶段一：刚进透镜', shortLabel: '阶段一：进门旋转' },
  { level: 4, id: 'ch08-1-2-stage-2', matchText: '阶段二：透镜中段', shortLabel: '阶段二：向内拉力' },
  { level: 4, id: 'ch08-1-2-stage-3', matchText: '阶段三：飞出透镜', shortLabel: '阶段三：自动刹车' },
  { level: 3, id: 'ch08-1-3-centrifugal-half', matchText: '1.3 推导第三步：转圈的离心代价', shortLabel: '1.3 离心半损与核心方程' },
  { level: 4, id: 'ch08-1-3-core-equation', matchText: '把整段磁场切成薄片累加', shortLabel: '一号核心方程' },
  { level: 3, id: 'ch08-busch-formula', matchText: '1.4 推导第四步：', shortLabel: '1.4 布施焦距公式' },
  { level: 3, id: 'ch08-1-5-numeric-check', matchText: '1.5 标准虚拟 SEM 数值验算', shortLabel: '1.5 数值验算' },
  { level: 3, id: 'ch08-1-6-energy-check', matchText: '1.6 延伸验算：洛伦兹力明明不做功', shortLabel: '1.6 动能来源验算' },
  { level: 4, id: 'ch08-1-6-zero-power', matchText: '① 两行验证总功率严格为零', shortLabel: '① 总功率为零' },
  { level: 4, id: 'ch08-1-6-energy-loan', matchText: '② 精确核对进门借出与出门归还', shortLabel: '② 动能借还核对' },
  { level: 4, id: 'ch08-1-6-constant-vz', matchText: '③ 为什么模块一敢把', shortLabel: '③ vz 近似常数条件' },
  { level: 3, id: 'ch08-module-1-summary', matchText: '模块一小结与边界提醒', shortLabel: '模块一小结' },

  { level: 2, id: 'ch08-module-2', matchText: '模块二：几何成像、束斑缩倍、景深与 Wobble 对中', shortLabel: '模块二 · 成像与 Wobble' },
  { level: 3, id: 'ch08-thin-lens-imaging', matchText: '2.1 从速度踢力', shortLabel: '2.1 薄透镜成像公式' },
  { level: 4, id: 'ch08-oblique-incidence', matchText: '延伸验算：模块一是按平行入射推的', shortLabel: '斜入射延伸验算' },
  { level: 5, id: 'ch08-proof-busch-theorem', matchText: '① 切向方程：斜入射时', shortLabel: '① 切向方程（布施定理）' },
  { level: 5, id: 'ch08-proof-radial-eq', matchText: '② 径向方程：为什么', shortLabel: '② 径向方程' },
  { level: 5, id: 'ch08-proof-thin-lens-integral', matchText: '③ 薄透镜积分', shortLabel: '③ 薄透镜积分' },
  { level: 3, id: 'ch08-demagnification-lagrange', matchText: '2.2 束斑缩倍与「捏小必炸角」守恒律', shortLabel: '2.2 缩倍与拉格朗日不变量' },
  { level: 4, id: 'ch08-2-2-similar-triangles', matchText: '① 两对相似三角形', shortLabel: '① 缩倍与张角锁定' },
  { level: 4, id: 'ch08-2-2-cascade-aperture', matchText: '② 两级级联缩倍与物镜光阑', shortLabel: '② 级联缩倍与光阑' },
  { level: 3, id: 'ch08-dof-derivation', matchText: '2.3 景深公式', shortLabel: '2.3 景深公式与三旋钮' },
  { level: 4, id: 'ch08-2-3-alpha-validity', matchText: '延伸补充：', shortLabel: '会聚半角适用范围' },
  { level: 3, id: 'ch08-wobble-derivation', matchText: '2.4 Wobble（焦点抖动）对中的完整几何推导', shortLabel: '2.4 Wobble 几何推导' },
  { level: 4, id: 'ch08-2-4-landing-coord', matchText: '① 建立坐标系，写出固定样品面上的精确落点', shortLabel: '① 样品面落点' },
  { level: 4, id: 'ch08-2-4-current-relation', matchText: '② 代入布施公式', shortLabel: '② 电流变化展开' },
  { level: 4, id: 'ch08-2-4-shift-vs-breathe', matchText: '③ 代入整束电子', shortLabel: '③ 平移与呼吸拆解' },
  { level: 4, id: 'ch08-2-4-sensitivity-check', matchText: '④ 标准虚拟 SEM 灵敏度验算', shortLabel: '④ 灵敏度验算' },
  { level: 4, id: 'ch08-2-4-wobble-faq', matchText: '延伸辨析：四个最容易绕晕的 Wobble 物理问题', shortLabel: 'Wobble 四问辨析' },
  { level: 3, id: 'ch08-module-2-summary', matchText: '模块二小结与向模块三的过渡', shortLabel: '模块二小结' },

  { level: 2, id: 'ch08-module-3', matchText: '模块三：三大几何与能量像差', shortLabel: '模块三 · 三大像差' },
  { level: 3, id: 'ch08-3-1-unified-view', matchText: '3.1 统一视角：一条方程，三次松绑', shortLabel: '3.1 统一视角' },
  { level: 3, id: 'ch08-chromatic-derivation', matchText: '3.2 色差（Chromatic Aberration）', shortLabel: '3.2 色差与 2× 纹波' },
  { level: 4, id: 'ch08-3-2-intuition', matchText: '① 物理直觉：电子也有“颜色”', shortLabel: '① 色差直觉' },
  { level: 4, id: 'ch08-3-2-ripple-factor', matchText: '② 从布施公式两行推出色差与电流纹波', shortLabel: '② 2× 纹波因子' },
  { level: 4, id: 'ch08-3-2-disc-diameter', matchText: '③ 从焦距展宽', shortLabel: '③ 模糊斑直径 dc' },
  { level: 4, id: 'ch08-3-2-engineering', matchText: '④ 两个真实工程落点：低压暴雷与 ppm 级稳流电源', shortLabel: '④ 低压与稳流电源' },
  { level: 3, id: 'ch08-spherical-derivation', matchText: '3.3 球差（Spherical Aberration）', shortLabel: '3.3 球差与四倍缩斑' },
  { level: 4, id: 'ch08-3-3-r3-intuition', matchText: '① 物理直觉：为什么离轴越远，多出来的第一项一定是', shortLabel: '① r³ 项直觉' },
  { level: 4, id: 'ch08-3-3-focal-advance', matchText: '② 从', shortLabel: '② 焦距提前量' },
  { level: 4, id: 'ch08-3-3-disc-of-least-confusion', matchText: '③ 高中导数零跳步精算', shortLabel: '③ 3/4 焦移四倍缩斑' },
  { level: 4, id: 'ch08-3-3-scherzer', matchText: '④ 舍尔策定理直觉', shortLabel: '④ 舍尔策定理与 α³' },
  { level: 3, id: 'ch08-astigmatism-derivation', matchText: '3.4 像散（Astigmatism）', shortLabel: '3.4 像散与消像散器' },
  { level: 4, id: 'ch08-3-4-90deg-flip', matchText: '① 物理直觉与两行解析式：为什么调焦时会突然转', shortLabel: '① 90° 焦线翻转' },
  { level: 4, id: 'ch08-3-4-octupole-stigmator', matchText: '② 八极消像散器：“以毒攻毒”的反向抵消', shortLabel: '② 八极消像散器' },
  { level: 3, id: 'ch08-module-3-summary', matchText: '3.5 模块三总账：三大像差同台数值 PK', shortLabel: '3.5 像差总账 PK' },

  { level: 2, id: 'ch08-module-4', matchText: '模块四：衍射极限与总束斑优化', shortLabel: '模块四 · 衍射与束斑' },
  { level: 3, id: 'ch08-debroglie-wavelength', matchText: '4.1 电子的波动性与德布罗意波长', shortLabel: '4.1 德布罗意波长' },
  { level: 4, id: 'ch08-4-1-wavelength-formula', matchText: '① 从加速电压', shortLabel: '① 波长公式' },
  { level: 4, id: 'ch08-4-1-scale-intuition', matchText: '② 三个需要建立的量级直觉', shortLabel: '② 量级直觉' },
  { level: 3, id: 'ch08-airy-diffraction', matchText: '4.2 小孔衍射与艾里斑', shortLabel: '4.2 小孔衍射与艾里斑' },
  { level: 4, id: 'ch08-4-2-smaller-aperture-larger-spot', matchText: '① 为什么光阑越小，束斑反而越大', shortLabel: '① 衍射束斑规律' },
  { level: 3, id: 'ch08-rss-optimization', matchText: '4.3 总束斑方均根（RSS）合成与 U 形最优张角推导', shortLabel: '4.3 RSS 与最优张角' },
  { level: 4, id: 'ch08-4-3-why-rss', matchText: '① 为什么总束斑是平方和开根号', shortLabel: '① RSS 合成原理' },
  { level: 4, id: 'ch08-4-3-u-curve-optimum', matchText: '② 先看低束流高分辨极限', shortLabel: '② U 形曲线极值' },
  { level: 4, id: 'ch08-4-3-10kv-vs-1kv', matchText: '③ 标准虚拟 SEM 数值实算：10 kV 与 1 kV', shortLabel: '③ 10 kV vs 1 kV 瓶颈' },
  { level: 3, id: 'ch08-rss-finite-current', matchText: '4.4 RSS 短板效应与有限束流下的最优点右移', shortLabel: '4.4 有限束流最优点右移' },
  { level: 4, id: 'ch08-4-4-bottleneck-law', matchText: '① RSS 的「抓大放小」铁律', shortLabel: '① 抓大放小铁律' },
  { level: 4, id: 'ch08-4-4-large-aperture-eds', matchText: '② 当需要大束流时（EDS / EBSD）', shortLabel: '② 大束流大光阑' },
  { level: 3, id: 'ch08-module-4-summary', matchText: '4.5 模块四小结与向模块五的过渡', shortLabel: '4.5 模块四小结' },

  { level: 2, id: 'ch08-module-5', matchText: '模块五：束流减速与电子光学选型', shortLabel: '模块五 · 减速与选型' },
  { level: 3, id: 'ch08-deceleration-kinematics', matchText: '5.1 束流减速的运动学推导', shortLabel: '5.1 电子斯涅尔定律' },
  { level: 4, id: 'ch08-5-1-landing-angle', matchText: '① 匀减速电场里的速度分解', shortLabel: '① 着陆张角放大' },
  { level: 4, id: 'ch08-5-1-diffraction-invariance', matchText: '② 揭秘反直觉问题：为什么', shortLabel: '② 衍射斑不变之谜' },
  { level: 4, id: 'ch08-5-1-lagrange-helmholtz', matchText: '③ 升级模块二守恒律：拉格朗日—亥姆霍兹不变量', shortLabel: '③ 拉格朗日—亥姆霍兹' },
  { level: 4, id: 'ch08-5-1-signal-splitting', matchText: '④ 附赠红利定量核对：倒飞信号电子的能量分流', shortLabel: '④ 信号电子分流' },
  { level: 3, id: 'ch08-deceleration-aberration-wd', matchText: '5.2 束减速对像差与 U 形曲线的定量改写', shortLabel: '5.2 减速像差与短 WD' },
  { level: 4, id: 'ch08-5-2-magnetic-reduction', matchText: '① 磁物镜的色差与球差都被压低了', shortLabel: '① 磁物镜像差压低' },
  { level: 4, id: 'ch08-5-2-electrostatic-cc', matchText: '② 减速间隙自身的静电色差', shortLabel: '② 减速间隙静电色差' },
  { level: 4, id: 'ch08-5-2-short-wd-numeric', matchText: '③ 标准虚拟 SEM 数值实算：为什么必须压短工作距离 WD', shortLabel: '③ 短 WD 数值实算' },
  { level: 3, id: 'ch08-deflector-selector-math', matchText: '5.3 三/四级电子偏转选孔的自由度方程组与厚板截断实算', shortLabel: '5.3 三/四级选孔推导' },
  { level: 4, id: 'ch08-5-3-dof-equations', matchText: '① 约束方程数 = 最少偏转级数', shortLabel: '① 自由度方程组' },
  { level: 4, id: 'ch08-5-3-thick-plate-clipping', matchText: '② 厚钼片斜穿截断的精确几何核算', shortLabel: '② 厚钼片斜穿截断' },
  { level: 3, id: 'ch08-summary-selection', matchText: '5.4 全篇收束：电子光学选型速查与五模块公式闭环', shortLabel: '5.4 选型速查与闭环' },
] as const;

export const CHAPTER_HEADINGS: Record<string, readonly ChapterHeadingSpec[]> = {
  '01-imaging-intuition': CH01_HEADINGS,
  '02-electron-source-and-gun': CH02_HEADINGS,
  '03-electromagnetic-lens-and-scan': CH03_HEADINGS,
  '04-aberrations-and-low-voltage': CH04_HEADINGS,
  '05-beam-sample-interaction-and-detectors': CH05_HEADINGS,
  '06-resolution-sampling-and-scan': CH06_HEADINGS,
  '07-vacuum-artifacts-and-automation': CH07_HEADINGS,
  '08-lens-mathematics': CH08_HEADINGS,
};

export interface ChapterDetailsSpec {
  id: string;
  summaryMatch: string;
  label: string;
}

export const CHAPTER_DETAILS_SPECS: Record<string, readonly ChapterDetailsSpec[]> = {
  '08-lens-mathematics': [
    {
      id: 'ch08-proof-oblique-incidence',
      summaryMatch: '柱坐标系下的严格证明',
      label: '附：柱坐标系下的严格证明（选读）',
    },
  ],
};

export const CH03_SIDEBAR_GROUPS: readonly SidebarGroup[] = [
  {
    id: 'lens-structure',
    label: '透镜结构',
    children: [
      { id: 'bare-coil-field', label: '线圈' },
      { id: 'yoke-and-pole-piece', label: '磁轭与极靴' },
      { id: 'flux-and-reluctance', label: '磁通与磁阻' },
    ],
  },
  {
    id: 'magnetic-focusing',
    label: '磁场聚焦',
    children: [
      { id: 'lens2', label: '单电子' },
      { id: 'lens3', label: '聚焦对照' },
      { id: 'paraxial-focus-lock', label: '近轴证明' },
    ],
  },
  {
    id: 'column-three-stages',
    label: '镜筒与光阑',
    children: [
      { id: 'condense', label: '两级聚光镜' },
      { id: 'aperture3d', label: '物镜光阑' },
      { id: 'wobble', label: 'Wobble 对中' },
      { id: 'sap', label: '偏转选孔' },
      { id: 'objective-lens', label: '物镜' },
    ],
  },
  {
    id: 'wd-and-diffraction',
    label: '工作距离与衍射',
    children: [
      { id: 'distance', label: '工作距离' },
      { id: 'diffraction-limit', label: '衍射极限' },
    ],
  },
  {
    id: 'scan-and-magnification',
    label: '扫描与倍率',
    children: [
      { id: 'raster', label: '光栅扫描' },
      { id: 'pivot', label: '双偏转' },
      { id: 'magnification-truth', label: '放大倍率' },
    ],
  },
] as const;

const CH02_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch02-work-function': [{id:'ch02-assembly-lab',label:'电子源装在枪的哪里？'}],
  'ch02-thermionic': [{id:'ch02-barrier-lab',label:'加热和电场各改变了什么？'}],
  'ch02-wehnelt-potential': [{id:'ch02-wehnelt-lab',label:'几百伏如何控制一万伏？'}],
  'ch02-feg-structure': [{id:'ch02-anodes-lab',label:'引出 4 kV，出枪只有 1 keV？'}],
  'ch02-why-small-crossover': [{id:'ch02-origin-lab',label:'透镜缩小的是哪一个点？'}],
  'ch02-three-limits': [{id:'ch02-compare-lab',label:'换一支枪，同一条缝还能看清吗？'}],
};
const CH01_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch01-wavelength-limit': [{id:'ch01-scale-lab',label:'从毫米到纳米'}],
  'ch01-measure-not-photograph': [{id:'ch01-room-lab',label:'用数字画一张图'}],
  'ch01-midair-crossing': [{id:'ch01-birth-lab',label:'一张 SEM 图像如何诞生'}],
  'ch01-contrast-origin': [{id:'ch01-relief-lab',label:'同高的两面坡'}],
  'ch01-magnification': [{id:'ch01-zoom-lab',label:'放大与看清'}],
};
const CH04_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch04-chromatic-aberration': [{ id: 'ch04-spot-lab', label: '轴上像差与束斑实验' }],
  'ch04-distortion': [{ id: 'ch04-offaxis-lab', label: '离轴彗差、场曲与畸变' }],
  'ch04-low-voltage-dilemma': [{ id: 'ch04-tradeoff-lab', label: '光阑与总束斑权衡' }],
  'ch04-beam-deceleration': [{ id: 'ch04-deceleration-lab', label: '低电压与束减速实验' }],
};
const CH07_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch07-differential-pumping': [{id:'ch07-vacuum-lab',label:'真空分区与束路'}],
  'ch07-charging': [{id:'ch07-charge-lab',label:'电荷与重访间隔'}],
  'ch07-specimen-drift': [{id:'ch07-motion-lab',label:'扫描时钟与位移'}],
  'ch07-beam-damage': [{id:'ch07-surface-lab',label:'曝光与表面变化'},{id:'ch07-diagnosis-lab',label:'图像故障诊断室'}],
};
const CH06_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch06-gate-snr': [{ id: 'ch06-resolution-lab', label: '暗缝与四道关卡' }],
  'ch06-sampling-states': [{ id: 'ch06-sampling-lab', label: '移动采样网格' }],
  'ch06-dcfi': [{ id: 'ch06-scan-lab', label: '扫描回放与配准' }],
  'ch06-practical-recipes': [{ id: 'ch06-budget-lab', label: '十秒曝光预算' }],
  'ch06-six-blur-fingerprints': [{ id: 'ch06-metrology-lab', label: '边缘与频谱测量' }],
};
const CH05_EXPERIMENTS: Record<string, readonly SidebarItem[]> = {
  'ch05-interaction-volume': [{ id: 'ch05-transport-lab', label: '电子轨迹与信号来源' }],
  'ch05-detectors': [{ id: 'ch05-chamber-lab', label: '样品室探测几何' }],
  'ch05-segmented-bse': [{ id: 'ch05-contrast-lab', label: '成分与形貌对照' }],
  'ch05-snr-four-times': [{ id: 'ch05-counting-lab', label: '电子计数与灰度' }],
};
export function getChapterSidebarGroups(slug: string): readonly SidebarGroup[] {
  if (slug === '03-electromagnetic-lens-and-scan') return CH03_SIDEBAR_GROUPS;
  const headings = CHAPTER_HEADINGS[slug] || [];
  const groups: SidebarGroup[] = [];
  let current: { id: string; label: string; children: SidebarItem[] } | null = null;

  for (const h of headings) {
    if (h.level === 2) {
      current = { id: h.id, label: h.shortLabel, children: [] };
      groups.push(current);
    } else if (h.level === 3 && current) {
      current.children.push({ id: h.id, label: h.shortLabel });
    }
    if (headings === CH02_HEADINGS && current) current.children.push(...(CH02_EXPERIMENTS[h.id] || []));
    if (headings === CH01_HEADINGS && current) current.children.push(...(CH01_EXPERIMENTS[h.id] || []));
    if (headings === CH04_HEADINGS && current) current.children.push(...(CH04_EXPERIMENTS[h.id] || []));
    if (headings === CH07_HEADINGS && current) current.children.push(...(CH07_EXPERIMENTS[h.id] || []));
    if (headings === CH06_HEADINGS && current) current.children.push(...(CH06_EXPERIMENTS[h.id] || []));
    if (headings === CH05_HEADINGS && current) current.children.push(...(CH05_EXPERIMENTS[h.id] || []));
  }
  return groups;
}

const CH03_TOC_EXTRAS: Record<string, readonly SidebarItem[]> = {
  'lens-structure': [{ id: 'lens0', label: '三维剖切与拆解' }],
  'flux-and-reluctance': [{ id: 'lens1', label: '轴上磁场探针' }],
  'magnetic-focusing': [
    { id: 'lens2', label: '单电子受力' },
    { id: 'lens3', label: '聚焦与球差' },
  ],
  'paraxial-focus-lock': [{ id: 'busch', label: '布施公式验算' }],
  'condenser-lens': [{ id: 'condense', label: '三维两级聚光镜' }],
  'objective-aperture': [
    { id: 'aperture3d', label: '三维物镜光阑与对中' },
    { id: 'wobble', label: 'Wobble 对中' },
    { id: 'sap', label: '三维三级与四级选孔' },
  ],
  'working-distance': [{ id: 'distance', label: '工作距离与景深' }],
  'xy-scan-coils': [{ id: 'raster', label: '光栅扫描' }],
  'dual-deflection': [{ id: 'pivot', label: '单偏转与双偏转' }],
};

export interface ChapterTocEntry {
  id: string;
  label: string;
  indent: boolean;
}

export function getChapterTocEntries(slug: string): ChapterTocEntry[] {
  const headings = CHAPTER_HEADINGS[slug] || [];
  const extras = headings === CH03_HEADINGS ? CH03_TOC_EXTRAS
    : headings === CH02_HEADINGS ? CH02_EXPERIMENTS
    : headings === CH01_HEADINGS ? CH01_EXPERIMENTS
    : headings === CH04_HEADINGS ? CH04_EXPERIMENTS
    : headings === CH05_HEADINGS ? CH05_EXPERIMENTS
    : headings === CH07_HEADINGS ? CH07_EXPERIMENTS
    : headings === CH06_HEADINGS ? CH06_EXPERIMENTS : {};
  return headings
    .filter((h) => h.level <= 3)
    .flatMap((h) => {
      const items: ChapterTocEntry[] = [{ id: h.id, label: h.shortLabel, indent: h.level === 3 }];
      for (const extra of extras[h.id] || []) {
        items.push({ id: extra.id, label: extra.label, indent: true });
      }
      return items;
    });
}
