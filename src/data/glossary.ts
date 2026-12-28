// 首批类型化核心术语库（27 条核心概念，覆盖全书八篇主线与第八篇数学推导）。
// 主讲位置经人工审定并显式区分身份；所有 (slug, anchor) 与 insideDetails 均由自动化门禁校验真实 DOM。
import type { ColumnRegionId } from '../instrument/reference-column.ts';

export type TermTopic =
  'imaging' | 'source' | 'optics' | 'aberration' | 'interaction' | 'sampling' | 'vacuum' | 'math';

export const TERM_TOPIC_LABELS: Record<TermTopic, string> = {
  imaging: '成像原理',
  source: '电子源与电子枪',
  optics: '透镜、光阑与扫描',
  aberration: '像差与束流减速',
  interaction: '相互作用与探测',
  sampling: '分辨率与采样',
  vacuum: '真空与伪影',
  math: '核心数学推导',
};

export type TargetRole =
  | 'primary'
  | 'intuition'
  | 'principle'
  | 'derivation'
  | 'proof'
  | 'experiment'
  | 'impact'
  | 'instrument';

export const TARGET_ROLE_LABELS: Record<TargetRole, string> = {
  primary: '主讲',
  intuition: '直觉',
  principle: '原理',
  derivation: '推导',
  proof: '折叠证明',
  experiment: '实验',
  impact: '成像影响',
  instrument: '整机位置',
};

export interface TermTargetRef {
  chapterNumber: number;
  slug: string;
  anchor: string;
  label: string;
  role: TargetRole;
  insideDetails?: boolean;
}

export interface GlossaryTerm {
  id: string;
  zhName: string;
  enName: string;
  abbr: readonly string[];
  symbols: readonly string[];
  aliases: readonly string[];
  pinyin: string;
  topic: TermTopic;
  summary: string;
  primary: TermTargetRef;
  related: readonly TermTargetRef[];
  relatedTermIds: readonly string[];
  columnRegionId?: ColumnRegionId;
}

export const CORE_GLOSSARY: readonly GlossaryTerm[] = [
  {
    id: 'rose-cnr',
    zhName: 'Rose 判据与目标可见性',
    enName: 'Contrast-to-noise ratio',
    abbr: ['CNR', '罗斯判据', '对比噪声比'],
    pinyin: 'luo si pan ju',
    summary: '目标相对背景的可见性取决于反差、观察范围和噪声。',
    aliases: [],
    symbols: [],
    topic: 'sampling',
    primary: {
      slug: '06-resolution-sampling-and-scan',
      chapterNumber: 6,
      anchor: 'ch06-gate-snr',
      label: '第六篇 · Rose 判据与目标可见性',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-resolution-lab',
        label: '第六篇实验 · Rose 判据与目标可见性',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['dcfi-snr'],
  },
  {
    id: 'phase-correlation',
    zhName: '相位相关',
    enName: 'Phase correlation',
    abbr: ['图像配准', '亚像素配准'],
    pinyin: 'xiang wei xiang guan',
    summary: '用互功率谱相位估计帧间平移，弱纹理和周期结构可能产生歧义。',
    aliases: [],
    symbols: [],
    topic: 'sampling',
    primary: {
      slug: '06-resolution-sampling-and-scan',
      chapterNumber: 6,
      anchor: 'ch06-dcfi',
      label: '第六篇 · 相位相关',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-scan-lab',
        label: '第六篇实验 · 相位相关',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['dcfi-snr'],
  },
  {
    id: 'edge-width',
    zhName: '边缘锐度',
    enName: 'Edge spread function',
    abbr: ['ESF', '25%–75%', '边缘宽度'],
    pinyin: 'bian yuan rui du',
    summary: '以边缘灰度跨越指定比例所需的距离，测量指定方向的锐度。',
    aliases: [],
    symbols: [],
    topic: 'sampling',
    primary: {
      slug: '06-resolution-sampling-and-scan',
      chapterNumber: 6,
      anchor: 'ch06-resolution-measurement',
      label: '第六篇 · 边缘锐度',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-metrology-lab',
        label: '第六篇实验 · 边缘锐度',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['spot-size'],
  },
  {
    id: 'spatial-frequency',
    zhName: '空间频率与二维频谱',
    enName: 'Spatial frequency',
    abbr: ['FFT', '二维傅里叶变换', 'Nyquist', '奈奎斯特'],
    pinyin: 'kong jian pin lv',
    summary: '用单位长度内的周期数描述图像细节。频谱也包含噪声功率。',
    aliases: [],
    symbols: [],
    topic: 'sampling',
    primary: {
      slug: '06-resolution-sampling-and-scan',
      chapterNumber: 6,
      anchor: 'ch06-resolution-measurement',
      label: '第六篇 · 空间频率与二维频谱',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-metrology-lab',
        label: '第六篇实验 · 空间频率与二维频谱',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['hfw-empty-magnification'],
  },
  {
    id: 'characteristic-x-rays',
    zhName: '特征 X 射线与能谱',
    enName: 'Characteristic X-rays',
    abbr: ['EDS', 'EDX'],
    pinyin: 'te zheng x she xian',
    summary: '内壳层电离后跃迁产生特征谱线，激发阈值与吸收共同限制信号。',
    aliases: [],
    symbols: [],
    topic: 'interaction',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-eds-xrays',
      label: '第五篇 · 特征 X 射线与能谱',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-transport-lab',
        label: '第五篇实验 · 特征 X 射线与能谱',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['interaction-volume'],
  },
  {
    id: 'secondary-origin',
    zhName: '二次电子来源',
    enName: 'Secondary electron origins',
    abbr: ['SE1', 'SE2', 'SE3'],
    pinyin: 'er ci dian zi lai yuan',
    summary: '直接激发、背散射激发与腔壁杂散来源对应不同的空间贡献。',
    aliases: [],
    symbols: [],
    topic: 'interaction',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-secondary-electrons',
      label: '第五篇 · 二次电子来源',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-transport-lab',
        label: '第五篇实验 · 二次电子来源',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['secondary-electrons'],
  },
  {
    id: 'segmented-detector',
    zhName: '分瓣探测与加减法',
    enName: 'Segmented BSE',
    abbr: ['COMPO', 'TOPO'],
    pinyin: 'fen ban tan ce',
    summary: '对称探头的左右信号相加突出材质，差分突出方向性形貌。',
    aliases: [],
    symbols: [],
    topic: 'interaction',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-segmented-bse',
      label: '第五篇 · 分瓣探测与加减法',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-contrast-lab',
        label: '第五篇实验 · 分瓣探测与加减法',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['backscattered-electrons'],
  },
  {
    id: 'gray-clipping',
    zhName: '增益、偏置与灰度截断',
    enName: 'Gain and offset',
    abbr: ['Gain', 'Offset', '直方图', '截断'],
    pinyin: 'zeng yi pian zhi',
    summary: '灰度映射改变显示范围，越界截断会丢失局部强度差异。',
    aliases: [],
    symbols: [],
    topic: 'sampling',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-brightness-contrast',
      label: '第五篇 · 增益、偏置与灰度截断',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-counting-lab',
        label: '第五篇实验 · 增益、偏置与灰度截断',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['dcfi-snr'],
  },
  {
    id: 'wd',
    zhName: '工作距离',
    enName: 'Working Distance',
    abbr: ['WD'],
    symbols: ['WD'],
    aliases: ['工作距', '短工作距离', '长工作距离'],
    pinyin: 'gong zuo ju li',
    topic: 'optics',
    summary:
      '物镜下极靴底面到样品表面聚焦点的竖直距离；缩短 WD 可压低像差提分辨率，拉长 WD 可减小会聚半角以获得大景深。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'working-distance',
      label: '第三篇 · 工作距离（WD）三角权衡',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-deceleration-lab',
        label: '第四篇实验 · 短 WD 束减速间隙色差',
        role: 'experiment',
      },
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-chamber-lab',
        label: '第五篇实验 · 收集立体角',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'distance',
        label: '第三篇交互 · 工作距离与景深',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-dof-derivation',
        label: '第八篇 2.3 · 景深公式与三旋钮',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-deceleration-aberration-wd',
        label: '第八篇 5.2 · 束减速为何必须短 WD',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['depth-of-field', 'spherical-aberration', 'beam-deceleration'],
    columnRegionId: 'objective',
  },
  {
    id: 'wobble',
    zhName: '焦点摆动对中',
    enName: 'Focus Wobble',
    abbr: ['Wobble'],
    symbols: ['ΔI/I_0', 'Δr'],
    aliases: ['焦点摆动', '焦点抖动', '摆动对中', '光阑对中', '偏心检测'],
    pinyin: 'jiao dian bai dong dui zhong',
    topic: 'optics',
    summary:
      '周期性微调物镜励磁电流使焦距来回呼吸：束轴偏离物镜磁轴时画面横向摆动，精准归轴后画面仅在原地对称胀缩。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'objective-aperture',
      label: '第三篇 · 物镜光阑与电子对中',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'wobble',
        label: '第三篇交互 · Wobble 对中模拟',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'sap',
        label: '第三篇交互 · 三/四级偏转选孔与归轴',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-wobble-derivation',
        label: '第八篇 2.4 · Wobble 完整几何推导',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-proof-oblique-incidence',
        label: '第八篇 2.1 · 柱坐标系严格证明',
        role: 'proof',
        insideDetails: true,
      },
    ],
    relatedTermIds: ['objective-aperture', 'busch-formula'],
    columnRegionId: 'condenser-column',
  },
  {
    id: 'spherical-aberration',
    zhName: '球差',
    enName: 'Spherical Aberration',
    abbr: ['SA'],
    symbols: ['C_s', 'Cs', 'Cₛ', 'd_s', 'ds', 'α³'],
    aliases: ['球面像差', '最小弥散圆', '舍尔策定理', '外圈过度聚焦'],
    pinyin: 'qiu cha',
    topic: 'aberration',
    summary:
      '离轴越远极靴边缘磁场越强，外圈电子比近轴电子更早交汇，按 d_s = (1/2) C_s α³ 形成无法由常规轴对称磁透镜消除的最小弥散圆。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-spherical-aberration',
      label: '第四篇 · 球差成因与最小弥散圆',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-spot-lab',
        label: '第四篇实验 · 球差焦散与最小弥散圆',
        role: 'experiment',
      },
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-tradeoff-lab',
        label: '第四篇实验 · α³ 权衡曲线',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'paraxial-focus-lock',
        label: '第三篇 · 近轴线性聚焦与球差边界',
        role: 'intuition',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'lens3',
        label: '第三篇三维 · 聚焦与束斑截面观察',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-spherical-derivation',
        label: '第八篇 3.3 · 3/4 焦移四倍缩斑精算',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-rss-optimization',
        label: '第八篇 4.3 · RSS 总束斑最优张角',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['wd', 'diffraction-limit', 'spot-size', 'objective-aperture'],
    columnRegionId: 'objective',
  },
  {
    id: 'busch-formula',
    zhName: '布施公式与布施定理',
    enName: 'Busch Thin-Lens Formula & Theorem',
    abbr: ['Busch'],
    symbols: ['1/f', '∫B_z²dz', 'v_θ'],
    aliases: ['布施公式', '布施焦距公式', '布施薄透镜公式', '布施定理', '薄透镜焦距'],
    pinyin: 'bu shi gong shi',
    topic: 'math',
    summary:
      '描述轴对称薄磁透镜焦距 1/f ∝ (1/V₀)∫B_z²dz 与角动量守恒 v_θ = (er/2m)B_z 的电子光学基石，解释为何磁透镜恒为凸透镜。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'busch-derivation',
      label: '第三篇 · 布施薄透镜焦距公式',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'busch',
        label: '第三篇交互 · 轴上磁场平方与积分验算',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-busch-formula',
        label: '第八篇 1.4 · 布施公式完整推导',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-proof-busch-theorem',
        label: '第八篇 2.1 · 柱坐标系严格证明（布施定理）',
        role: 'proof',
        insideDetails: true,
      },
    ],
    relatedTermIds: ['larmor-rotation', 'wobble', 'chromatic-aberration'],
    columnRegionId: 'objective-math',
  },
  {
    id: 'larmor-rotation',
    zhName: '拉莫尔旋转',
    enName: 'Larmor Rotation',
    abbr: ['Larmor'],
    symbols: ['θ_L', 'v_θ'],
    aliases: ['图像旋转', '螺旋聚焦', '拉莫尔转角', '旋转制动'],
    pinyin: 'la mo er xuan zhuan',
    topic: 'optics',
    summary:
      '电子穿过磁透镜时先由入口径向场 B_r 加速旋转、再由出口反向 B_r 精确刹停，离开透镜时转速归零却留下与励磁成正比的净转角。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'larmor-and-hysteresis',
      label: '第三篇 · 拉莫尔旋转与磁滞',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'lens2',
        label: '第三篇三维 · 单电子进门转圈与出门刹停',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'lens3',
        label: '第三篇三维 · 正反励磁旋向对照',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-1-2-lorentz-relay',
        label: '第八篇 1.2 · 洛伦兹力两级接力推导',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['busch-formula', 'wd'],
    columnRegionId: 'condenser-column',
  },
  {
    id: 'spot-size',
    zhName: '束斑',
    enName: 'Spot Size / Probe Diameter',
    abbr: ['Spot', 'RSS'],
    symbols: ['d_total', 'd_g', 'd_0'],
    aliases: ['束斑尺寸', '束径', '总束斑', '探针直径', '聚光镜缩倍'],
    pinyin: 'shu ban',
    topic: 'optics',
    summary:
      '落在样品表面的电子束有效直径，由几何缩倍束斑、衍射、球差与色差按方均根（RSS）合成，直接决定画笔最细极限并与束流此消彼长。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'spot-current-noise',
      label: '第三篇 · 束斑、束流与噪点权衡',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-tradeoff-lab',
        label: '第四篇实验 · 总束斑 RSS 权衡',
        role: 'experiment',
      },
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-spot-lab',
        label: '第四篇实验 · 二维物理束斑 PSF',
        role: 'experiment',
      },
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-resolution-lab',
        label: '第六篇实验 · 四道关卡',
        role: 'experiment',
      },
      {
        chapterNumber: 1,
        slug: '01-imaging-intuition',
        anchor: 'ch01-resolution-factors',
        label: '第一篇 · 束斑作为分辨率第一关',
        role: 'intuition',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'condense',
        label: '第三篇三维 · 两级聚光镜缩倍实验',
        role: 'experiment',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-gate-spot',
        label: '第六篇 · 真实分辨率第一关',
        role: 'impact',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-demagnification-lagrange',
        label: '第八篇 2.2 · 束斑缩倍与拉格朗日不变量',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-rss-optimization',
        label: '第八篇 4.3 · RSS 合成与 U 形最优张角',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['spherical-aberration', 'diffraction-limit', 'crossover-brightness'],
    columnRegionId: 'condenser-column',
  },
  {
    id: 'depth-of-field',
    zhName: '景深',
    enName: 'Depth of Field',
    abbr: ['DoF', 'DOF'],
    symbols: ['DoF', 'd_允许/α'],
    aliases: ['焦深', '立体景深', '会聚半角'],
    pinyin: 'jing shen',
    topic: 'optics',
    summary:
      '样品表面上下起伏仍保持清晰成像的轴向范围，近似满足 DoF = d_允许 / α；缩小光阑或拉长工作距离可显著增大景深。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'depth-of-field',
      label: '第三篇 · 景深与会聚半角 α',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'distance',
        label: '第三篇交互 · 工作距离与景深同步演示',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'aperture3d',
        label: '第三篇三维 · 换小孔增大景深',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-dof-derivation',
        label: '第八篇 2.3 · 景深公式与 SEM 三旋钮',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['wd', 'objective-aperture'],
  },
  {
    id: 'secondary-electrons',
    zhName: '二次电子',
    enName: 'Secondary Electrons',
    abbr: ['SE', 'SE1', 'SE2', 'ET'],
    symbols: ['SE', 'SE1', 'SE2'],
    aliases: ['二次电子像', '形貌衬度', '边缘效应', 'ET 探测器', '镜筒内探测器', 'In-lens'],
    pinyin: 'er ci dian zi',
    topic: 'interaction',
    summary:
      '能量低于 50 eV 的浅表非弹性散射逃逸电子（逃逸深度仅数纳米），对尖端、斜坡和表面微观立体形貌高度敏感，是高分辨形貌成像主力。',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-secondary-electrons',
      label: '第五篇 · 二次电子（SE）与表面形貌',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-chamber-lab',
        label: '第五篇实验 · 收集方向',
        role: 'experiment',
      },
      {
        chapterNumber: 1,
        slug: '01-imaging-intuition',
        anchor: 'ch01-contrast-origin',
        label: '第一篇 · 明暗与立体感直觉',
        role: 'intuition',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-et-detector',
        label: '第五篇 · ET 侧装探测器',
        role: 'principle',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-inlens-detector',
        label: '第五篇 · 镜筒内探测器（In-lens）',
        role: 'principle',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-5-1-signal-splitting',
        label: '第八篇 5.1 · 减速场下倒飞信号电子分流',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['backscattered-electrons', 'interaction-volume'],
    columnRegionId: 'detectors',
  },
  {
    id: 'backscattered-electrons',
    zhName: '背散射电子',
    enName: 'Backscattered Electrons',
    abbr: ['BSE'],
    symbols: ['BSE', 'η', 'Z'],
    aliases: ['背散射', '原子序数衬度', '成分衬度', '分瓣 BSE'],
    pinyin: 'bei san she dian zi',
    topic: 'interaction',
    summary:
      '经原子核大角度弹性散射反弹出的高能电子，产额随原子序数 Z 单调递增，重元素更亮、轻元素更暗，自带成分分布对比。',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-backscattered-electrons',
      label: '第五篇 · 背散射电子（BSE）与原子序数衬度',
      role: 'primary',
    },
    related: [
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-contrast-lab',
        label: '第五篇实验 · 分瓣对照',
        role: 'experiment',
      },
      {
        chapterNumber: 1,
        slug: '01-imaging-intuition',
        anchor: 'ch01-contrast-origin',
        label: '第一篇 · 材质成分明暗差异直觉',
        role: 'intuition',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-elastic-vs-inelastic',
        label: '第五篇 · 弹性与非弹性散射',
        role: 'principle',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-segmented-bse',
        label: '第五篇 · 环状分瓣 BSE 探测器加减法',
        role: 'principle',
      },
    ],
    relatedTermIds: ['secondary-electrons', 'interaction-volume'],
    columnRegionId: 'detectors',
  },
  {
    id: 'chromatic-aberration',
    zhName: '色差',
    enName: 'Chromatic Aberration',
    abbr: ['CA'],
    symbols: ['C_c', 'Cc', 'd_c', 'ΔE/E_0'],
    aliases: ['能量展宽', '电流纹波', '低压色差'],
    pinyin: 'se cha',
    topic: 'aberration',
    summary:
      '不同速度（能量）电子或励磁电流波动导致焦点沿光轴前后拉散，满足 d_c = C_c (ΔE/E₀) α，是低电压下的头号分辨率瓶颈。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-chromatic-aberration',
      label: '第四篇 · 色差反直觉与低压暴雷',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-spot-lab',
        label: '第四篇实验 · 色差低压暴涨与 2× 纹波',
        role: 'experiment',
      },
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-deceleration-lab',
        label: '第四篇实验 · 束减速压低色差',
        role: 'experiment',
      },
      {
        chapterNumber: 2,
        slug: '02-electron-source-and-gun',
        anchor: 'ch02-three-limits',
        label: '第二篇 · 电子源能量展宽 ΔE 来源',
        role: 'principle',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-chromatic-derivation',
        label: '第八篇 3.2 · 2× 电流纹波与色差精算',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-deceleration-aberration-wd',
        label: '第八篇 5.2 · 束减速压低磁色差',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['beam-deceleration', 'busch-formula', 'crossover-brightness'],
    columnRegionId: 'objective',
  },
  {
    id: 'astigmatism',
    zhName: '像散',
    enName: 'Astigmatism',
    abbr: ['Stig'],
    symbols: ['d_a', 'Δf_a'],
    aliases: ['消像散器', '八极消像散器', '焦线翻转', '90°拉伸'],
    pinyin: 'xiang san',
    topic: 'aberration',
    summary:
      '极靴圆度误差或孔壁污染破坏磁场轴对称性，使正交两个方向焦距不等；过焦/欠焦时画面出现相互垂直的 90° 拉伸，可由八极消像散器实时调零。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-astigmatism',
      label: '第四篇 · 像散与实时调零',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-spot-lab',
        label: '第四篇实验 · 穿焦 90° 翻转与八极消像散',
        role: 'experiment',
      },
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-metrology-lab',
        label: '第六篇实验 · 穿焦与频谱',
        role: 'experiment',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-six-blur-fingerprints',
        label: '第六篇 · 30 秒一眼辨像散指纹',
        role: 'impact',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-astigmatism-derivation',
        label: '第八篇 3.4 · 90° 焦线翻转与八极消像散器',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['spherical-aberration', 'objective-aperture'],
    columnRegionId: 'objective',
  },
  {
    id: 'diffraction-limit',
    zhName: '衍射极限与艾里斑',
    enName: 'Diffraction Limit & Airy Disk',
    abbr: ['Airy'],
    symbols: ['d_d', 'λ', '0.61λ/α'],
    aliases: ['衍射极限', '艾里斑', '德布罗意波长', '小孔衍射'],
    pinyin: 'yan she ji xian',
    topic: 'optics',
    summary:
      '电子具有德布罗意波动性，穿过过小物镜光阑时会发生夫琅禾费衍射形成艾里斑 d_d ≈ 0.61 λ / α，与球差共同构成 U 形最优张角。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'diffraction-limit',
      label: '第三篇 · 为何光阑不能无限缩小',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-tradeoff-lab',
        label: '第四篇实验 · 衍射左壁与 U 形优化',
        role: 'experiment',
      },
      {
        chapterNumber: 1,
        slug: '01-imaging-intuition',
        anchor: 'ch01-wavelength-limit',
        label: '第一篇 · 光波波长极限与电子波优势',
        role: 'intuition',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-debroglie-wavelength',
        label: '第八篇 4.1 · 德布罗意波长推导',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-airy-diffraction',
        label: '第八篇 4.2 · 艾里斑与 0.61 口径说明',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['spherical-aberration', 'spot-size', 'objective-aperture'],
  },
  {
    id: 'objective-aperture',
    zhName: '物镜光阑',
    enName: 'Objective Aperture',
    abbr: ['OA', 'SAP'],
    symbols: ['α', 'R_光阑'],
    aliases: ['光阑', '喷射光阑', '偏转选孔', '三级偏转', '四级偏转', '加热自清洁光阑'],
    pinyin: 'wu jing guang lan',
    topic: 'optics',
    summary:
      '带有 10–120 μm 多档微孔的钼片硬筛，截断外围高球差电子并决定最终会聚半角 α、束流与景深；现代设备支持电子偏转选孔。',
    primary: {
      chapterNumber: 3,
      slug: '03-electromagnetic-lens-and-scan',
      anchor: 'objective-aperture',
      label: '第三篇 · 物镜光阑与电子对中',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-tradeoff-lab',
        label: '第四篇实验 · 光阑与束流权衡寻优',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'aperture3d',
        label: '第三篇三维 · 五孔光阑与双级对中',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'sap',
        label: '第三篇三维 · 三级与四级偏转选孔',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-deflector-selector-math',
        label: '第八篇 5.3 · 自由度方程组与厚板截断',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['wobble', 'depth-of-field', 'diffraction-limit'],
    columnRegionId: 'condenser-column',
  },
  {
    id: 'beam-deceleration',
    zhName: '束流减速模式',
    enName: 'Beam Deceleration / Gentle Beam',
    abbr: ['BD', 'GB'],
    symbols: ['E_L', 'V_0', 'R'],
    aliases: ['束减速', '着陆能量', '低电压破局', '样品负偏压', '电子斯涅尔定律'],
    pinyin: 'shu liu jian su',
    topic: 'aberration',
    summary:
      '让电子在镜筒内保持高能量避开色差，临近样品前再由样品负偏压急刹车降至低着陆能量，同时把磁物镜球差与色差压低 R^(3/2) 倍。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-beam-deceleration',
      label: '第四篇 · 束减速模式与三条红线',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-deceleration-lab',
        label: '第四篇实验 · 镜筒高压与样品偏压减速',
        role: 'experiment',
      },
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-low-voltage-dilemma',
        label: '第四篇 · 低电压账单为何两难',
        role: 'impact',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-deceleration-kinematics',
        label: '第八篇 5.1 · 电子斯涅尔定律与不变量',
        role: 'derivation',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-deceleration-aberration-wd',
        label: '第八篇 5.2 · 减速像差与短 WD 实算',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['chromatic-aberration', 'wd', 'charging-artifacts'],
    columnRegionId: 'objective',
  },
  {
    id: 'interaction-volume',
    zhName: '相互作用区',
    enName: 'Interaction Volume',
    abbr: ['IV'],
    symbols: ['E_0', 'Z'],
    aliases: ['梨形相互作用区', '水滴作用区', '信号逃逸深度', '弹性散射', '非弹性散射'],
    pinyin: 'xiang hu zuo yong qu',
    topic: 'interaction',
    summary:
      '入射电子进入样品经多次散射形成的梨形/水滴状扩散区，尺度随加速电压增大、随样品原子序数减小，直接制约不同信号的真实空间分辨率。',
    primary: {
      chapterNumber: 5,
      slug: '05-beam-sample-interaction-and-detectors',
      anchor: 'ch05-interaction-volume',
      label: '第五篇 · 梨形相互作用区与信号来源',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-resolution-lab',
        label: '第六篇实验 · 信号扩散',
        role: 'experiment',
      },
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-transport-lab',
        label: '第五篇实验 · 轨迹统计',
        role: 'experiment',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-elastic-vs-inelastic',
        label: '第五篇 · 弹性与非弹性散射',
        role: 'principle',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-gate-escape',
        label: '第六篇 · 分辨率第二关：信号逃逸范围',
        role: 'impact',
      },
    ],
    relatedTermIds: ['secondary-electrons', 'backscattered-electrons', 'beam-deceleration'],
    columnRegionId: 'detectors',
  },
  {
    id: 'hfw-empty-magnification',
    zhName: '视场宽度与空放大',
    enName: 'HFW & Empty Magnification',
    abbr: ['HFW'],
    symbols: ['HFW'],
    aliases: ['视场宽度', '空放大', '欠采样', '黄金匹配', '奈奎斯特采样', '放大倍率'],
    pinyin: 'shi chang kuan du yu kong fang da',
    topic: 'sampling',
    summary:
      '水平视场宽度（HFW）除以横向像素数决定单像素物理尺寸；像素远小于束斑或信号逃逸尺度时再继续放大仅把糊点拉大，称空放大。',
    primary: {
      chapterNumber: 6,
      slug: '06-resolution-sampling-and-scan',
      anchor: 'ch06-hfw-and-sampling',
      label: '第六篇 · HFW、像素尺寸与空放大陷阱',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-sampling-lab',
        label: '第六篇实验 · 网格相位',
        role: 'experiment',
      },
      {
        chapterNumber: 1,
        slug: '01-imaging-intuition',
        anchor: 'ch01-magnification',
        label: '第一篇 · 放大与分辨率的本质区别',
        role: 'intuition',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'magnification-truth',
        label: '第三篇 · SEM 缩小扫描幅度的放大真相',
        role: 'principle',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-sampling-states',
        label: '第六篇 · 欠采样、黄金匹配与空放大',
        role: 'impact',
      },
    ],
    relatedTermIds: ['spot-size', 'dcfi-snr'],
    columnRegionId: 'stage',
  },
  {
    id: 'dcfi-snr',
    zhName: '驻留时间、信噪比与 DCFI',
    enName: 'Dwell Time, SNR & DCFI',
    abbr: ['SNR', 'DCFI'],
    symbols: ['SNR', '√N'],
    aliases: ['漂移校正帧积分', '帧平均', '线平均', '慢扫', '驻留时间', 'Rose 判据'],
    pinyin: 'zhu liu shi jian xin zao bi',
    topic: 'sampling',
    summary:
      '电子计数服从泊松统计，信噪比按 √N 提升（噪点减半需 4 倍采集时间）；DCFI 通过多帧快扫配准叠加，兼得高信噪比与抗漂移抗荷电。',
    primary: {
      chapterNumber: 6,
      slug: '06-resolution-sampling-and-scan',
      anchor: 'ch06-scan-integration',
      label: '第六篇 · 驻留时间、帧平均与 DCFI',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-scan-lab',
        label: '第六篇实验 · 位移配准',
        role: 'experiment',
      },
      {
        slug: '05-beam-sample-interaction-and-detectors',
        chapterNumber: 5,
        anchor: 'ch05-counting-lab',
        label: '第五篇实验 · 驻留四倍',
        role: 'experiment',
      },
      {
        chapterNumber: 5,
        slug: '05-beam-sample-interaction-and-detectors',
        anchor: 'ch05-snr-four-times',
        label: '第五篇 · 为何噪点减半时间要拉长 4 倍',
        role: 'principle',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-dcfi',
        label: '第六篇 · DCFI 漂移校正帧积分',
        role: 'impact',
      },
      {
        chapterNumber: 7,
        slug: '07-vacuum-artifacts-and-automation',
        anchor: 'ch07-specimen-drift',
        label: '第七篇 · 样品漂移成因与对策',
        role: 'impact',
      },
    ],
    relatedTermIds: ['hfw-empty-magnification', 'charging-artifacts'],
    columnRegionId: 'stage',
  },
  {
    id: 'charging-artifacts',
    zhName: '荷电效应',
    enName: 'Charging Artifact',
    abbr: ['Charging'],
    symbols: ['E_2'],
    aliases: ['荷电', '充电伪影', '绝缘样品', '亮斑条纹', '真空伪影'],
    pinyin: 'he dian xiao ying',
    topic: 'vacuum',
    summary:
      '绝缘样品入射电子数与逃逸电子数失衡而在表面积聚静电荷，导致异常亮白、扫描线漂移扭曲甚至反射入射束，可通过低电压、快扫叠加或镀膜缓解。',
    primary: {
      chapterNumber: 7,
      slug: '07-vacuum-artifacts-and-automation',
      anchor: 'ch07-charging',
      label: '第七篇 · 荷电效应成因与解法',
      role: 'primary',
    },
    related: [
      {
        slug: '06-resolution-sampling-and-scan',
        chapterNumber: 6,
        anchor: 'ch06-budget-lab',
        label: '第六篇实验 · 暴露条件',
        role: 'experiment',
      },
      {
        chapterNumber: 7,
        slug: '07-vacuum-artifacts-and-automation',
        anchor: 'ch07-vacuum-system',
        label: '第七篇 · 真空系统与差分抽气',
        role: 'principle',
      },
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-low-voltage-dilemma',
        label: '第四篇 · 低电压电荷平衡窗口',
        role: 'impact',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-practical-recipes',
        label: '第六篇 · 易荷电样品扫描参数配方',
        role: 'impact',
      },
    ],
    relatedTermIds: ['beam-deceleration', 'dcfi-snr'],
    columnRegionId: 'vacuum',
  },
  {
    id: 'crossover-brightness',
    zhName: '交叉点与约化亮度',
    enName: 'Crossover & Reduced Brightness',
    abbr: ['FEG', 'Schottky'],
    symbols: ['B_r', 'β', 'ΔE'],
    aliases: ['交叉点', '约化亮度', '亮度守恒', '肖特基', '冷场发射', '热电子发射', '拉格朗日不变量'],
    pinyin: 'jiao cha dian yu yue hua liang du',
    topic: 'source',
    summary:
      '电子枪形成的第一处最细束腰（虚源/交叉点）及其单位面积单位立体角束流密度，受亮度守恒约束，决定整台镜筒高分辨与大束流上限。',
    primary: {
      chapterNumber: 2,
      slug: '02-electron-source-and-gun',
      anchor: 'ch02-crossover-and-limits',
      label: '第二篇 · 交叉点与电子源三大底层约束',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 2,
        slug: '02-electron-source-and-gun',
        anchor: 'ch02-source-comparison',
        label: '第二篇 · 四种常见电子源对比',
        role: 'principle',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'condense',
        label: '第三篇三维 · 从交叉点 d₁ 到聚光镜缩倍',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-demagnification-lagrange',
        label: '第八篇 2.2 · 拉格朗日不变量推导',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['spot-size', 'chromatic-aberration'],
    columnRegionId: 'gun',
  },
  {
    id: 'coma',
    zhName: '彗差',
    enName: 'Coma',
    abbr: ['Coma'],
    symbols: ['B_c'],
    aliases: ['彗形像差', '单边拖尾', '斜入射像差', '小彗星'],
    pinyin: 'hui cha',
    topic: 'aberration',
    summary:
      '电子束斜穿或偏心穿过圆对称物镜磁场时，不同半径光阑环在像面依次向同侧偏心放大，叠加成带单边小尾巴的不对称彗星斑。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-coma',
      label: '第四篇 · 彗差成因与单边拖尾',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-offaxis-lab',
        label: '第四篇实验 · 彗差同心环与对中归零',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'wobble',
        label: '第三篇交互 · 光阑对中消除轴上偏心',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-wobble-derivation',
        label: '第八篇 2.4 · 纯倾角斜入射与彗差',
        role: 'derivation',
      },
    ],
    relatedTermIds: ['astigmatism', 'wobble', 'spherical-aberration'],
    columnRegionId: 'objective',
  },
  {
    id: 'field-curvature',
    zhName: '场曲与动态聚焦',
    enName: 'Field Curvature & Dynamic Focus',
    abbr: ['DF'],
    symbols: ['x²+y²', 'y tan θ'],
    aliases: ['场曲', '动态聚焦', '佩兹瓦尔曲面', '四角发虚', '辅助聚焦线圈'],
    pinyin: 'chang qu yu dong tai ju jiao',
    topic: 'aberration',
    summary:
      '低倍大视野边缘因斜穿物镜磁场路程更长而提前聚焦，使最佳像面翘成碗状；低电感辅助聚焦线圈随扫描坐标实时补偿以拉平像面。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-field-curvature',
      label: '第四篇 · 场曲成因与动态聚焦',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-offaxis-lab',
        label: '第四篇实验 · 佩兹瓦尔碗面与动态聚焦',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['coma', 'distortion', 'depth-of-field'],
    columnRegionId: 'objective',
  },
  {
    id: 'distortion',
    zhName: '畸变',
    enName: 'Distortion',
    abbr: ['Pincushion', 'Barrel'],
    symbols: ['k_3', 'k_sp'],
    aliases: ['枕形畸变', '桶形畸变', '螺旋畸变', 'S畸变', '几何歪斜', '网格标定'],
    pinyin: 'ji bian',
    topic: 'aberration',
    summary:
      '边缘局部扫描偏转比例与拉莫尔转角发生非线性偏差，不把束斑变糊，但会把方正网格扭曲为枕形、桶形或螺旋形，影响 CD 测量与拼图。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-distortion',
      label: '第四篇 · 枕形、桶形与螺旋畸变',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-offaxis-lab',
        label: '第四篇实验 · 硅光栅畸变与局部锐度对照',
        role: 'experiment',
      },
      {
        chapterNumber: 3,
        slug: '03-electromagnetic-lens-and-scan',
        anchor: 'larmor-and-hysteresis',
        label: '第三篇 · 拉莫尔旋转角来源',
        role: 'principle',
      },
    ],
    relatedTermIds: ['larmor-rotation', 'field-curvature'],
    columnRegionId: 'objective',
  },
  {
    id: 'stigmator',
    zhName: '八极消像散器',
    enName: 'Octupole Stigmator',
    abbr: ['Stig X', 'Stig Y'],
    symbols: ['45°'],
    aliases: ['消像散器', '四极场', '消像散', '像散校正'],
    pinyin: 'ba ji xiao xiang san qi',
    topic: 'aberration',
    summary:
      '由两组相位差 45° 的磁四极子（8 个微型电磁铁）组成，通过线性叠加任意方位挤压/拉伸力实时抵消像散，磁极方位与受力主轴天然相差 45°。',
    primary: {
      chapterNumber: 4,
      slug: '04-aberrations-and-low-voltage',
      anchor: 'ch04-astigmatism',
      label: '第四篇 · 八极消像散器原理',
      role: 'primary',
    },
    related: [
      {
        chapterNumber: 4,
        slug: '04-aberrations-and-low-voltage',
        anchor: 'ch04-spot-lab',
        label: '第四篇实验 · 俯视八极磁极与动手消像散',
        role: 'experiment',
      },
      {
        chapterNumber: 8,
        slug: '08-lens-mathematics',
        anchor: 'ch08-astigmatism-derivation',
        label: '第八篇 3.4 · 磁四极子 45° 受力推导',
        role: 'derivation',
      },
      {
        chapterNumber: 6,
        slug: '06-resolution-sampling-and-scan',
        anchor: 'ch06-metrology-lab',
        label: '第六篇实验 · 像散画面指纹识别',
        role: 'experiment',
      },
    ],
    relatedTermIds: ['astigmatism', 'spherical-aberration'],
    columnRegionId: 'objective',
  },
] as const;

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  ₛ: 's',
  ₐ: 'a',
  ₑ: 'e',
  ₒ: 'o',
  ₓ: 'x',
  '²': '2',
  '³': '3',
};

// 归一化查询词：全角转半角、上下标转普通字符、统一小写并折叠空白与下划线
export function normalizeTermKey(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/[₀-₉ₛₐₑₒₓ²³]/g, (ch) => SUBSCRIPT_MAP[ch] || ch)
    .toLowerCase()
    .replace(/[_\s-]+/g, '')
    .trim();
}

export interface GlossaryMatch {
  term: GlossaryTerm;
  score: number;
  matchedBy: 'exact' | 'prefix' | 'alias' | 'summary';
}

export function searchGlossaryTerms(rawQuery: string, limit = 8): GlossaryMatch[] {
  const q = rawQuery.trim();
  if (!q) return [];
  const norm = normalizeTermKey(q);
  if (!norm) return [];

  const scored: GlossaryMatch[] = [];

  for (const term of CORE_GLOSSARY) {
    const zhNorm = normalizeTermKey(term.zhName);
    const enNorm = normalizeTermKey(term.enName);
    const pinyinNorm = normalizeTermKey(term.pinyin);
    const abbrNorms = term.abbr.map(normalizeTermKey);
    const symbolNorms = term.symbols.map(normalizeTermKey);
    const aliasNorms = term.aliases.map(normalizeTermKey);

    let score = 0;
    let matchedBy: GlossaryMatch['matchedBy'] = 'summary';

    if (zhNorm === norm || enNorm === norm || abbrNorms.includes(norm) || symbolNorms.includes(norm)) {
      score = 100;
      matchedBy = 'exact';
    } else if (aliasNorms.includes(norm)) {
      score = 92;
      matchedBy = 'exact';
    } else if (
      zhNorm.startsWith(norm) ||
      enNorm.startsWith(norm) ||
      abbrNorms.some((a) => a.startsWith(norm)) ||
      symbolNorms.some((s) => s.startsWith(norm)) ||
      pinyinNorm.startsWith(norm)
    ) {
      score = 78;
      matchedBy = 'prefix';
    } else if (
      zhNorm.includes(norm) ||
      enNorm.includes(norm) ||
      abbrNorms.some((a) => a.includes(norm)) ||
      symbolNorms.some((s) => s.includes(norm)) ||
      aliasNorms.some((a) => a.includes(norm)) ||
      pinyinNorm.includes(norm)
    ) {
      score = 60;
      matchedBy = 'alias';
    } else if (normalizeTermKey(term.summary).includes(norm)) {
      score = 32;
      matchedBy = 'summary';
    }

    if (score > 0) {
      scored.push({ term, score, matchedBy });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.term.pinyin.localeCompare(b.term.pinyin));
  return scored.slice(0, limit);
}

export function getTermById(id: string): GlossaryTerm | undefined {
  return CORE_GLOSSARY.find((t) => t.id === id);
}
