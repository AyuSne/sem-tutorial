# 最近一次交接

第六篇基于 `993bd22` 建立五个实验入口。读[第六篇档案](CHAPTER_06.md)、[数值与浏览器验收](CHAPTER_06_CHECKS.md)、[第五篇输运依据](CHAPTER_05.md) 和[全书状态](STATUS.md)。

1. 在独立仓库执行 `npm run preview`。先点第五篇 SE2 的「观察信号扩散」，选择电压后点「用当前条件追溯电子轨迹」。再选铜凸脊，去第六篇检查网格和计数。采集站恢复原例，切换漂移、平坦区、计数与配准，测量合成帧。
2. 两章共用实验挂载、按需加载、展开与原句返回。第五篇到第六篇的条件通过一次性快照传递。微区样品与纳米标样尺度不同，切换要标明。
3. 改第六篇出版层后跑 `node scripts/convert-chapter.mjs 06`。重算配准用 `node simulation/imaging/report.mjs`，独立对照 reference.json。静态首帧取各站恢复原例后 .sheet 的实际绘图区，保存至 public/images/ch06。
4. 双路径各执行 verify:all。保留独立构建验证路由、Worker、静态图、术语和 Pagefind，最后保留默认路径 dist。原稿和 assets 仍只读。重点复查第五篇计数、低剂量配准拒绝、跨章返回与小屏布局。
