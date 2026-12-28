# 最近一次交接

第四篇基于 `cb8707a` 建立纯 TypeScript 电子光学像差与二维物理束斑 PSF 内核、四个交互实验站（2 三维 + 2 二维）及三→四→五→六↔四跨章闭环。读[第四篇档案](CHAPTER_04.md)、[数值与浏览器验收](CHAPTER_04_CHECKS.md)、[第六篇档案](CHAPTER_06.md)和[全书状态](STATUS.md)。

1. 在独立仓库执行 `npm run preview`，打开 `/chapters/04-aberrations-and-low-voltage/`。先在实验 01 试「像散与 90° 翻转」「俯视八极消像散器」「未知像散消像散练习」与「真实磁场 RK4 验证」，点「用当前束斑核检查第六篇四道关卡 ↗」查看非对称束斑传入第六篇的效果；再到第六篇测量站选「像散」点「追溯此模糊的电子光学成因（第四篇）↗」并点顶部「返回原句」。
2. 在实验 02 切换彗差、场曲动态聚焦与畸变（含第三篇磁场单/双偏转畸变对照）；在实验 03 切换固定束流与固定聚光镜两套约束并试 2 nA 大束流右移；在实验 04 比较短 WD 2 mm、拉长 WD 10 mm、枪内减速与荷电镜面反射，再点「带当前着陆能量去第五篇追踪轨迹 ↗」。
3. 改第四篇出版层后跑 `node scripts/convert-chapter.mjs 04`；复算离线像差基准跑 `node simulation/aberration/report.mjs` 并对照 `simulation/aberration/reference.json`。两座三维站经 `src/visualization/renderer/stage-slot.ts` 共用单一 WebGL2 上下文。
4. 双路径（`/` 与 `/sem-atlas/`）均已通过 `verify:all`（47 项单测、0 错误、31 术语 130 锚点、Pagefind 26,043 词条）及 Chrome 159 实机验收，当前保留默认根路径 `dist`。八篇原稿与 `assets/` 零改动。
