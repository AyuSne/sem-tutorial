# 最近一次交接

第五篇在独立仓库基线 `fcd9229` 上完成四站接入。先看 [第五篇档案](CHAPTER_05.md)、[数值与浏览器证据](CHAPTER_05_CHECKS.md) 及 [全书状态](STATUS.md)。

1. 运行 `npm run preview`，从首页「探测器」进入第五篇。侧栏实验项可直达四站。默认构建位于 dist，部署子目录需在构建时显式设置 ATLAS_BASE。
2. 先从「1 kV」观察锁尺，再切换 SE1/SE2、Cu 的 Kα 阈值。试 ET 负偏压、In-lens 和环形 BSE。点下排铜凸脊，交换左右，追踪到计数图，先调增益再驻留乘四。
3. 调整段落联动请改 [出版增强脚本](../scripts/enhance-chapter05.mjs) 再运行 `node scripts/convert-chapter.mjs 05`。调整模型先对比 [参考 JSON](../simulation/transport/reference.json)。涉及首帧时，按种子 5027、Si 20 keV 正入射 4096 颗及各站恢复原例，重新导出绘图区到 public/images/ch05，保持 assets 只读。
4. 两种部署路径均执行 verify:all，分别保留独立构建供浏览器复查。复验模板见验收记录。真实手机触控、长时间显存、专业科学审校和作者视觉签收仍开放。
