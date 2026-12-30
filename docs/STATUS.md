# 全书状态与能力索引

第二篇第二站 [表面发射四景](CHAPTER_02_CHECKS.md#表面发射四景) 支持功函数、热发射、肖特基降垒与冷场隧穿对照。两球等势移到原句「尖端电场增强」。

第五篇第一站新增[三维沉积切片](CHAPTER_05_CHECKS.md#三维沉积切片)。在「细脖子＋大肚子」处进入，切换表层和内部，再回统计剖面比较信号。

第四篇第一站可从第二节八处原句进入[像散与八极校正](CHAPTER_04_CHECKS.md#像散与八极校正)，穿焦看同一组颗粒，比较单路和双路补偿。另有[球差与色差导览](CHAPTER_04_CHECKS.md#球差与色差导览)。可从第二节原句打开半剖物镜，标出入射环或能量组，在样品面同步看几何焦差、束斑和双圆盘剖面。综合调节与磁场追迹仍在同站。

第三篇第五节的[扫描线圈与支点](CHAPTER_03_CHECKS.md#扫描线圈与支点)支持从二维光栅带当前格进入三维。在同一站切到[放大倍率与空放大](CHAPTER_03_CHECKS.md#放大倍率与空放大)，可改变扫描范围，再保持倍率比较两档束斑。第三节已有[两级成像、五孔条与圆柱孔半剖近景](CHAPTER_03_CHECKS.md#后半篇局部观察)。原文短语可临时展开三站，关闭恢复阅读位置和原站现场。

电子枪新增[空间电场、表面发射与跨尺度行程](CHAPTER_02_CHECKS.md#空间电场与表面发射)，首页与第二篇共用。整机支持[同角度外观与剖面、电子行程](CHAPTER_02_CHECKS.md#外观及电子行程)。热枪比较通过与折返，场发射两例比较同一引出条件下的加速和减速。另有[九处束路定位与电子枪双视图](CHAPTER_02_CHECKS.md#整机与电子枪审片)，与第二篇共用装配，未增加正文实验数。第七篇真空预设与剖面已定向复查。

本页含[样品室剖面、动态读出与视觉复验](CHAMBER_CHECKS.md)、[样品室与四瓣复验](CHAPTER_05_CHECKS.md#四瓣与样品室复验)、`4fccbca` 镜筒与 `eb7d558` 后的[低能链复验](CHAPTER_04_CHECKS.md#低能链复验)。它给出查找能力和验收证据的入口。最新会话见 [HANDOFF](HANDOFF.md)，未解决的问题按编号见 [BACKLOG](BACKLOG.md)。查新变化可运行 `git diff --stat 4fccbca HEAD`，另查未提交改动。

## 八篇与实验索引

打开 [章节目录数据](../src/data/catalog.ts) 可得到固定路由。正式路径为站点根下的 `chapters/<slug>/`，下表每个 MDX 文件名去掉扩展名就是 slug。除第三、八篇外，站名简写按 `#chNN-站名-lab` 展开，例如 `#ch05-contrast-lab`。第三篇直接加 `#`。按构建 HTML 核对，前七篇共 41 个交互位置，含第三篇 8 个三维站与 4 个独立二维图。数量只描述覆盖面。

| 章节档案 | 正式 MDX 与入口 | 从哪里开始复核 |
|---|---|---|
| [01 成像直觉](CHAPTER_01.md) | [正文](../src/content/chapters/01-imaging-intuition.mdx) · `scale room birth relief zoom` | [五站](../src/experiments/ch01/) · [像素时序](../src/physics/imaging/pixel.ts) · [复验](CHAPTER_01_CHECKS.md) |
| [02 电子源](CHAPTER_02.md) | [正文](../src/content/chapters/02-electron-source-and-gun.mdx) · `assembly barrier wehnelt anodes origin compare` | [六站](../src/experiments/ch02/) · [发射](../src/physics/emission.ts) · [枪体](../src/physics/gun.ts) · [复验](CHAPTER_02_CHECKS.md) |
| [03 电磁透镜与扫描](CHAPTER_03.md) | [正文](../src/content/chapters/03-electromagnetic-lens-and-scan.mdx) · `lens0 lens1 lens2 lens3 condense aperture3d sap pivot` · `busch distance wobble raster` | [工作台与图解](../src/experiments/ch03/) · [整机](../src/instrument/) · [镜筒复验](CHAPTER_03_CHECKS.md) |
| [04 像差与低电压](CHAPTER_04.md) | [正文](../src/content/chapters/04-aberrations-and-low-voltage.mdx) · `spot offaxis tradeoff deceleration` | [四站](../src/experiments/ch04/) · [像差内核](../src/physics/aberration/) · [复验](CHAPTER_04_CHECKS.md) |
| [05 相互作用与探测](CHAPTER_05.md) | [正文](../src/content/chapters/05-beam-sample-interaction-and-detectors.mdx) · `transport chamber contrast counting` | [四站](../src/experiments/ch05/) · [输运](../src/physics/electron-transport/) · [四瓣响应](../src/physics/segmented-bse.ts) · [复验](CHAPTER_05_CHECKS.md) |
| [06 采样与测量](CHAPTER_06.md) | [正文](../src/content/chapters/06-resolution-sampling-and-scan.mdx) · `resolution sampling scan budget metrology` | [五站](../src/experiments/ch06/) · [成像内核](../src/physics/imaging/) · [复验](CHAPTER_06_CHECKS.md) |
| [07 真空与常见伪影](CHAPTER_07.md) | [正文](../src/content/chapters/07-vacuum-artifacts-and-automation.mdx) · `vacuum charge motion surface diagnosis` | [五站](../src/experiments/ch07/) · [环境模型](../src/physics/environment/) · [复验](CHAPTER_07_CHECKS.md) |
| [08 数学推导](CHAPTER_08.md) | [正文](../src/content/chapters/08-lens-mathematics.mdx) · 五个模块、折叠证明、跨章定位 | [语义锚点](../src/data/chapter-headings.ts) · [证明与模型对照](CHAPTER_08.md#推导与实验) |

## 从学习问题选路径

[整机构型](INSTRUMENT.md)可查 14 组部件，[探索路径](LEARNING_PATHS.md)列出逐段验证动作和边界。各篇档案的「精修判断」保留取舍与待测反例。

| 读者问题 | 已可观察 | 容易误读的边界 |
|---|---|---|
| 一颗电子怎样到达样品 | 02 枪与源 → 03 聚光、光阑与偏转 → 04 束斑 → 05 输运及收集 | 各站可依次观察。单电子、加权射线、统计粒子切换时，身份和概率含义改变。尚未实现全链同粒子追迹 |
| 一个像素从哪里来 | 01 逐点成像 → 05 样品与计数 → 06 采样和时间序列 | 先对准同一样品、位置、通道和种子。期望、观测与灰度分开，参数传递只覆盖部分站点 |
| 图像为什么变差 | 06 测量 → 04 像差及束斑，06 扫描 → 07 环境与诊断 | 可比较候选成因。改善前后须控制剂量、采样与样品，不能用显示拉伸充当分辨率提高 |
| 如何验证一条规律 | 03 薄透镜图 → 08 推导与证明，手动对照 03 三维轨迹 | 路径 D 是增强建议。目前未自动同步计算，近轴焦距与最近轴位置须区分参考面 |

## 验收读法

- [科学审计](SCIENTIFIC_AUDIT.md)记录选定输入的证据和未测项。水平轴向镜面与临界状态、跨章小数能量和材料已复查。Au 输运截面偏差仍在。定义与接口查[物理量字典](PHYSICAL_QUANTITIES.md)。
- [镜筒历史记录](CHAPTER_03_CHECKS.md)覆盖双路径构建、11 个测试文件 68 项、桌面与模拟窄屏、选定跳转和降级分支。其余各章的检查数字属于各自当时版本，不累加。
- [字节基线与出版统计](QUALITY.md#原始文件与出版层)分别覆盖原稿与素材、读者可见内容。第七篇沿用[授权范围](CHAPTER_07.md#作者授权范围)。[术语表](../src/data/glossary.ts)的主讲点与 Pagefind 全文命中分开复验。
- 首页和第三篇镜筒降级图已从正式画面重新截取。历史样稿继续作为视觉对照。教学参考构型、兼容输入和局部场模型各有边界。
- 全书仍缺逐式外部审校、实体移动设备触控、长时间 CPU/GPU 资源曲线、独立读者试用和最终视觉签收。尚未对外发布。
