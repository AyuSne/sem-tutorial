# 动态样品室复验

基线 `29a2e96`。旧[四瓣记录](CHAPTER_05_CHECKS.md#四瓣与样品室复验)中的首页跨页入口、倾转停画和栅前截止仅对应当时版本。现用[同一个实验](../src/experiments/ch05/Chamber.svelte)与[轨迹模型](../src/physics/chamber-flight.ts)。[适用范围](CHAPTER_05.md)和[七项物理回归](../src/physics/chamber-flight.test.ts)。

## 操作复现

1. 首页点「放大样品室」，目录仍在。暂停拖到 64%，再慢放。看主束到达、各初态分离、选中轨迹的终点和右向左读出。回到整机，再打开镜筒检查四级偏转。
2. 恢复原例。+250 V 时 SE 四条均命中，−50 V 时低能电子偏离，15 keV 仍命中。切换追踪对象可以比较脉冲。+250 V、WD 8.8 mm、SE 3 撞网，WD 7 mm、SE 4 穿网后撞壁。两者都不应给出闪烁脉冲。
3. 镜筒内模式，WD 8.5 mm、10 V/mm，21 mT 到达半径约 0.194 mm，20 mT 约 0.024 mm。核对 0.11 mm 半径的孔。切换时检查外置环撤下。
4. 四瓣模式仰视，倾转 30°，遮 A。A 归零，其他瓣保留。WD 5 mm、倾转 70° 触发干涉预警。返回零倾角才可传给成像站。水平平面在 30° 倾转时四瓣总量与正入射之比应近似 cos 30°。
5. EDS 模式对照 WD 与窗口中心方向。原例 35°。同一标签页进入第五篇核对模式与条件。系统减少动态效果时默认显示终点，可手动播放。禁止 WebGL 时检查静态入口。

## 本次证据

Node 26.14.0，`npm run typecheck` 通过。`ATLAS_BASE=/sem-atlas/ npm run verify:all` 与根路径验证各 14 文件 97 项通过，Astro 检查和保真通过。子路径首次验证后将对照站 WD 控件步长从 0.5 改为 0.1 mm。构建保留 Vite 大分块提示。

Chrome 159 无头，根路径成品站，1440 × 960、390 × 844。实测进度自行变化、暂停后保持、拖动、逆偏压、切换 BSE 追踪、调场穿孔、倾转遮片、切 EDS、整机与四级镜筒往返、进入第五篇保留 EDS、减少动态效果默认终点和 Esc 返回。另检查禁用脚本和 WebGL 时的首页静态图。以下为操作中的截帧，未录屏，窄屏截图含顶部固定导航。非真机性能、精度或全书视觉签收。

[首页传播](checks/ch05/live-et.png) · [脉冲](checks/ch05/live-pulse.png) · [撞网](checks/ch05/live-wire.png) · [负偏压](checks/ch05/live-repel.png) · [镜筒内](checks/ch05/live-lens.png) · [倾转](checks/ch05/live-ring.png) · [EDS](checks/ch05/live-eds.png) · [第五篇](checks/ch05/live-chapter.png) · [窄屏](checks/ch05/live-mobile.png)
