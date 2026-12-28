# 第三篇 · 电磁透镜与扫描系统

[作者原稿](../03-电磁透镜与扫描系统.md) · [正式 MDX](../src/content/chapters/03-electromagnetic-lens-and-scan.mdx) · [镜筒复验与截图](CHAPTER_03_CHECKS.md) · [数学推导对照](CHAPTER_08.md#推导与实验)

## 正式工程

在仓库根目录运行 `npm run dev`，从首页进入第三篇或打开站点根下的 `chapters/03-electromagnetic-lens-and-scan/`。先按原文顺序读，再从整机反查同一部件。七个三维站共用 StageHub，五个二维图解释几何和时序。`4fccbca` 已有构建中有 30 个短语动作入口、27 张作者图和 7 张工作台降级图。

## 从整机到局部

首页点「放大镜筒」。沿光轴检查 C1 → 喷射光阑 → C2 → 双级对中 → 选孔机构 → 上下扫描 → 物镜区域的八极与极靴。机械五孔片、三级和四级电子选孔在同一位置替换。两级电子选孔仅用于实验对照。绘图中把孔和局部距离放大，计算仍使用各自的物理单位。

| 首页标签 | 正文落点 | 维护点 |
|---|---|---|
| C1、喷射光阑、C2 | `#condense` | [聚光模型](../src/physics/condenser-optics.ts) |
| 双级对中、五孔钼片 | `#aperture3d` | [光阑模型](../src/physics/aperture-optics.ts) |
| 三级、四级偏转选孔 | `?deflect=3#sap`、`?deflect=4#sap` | [电子选孔](../src/physics/deflector-selector.ts) |
| 上下扫描、物镜极靴 | `#pivot`、`#lens0` | [双偏转图](../src/experiments/ch03/figures/DualDeflectionFigure.svelte)、[透镜场景](../src/experiments/ch03/scenes/lens-scene.ts) |
| 八极消像散 | 第四篇 `?view=octupole#ch04-spot-lab` | [第四篇束斑站](../src/experiments/ch04/SpotLab.svelte) |

首页结构看[部件标签](../src/instrument/reference-column.ts)、[镜筒几何](../src/instrument/column-optics.ts)和[入口](../src/components/HomeExplorer.svelte)。进入实验后再用浏览器后退，检查首页构型。可分享的预设和实际恢复范围见[导航与状态](ARCHITECTURE.md#导航与状态)。

## 十二个观察任务

按正文次序核对。先用默认视角观察，再改变一个条件。每个站都要分清相机、显隐、示意动作和实际求解输入。

| 位置 | 做一次对照 | 判断依据 |
|---|---|---|
| `#lens0` 三维结构 | 旋转、剖切、拆解、复位，跟踪线圈、磁轭与极靴 | 光轴通孔连贯。单看线圈只改变显示，没有重求裸线圈磁场 |
| `#lens1` 磁场 | 在中心和两侧移动探针，反转电流 | 同位置比较场方向、符号和曲线。保留弱场与强场量级差 |
| `#lens2` 单电子 | 依原文看入口、中心、出口、离场，切双电子 | 同一时刻读受力、速度与俯视投影。留意近轴位置方位角的解释，见 SEM-04 |
| `#lens3` 聚焦 | 固定入射条件反转励磁，再改电压、观察面和截面标尺 | 旋向反转，最近轴位置应在数值精度内一致。未在追迹范围内找到焦点时不能读成零 |
| `#busch` 二维薄透镜 | 比较轴上场、场平方、积分与反向励磁 | 使用同一场表。薄透镜焦距从等效主面起算，三维最近轴坐标从极靴中面起算 |
| `#condense` 两级聚光 | 比较高分辨与大束流，锁焦后改变 C1、C2 | 两道光阑均参与截流。以同源角域计算接受比，屏幕射线条数只用于展示 |
| `#aperture3d` 机械光阑 | 切五档孔径，进对中模式，比较 Shift +23 和 +35 μm，Tilt 归零 | 对中模式固定直径 30 μm。区分束心通过与束边擦孔，厚孔截断另看选孔站 |
| `#wobble` 二维对中 | 摆动、对中、恢复偏心 | 固定十字与合成颗粒分开看。理想对中时平移分量消失，仍可能有离焦 |
| `#sap` 电子选孔 | 选外围 10 μm 孔，厚 120 μm，比较三级、四级。减薄后再看两级 | 三级完全截止时入口读数不适用，四级垂直穿孔。两级越轴后仍有倾角。避免把可见开口面积直接当电流 |
| `#distance` 二维工作距离 | WD 4 mm、孔径 30 μm，然后改变一项 | 允许模糊直径 50 nm 的示例，半角约 3.75 mrad，景深约 13.3 μm |
| `#raster` 二维扫描 | 单步经过行末，对照当前格、横纵驱动与灰度 | 24 × 16 教学采样，省略回扫耗时。完整时间预算见[第六篇](CHAPTER_06.md) |
| `#pivot` 二维双偏转 | 固定目标偏移切单、双偏转 | 对照孔面位置与支点。截断后的几何延长不能理解成实际通过的射线 |

## 改动从哪里开始

- **落点和原句**　改[转换脚本](../scripts/convert-chapter.mjs)内第三篇插入规则，检查[短语](../src/components/PhraseAction.astro)与[单电子并读](../src/components/SingleElectronNarrative.astro)。`npm run convert:ch03` 会重写本篇 MDX，先查差异再运行。
- **实验和导览**　查[工作台与读数](../src/experiments/ch03/workbench/)、[场景注册与绘图](../src/experiments/ch03/scenes/)、[二维图](../src/experiments/ch03/figures/)和[协调器](../src/stores/chapter-bridge.ts)。分别测原位展开后保留探索和借用短语导览后恢复原位状态，快速滚过相邻站点检查抢占。
- **场与轨迹**　先查[场表采样](../src/physics/lens-field.ts)和[射线](../src/physics/lens-ray.ts)，再看[生成与下游](ARCHITECTURE.md#计算与证据)。改场表要复核第四篇。改孔径或板厚要复核首页、读数和[降级图](../public/images/ch03/)。
- **复验**　运行 `npm run test -- lens-ray column-optics column-consistency`。按[镜筒记录](CHAPTER_03_CHECKS.md)复现 355 组对中、1,998 组选孔、35 组聚光，再按[验收](QUALITY.md#数值与工程复验)核对 196 组透镜基准。技术回归与实机标定分别报告。

## 历史样版

[独立 HTML](../第三篇-电磁透镜精修/index.html)、[当时的网格与模型说明](../第三篇-电磁透镜精修/阅读与模型说明.md)、[原文联动截图](../第三篇-电磁透镜精修/预览/原文联动.png)保留作对照。旧目录的 `publish.mjs`、`solve.cjs` 和 `physics.js` 只适用于独立版。旧维护说明可用 `git show 4fccbca:docs/CHAPTER_03.md` 查阅。当前站点以本页正式路径和 TypeScript 回归为准。

## 精修判断

**认知任务**　从部件装配进入磁场与运动，再沿束路分清成像、截流、归轴、消像散和扫描。这里是首批质量样板，整机部件见 [INS-02～09](INSTRUMENT.md#沿束路审查)。

- `lens0`、`lens1` 保留剖切和探针，减少同屏标签。`lens2`、`lens3` 保留并读和反向励磁。先用 [SCI-004](SCIENTIFIC_AUDIT.md#sci-004) 核实越轴角度，再决定导览表述。
- `condense`、`aperture3d`、`sap` 保留三种独立问题和已有反例。优先复查倾斜穿孔的截面方向、实际开口与投影关系。在同一参考面比较位置和倾角，显示放大绝不改变读数。
- `busch` 复用[路径 D](LEARNING_PATHS.md#路径-d)，避免新增重复计算器。`wobble` 和 `distance` 各保留一个可复现几何对照。`pivot` 解释支点，`raster` 解释逐行写入，精细时钟交给第六篇。

改动后回首页验证机械、三级、四级与八极入口。先前截止和越轴修复继续保留回归，后续视觉意见单独记录。
