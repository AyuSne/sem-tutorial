# 第八篇 · 电磁透镜完整数学推导

[原稿](../08-电磁透镜完整数学推导.md) · [出版工作稿](../src/content/chapters/08-lens-mathematics.mdx) · [标题与折叠锚点](../src/data/chapter-headings.ts) · [术语索引](../src/data/glossary.ts)

正式站路径为 `chapters/08-lens-mathematics/`。已有五个数学模块、目录、检索、折叠证明及跨章跳转。当前没有独立实验站。优先核实推导与已有实验的定义、参考面和可比条件。

## 推导与实验

表中锚点均相对第八篇。直链只表示有入口，数值一致性需要另证。第三篇链接见[二维图解](../src/experiments/ch03/figures/)和[工作台](../src/experiments/ch03/workbench/StationWorkbench.svelte)，第四篇见[实验页脚](../src/experiments/ch04/Lab.astro)。

| 推导位置 | 已有入口或关联 | 下次核对什么 |
|---|---|---|
| 模块一 · `#ch08-busch-formula` | 03 `#busch` 直达公式和证明，`#lens2`、`#lens3` 可对照追迹 | 同一场表和电流，区分轴上场平方积分、薄透镜等效主面焦距与从极靴中面量起的最近轴位置。旋向问题见 SEM-04 |
| 模块二 · `#ch08-demagnification-lagrange`、`#ch08-dof-derivation`、`#ch08-wobble-derivation` | 03 景深、Wobble 直达，聚光缩倍可通过术语定位。04 离轴站直达 2.4 | 对照物像距、孔径、半角、允许模糊直径和固定样品面。缩倍与截流的输入分开复算 |
| 模块三 · `#ch08-chromatic-derivation`、`#ch08-spherical-derivation`、`#ch08-astigmatism-derivation` | 04 束斑站直达三节。八极细节在 `#ch08-3-4-octupole-stigmator` | 区分励磁纹波、能量展宽、近轴焦面和最小弥散圆。核对主轴与磁极方位 |
| 模块四 · `#ch08-module-4`、`#ch08-rss-optimization` | 04 权衡站直达 RSS 与有限束流推导。06 使用束斑的后续成像结果 | [标量预算](../src/physics/aberration/optical-model.ts)的 0.61 λ/α、[二维 PSF](../src/physics/aberration/psf.ts) 的 FWHM 和 D50、图像边缘宽度要分别记录。见[作者裁决 A-08](BACKLOG.md#作者裁决) |
| 模块五 · `#ch08-module-5`、`#ch08-deceleration-kinematics` | 04 束减速站直达运动学与短 WD 推导，05 输运是下游模型 | 列出镜筒能量、负偏压幅值、荷电、着陆能量和实际采用的输运输入。复核[近零边界与跨章取值](BACKLOG.md#优先核实) |
| 5.3 · `#ch08-deflector-selector-math` | 术语索引可定位。03 `#sap` 提供构型对照 | 对齐孔位、板厚、斜率和参考面。按[选孔复验](CHAPTER_03_CHECKS.md)分别判断可见开口、越轴及归轴。开口面积比解释为电流比需要照明假设 |

第一篇逐点成像、第二篇源参数、第五篇探测、第六篇采样、第七篇环境效应各有独立模型。追溯时只传递定义兼容的量。第八篇的透镜推导不能为计数统计、探测效率或环境诊断提供整体验证。

## 折叠证明与返回

1. 在第三篇布施图先改变电流，记录原句、参数与滚动位置。点证明链接，目标应为 `#ch08-proof-busch-theorem`。另试新标签直达和站内搜索，核实各入口的来源记录。
2. 外层 `details` 为 `#ch08-proof-oblique-incidence`，内部依次为 `#ch08-proof-busch-theorem`、`#ch08-proof-radial-eq`、`#ch08-proof-thin-lens-integral`。每次从收起状态进入，检查自动展开、标题未被顶部遮挡和长公式横向阅读。关闭脚本时检查原生折叠是否可手动展开。
3. 对有来源记录的跳转，分别测试「返回原句」与浏览器后退，单独记录滚动、焦点、参数是否恢复。直接粘贴网址时不假设已有来源。

定位故障按[标题生成](../src/publishing/rehype-semantic-headings.ts) → [检索与证明提示](../src/components/GlobalSearchDialog.svelte) → [阅读外壳](../src/components/ChapterReaderShell.svelte) → [展开与恢复](../src/stores/reading-return.ts)排查。锚点调整需同时检查术语、来源链接、证明提示列表和构建结果。

## 复验记录

`4fccbca` 工作区已有构建经 `npm run verify:fidelity` 核对，本篇 82 个标题、1,586 个数学表达式（含 119 个块级公式）、18 张作者图、14 张表和 1 个折叠证明。带圈数字 ①、② 仍有 KaTeX 度量提示。上述数据只覆盖出版结构，浏览器操作、公式适用范围和推导正确性需分别验证。

## 精修判断

**认知任务**　为前七篇的结论提供假设、推导、量纲、可复算条件和反例。优先联动现有内核，保留无操作阅读、长公式与原生证明。

- 模块一和二先做[路径 D](LEARNING_PATHS.md#路径-d)。保留[转角反例](SCIENTIFIC_AUDIT.md#sci-004)，核对场积分、参考面和 Wobble 的线性条件。
- 模块三和四从 04 的实际参数进入，比较一项幂律、一个预算最优点和一幅非高斯 PSF。核对[作者裁决 A-08](BACKLOG.md#作者裁决)，避免复制一套公式内核。
- 模块五先与 03 截止、04 近零能量两组反例对照。公式的变量域和 UI 可达范围分别列出。验证一个正常输入与一个失效输入后再评估增加控件的收益。

本篇没有独立实验站。后续以查阅准确、复算可行和返回不丢现场判断增益。
