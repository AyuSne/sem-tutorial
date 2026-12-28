# 动态样品室复验

## 剖面与读出视觉复验

基线 `b2acc53`。对照[第三篇四级偏转](checks/ch03/fourth.png)的部件指认、运动可读性和参数对照。首页放大样品室与第五篇共用场景。下方旧记录保留用于比对。

| 检查 | 返工与复查结果 |
| --- | --- |
| 装配 | [全景](checks/ch05/focus-all.png)能辨认台座、转盘、倾转轴、探头套筒与法兰。切回局部剖面隐藏前支承、后梁和非当前侧探头。全景与大角度旋转保留支承。 |
| 运动 | [实际场景逐帧合成](checks/ch05/focus-flight.gif)。回放 28%、59%、68% 检查出射方向、已走路径和追踪环。浅线为参考，彩线随时间展开。各轨迹单独归一。 |
| 主次 | [ET](checks/ch05/focus-et.png)、[镜筒内](checks/ch05/focus-lens.png)、[四瓣](checks/ch05/focus-ring.png)和[EDS](checks/ch05/focus-eds.png)各有单独取景和投影标注。仰视局部剖开台面前半，解决落点被遮挡的问题。 |
| 读出 | 点击穿网、导光、倍增定格。[光导](checks/ch05/focus-light.png)与[第五篇倍增](checks/ch05/focus-fifth.png)落在同一剖面。WD 8.8 mm 的 SE 3 撞网时不提供导光。负偏压见[反例](checks/ch05/focus-negative.png)。 |
| 窄屏 | [390 px 侧装](checks/ch05/focus-mobile.png)与[四瓣](checks/ch05/focus-narrow.png)可辨入口、追踪环、独立瓣位与束斑。320、390、768、1024、1440 px 的首页实验容器未横向溢出。 |
| 交互 | 首页打开、暂停拖动、全景和近景、返回整机、四级镜筒往返、进入第五篇定格倍增、减少动态效果与 Esc 实测通过。 |

Node 26.14.0。类型检查、根路径及 `/sem-atlas/` 的 `verify:all` 均通过，各 15 文件 100 项，保真通过，Vite 仍提示大分块。Chrome 159 无头复查根路径成品站。动图以开发站 61 个等间隔进度截帧合成，帧间隔 80 ms，不能用于判断实机帧率。视觉复查覆盖上述视角，未做触控真机与长期性能验收。非完整装配公差、电子光学场或探测效率标定。作者尚未签收。

## 旧版复验

基线 `29a2e96`。旧[四瓣记录](CHAPTER_05_CHECKS.md#四瓣与样品室复验)中的首页跨页入口、倾转停画和栅前截止仅对应当时版本。现用[同一个实验](../src/experiments/ch05/Chamber.svelte)与[轨迹模型](../src/physics/chamber-flight.ts)。[适用范围](CHAPTER_05.md)和[七项物理回归](../src/physics/chamber-flight.test.ts)。

## 操作复现

1. 首页点「放大样品室」，目录仍在。暂停拖到 64%，再慢放。看主束到达、各初态分离、选中轨迹的终点和右向左读出。回到整机，再打开镜筒检查四级偏转。
2. 恢复原例。+250 V 时 SE 四条均命中，−50 V 时低能电子偏离，15 keV 仍命中。切换追踪对象可以比较脉冲。+250 V、WD 8.8 mm、SE 3 撞网，WD 7 mm、SE 4 穿网后撞壁。两者都不应给出闪烁脉冲。
3. 镜筒内模式，WD 8.5 mm、10 V/mm，21 mT 到达半径约 0.194 mm，20 mT 约 0.024 mm。核对 0.11 mm 半径的孔。切换时检查外置环撤下。
4. 四瓣模式仰视，倾转 30°，遮 A。A 归零，其他瓣保留。WD 5 mm、倾转 70° 触发干涉预警。返回零倾角才可传给成像站。水平平面在 30° 倾转时四瓣总量与正入射之比应近似 cos 30°。
5. EDS 模式对照 WD 与窗口中心方向。原例 35°。同一标签页进入第五篇核对模式与条件。系统减少动态效果时默认显示终点，可手动播放。禁止 WebGL 时检查静态入口。

## 旧版证据

Node 26.14.0，`npm run typecheck` 通过。`ATLAS_BASE=/sem-atlas/ npm run verify:all` 与根路径验证各 14 文件 97 项通过，Astro 检查和保真通过。子路径首次验证后将对照站 WD 控件步长从 0.5 改为 0.1 mm。构建保留 Vite 大分块提示。

Chrome 159 无头，根路径成品站，1440 × 960、390 × 844。实测进度自行变化、暂停后保持、拖动、逆偏压、切换 BSE 追踪、调场穿孔、倾转遮片、切 EDS、整机与四级镜筒往返、进入第五篇保留 EDS、减少动态效果默认终点和 Esc 返回。另检查禁用脚本和 WebGL 时的首页静态图。以下为操作中的截帧，未录屏，窄屏截图含顶部固定导航。非真机性能、精度或全书视觉签收。

[首页传播](checks/ch05/live-et.png) · [脉冲](checks/ch05/live-pulse.png) · [撞网](checks/ch05/live-wire.png) · [负偏压](checks/ch05/live-repel.png) · [镜筒内](checks/ch05/live-lens.png) · [倾转](checks/ch05/live-ring.png) · [EDS](checks/ch05/live-eds.png) · [第五篇](checks/ch05/live-chapter.png) · [窄屏](checks/ch05/live-mobile.png)
