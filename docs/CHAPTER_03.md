# 第三篇接手档案

## 正式工程

正式版工作台在 [StationWorkbench](../src/experiments/ch03/workbench/StationWorkbench.svelte)。首页放大镜筒后，C1、喷射光阑和 C2 指向 `#condense`，双级对中和机械选孔指向 `#aperture3d`，电子选孔指向 `#sap`，扫描指向 `#pivot`，物镜指向 `#lens0`，八极入口进入第四篇。新版数值定义、复算和限制见[镜筒复验](CHAPTER_03_CHECKS.md)。

## 历史样版

[原稿](../03-电磁透镜与扫描系统.md)　[可交互样版入口](../第三篇-电磁透镜精修/index.html)　[模型范围与数值记录](../第三篇-电磁透镜精修/阅读与模型说明.md)　[原文联动截图](../第三篇-电磁透镜精修/预览/原文联动.png)

当前对象是独立精修样版，包含 7 个共享单一 WebGL 2 上下文的三维交互站（前半篇电磁透镜 4 站 + 后半篇聚光镜、物镜光阑、偏转选孔 3 站）与 5 个轻量二维教学图解。读者必须能分辨什么只是观察方式变了，什么使物理计算本身发生变化。

## 实验地图

7 个三维工作台均由 `publish.mjs` 静态生成 `<section class="station">` 锚点并附 `noscript` 静态图；5 个二维图解在运行时按原图与标题锚点插入。

| 入口 | 类型 | 在哪里，怎样操作 | 预期与边界 |
|---|---|---|---|
| [结构](../第三篇-电磁透镜精修/index.html#lens0) | 三维 | 开篇。旋转、剖切、拖动拆解，点磁轭/极靴/线圈标注，双击恢复视角 | 检查极靴间隙和通孔。仅线圈展示装配关系，未重新求裸线圈场 |
| [磁场](../第三篇-电磁透镜精修/index.html#lens1) | 三维 | 第一节末。沿曲线移探针，改变电流并反向 | 曲线标出 ±1.2 mm 窄缝带与 ±250 mT 纵轴；窄缝与外磁轭均有反向箭头 |
| [单电子](../第三篇-电磁透镜精修/index.html#lens2) | 三维 | 第二节四步并读。点「入口/中心/出口/离场」、开关「磁感线」与「双电子」 | 含管状 3D 矢量与 `B/v/F` 标号、中面俯视 ⊗ 符号、`v_θ/v` 与 `Δθ`；离场弱残余力箭头衰减隐去 |
| [聚焦](../第三篇-电磁透镜精修/index.html#lens3) | 三维 | “线圈电流反向”与“球差”。反向、改电压、切「束斑截面」与「固定 ±1.7 mm」 | 3D 观察面与 2D 截面同步按外圈橙/内圈青绿着色，圆环顶部显式标尺 |
| [两级聚光镜](../第三篇-电磁透镜精修/index.html#condense) | 三维 | 第三节聚光镜末。切「总览 / 变焦锁焦 / 结构」，调 C1/C2 像距、开关 `联动锁住 d₃` | 含磁屏蔽筒、水冷套、束流管、C1/C2、喷射光阑与物镜光阑；薄透镜追迹 + 几何截流比 |
| [物镜光阑](../第三篇-电磁透镜精修/index.html#aperture3d) | 三维 | 第三节 `fig03_08` 前。切 10–120 μm 五档微孔，切「电子对中」调 Shift/Tilt，或拆解 | 钼微孔条与金属波纹管同步滑移伸缩，配 U 型权衡落点与对中靶心；估算口径 L = 10 mm |
| [三级与四级](../第三篇-电磁透镜精修/index.html#sap) | 三维 | 第三节 `fig03_09d` 前。切两/三/四级、调钼片厚度 10–120 μm、点环形 6 孔或测偏心归轴 | 中心主力孔 + 外围等半径 5 孔；双圆交集解析有限束径斜穿椭圆截断与通孔率 |
| [薄透镜](../第三篇-电磁透镜精修/index.html#busch) | 二维 | 常数与焦距推导附近。切轴向场、平方、积分 | 同一场表的薄透镜近似。焦距从等效主面计，三维追迹 z 从极靴中面计 |
| [Wobble](../第三篇-电磁透镜精修/index.html#wobble) | 二维 | 对中段。播放摆动，再对中/恢复偏心 | 单轴薄透镜估算横移，合成颗粒做模糊示意。偏心为零时落点偏移为零 |
| [工作距离](../第三篇-电磁透镜精修/index.html#distance) | 二维 | 第四节。点“拉近/拉远工作距离”，再改孔径 | 保持对焦、允许模糊直径 50 nm。4 mm、30 μm 约 3.75 mrad，景深约 13.3 μm |
| [光栅扫描](../第三篇-电磁透镜精修/index.html#raster) | 二维 | 第五节 XY 扫描。单步或播放并观察行末 | 24 × 16 教学采样格，落点、像素与双路驱动共用序号，未计回扫耗时 |
| [双偏转](../第三篇-电磁透镜精修/index.html#pivot) | 二维 | 第五节。切换单、双偏转，改变目标偏移 | 同一偏移比较支点。被截断后的虚线仅表几何延长，省略透镜作用 |

## 文件和调用关系

进入第三篇目录后，以下文件为实际维护点。先在页面复现再选文件。

| 改动 | 先读的文件与定位词 | 相关影响 |
|---|---|---|
| 作者内容到网页的映射 | [publish.mjs](../第三篇-电磁透镜精修/publish.mjs) 的 station、图片/标题锚点及 [page.template](../第三篇-电磁透镜精修/page.template) | `index.html` 由脚本写出，手改生成物会被下次构建覆盖 |
| 版心、暗色、并读与控件排布 | [book.css](../第三篇-电磁透镜精修/book.css) 的 main、narrative、station、ctrl-row、vtag、big、各断点 | 检查常规宽段、并读两行控件、暗色对比与 390px 窄屏 |
| 目录、快捷搜索、主题与原图 | [reader.js](../第三篇-电磁透镜精修/reader.js) 的 showSheet、jumps、sublinks、follow、themechange | 切换明暗会派发 `themechange` 触发三维金属高光重绘 |
| 单一 WebGL 上下文与材质库 | [stagehub.js](../第三篇-电磁透镜精修/stagehub.js) 的 StageHub、createAlloyLibrary、makeHelpers | 所有 7 个三维站共用 1 个 WebGL2 上下文与同源车削/拉丝 Shader |
| 电磁透镜三维与矢量渲染 | [optics.js](../第三篇-电磁透镜精修/optics.js) 的 createOptics、guides、arrows、pairForceArrow、marks | 几何改动核对 `solve.cjs`；弱残余场/力箭头按比例衰减 |
| 镜筒三大组件三维与光学 | [column3d.js](../第三篇-电磁透镜精修/column3d.js) 的 createCondenserScene、createApertureScene、createSelectorScene | 负责 C1+C2 截流、波纹管五孔钼条、3/4 级八极偏转与双圆交集通孔率 |
| 统一工作台、调度、并读与联动 | [bench.js](../第三篇-电磁透镜精修/bench.js) 的 choosePrimary、tick、setup、drawColumnInspect、readAt、bindPhrase | 单画布主活跃站防抢占、短语弹窗关闭恢复原位、并读尊重手动拖动 |
| 其余二维图解 | [figures.js](../第三篇-电磁透镜精修/figures.js)，按上表锚点搜索 | 涵盖 `busch`、`distance`、`raster`、`wobble`、`pivot` 五项 |
| 轨迹、转角、方向、最近轴位置 | [physics.js](../第三篇-电磁透镜精修/physics.js) 的 sample、ray、locate | 影响三维、俯视、磁力、拉莫尔转角与焦点，改动须重跑 196 组自检 |
| 场数据与等磁通线 | [solve.cjs](../第三篇-电磁透镜精修/solve.cjs) 生成 [field.js](../第三篇-电磁透镜精修/field.js) | 几何、材料、网格、边界与模型说明需同步 |

页面按模板顺序载入：`three.min.js` → `field.js` → `physics.js` → `stagehub.js` → `optics.js` → `column3d.js` → `reader.js` → `bench.js` → `figures.js`。保留本地字体和许可文件。

## 复现与生成

无需构建即可离线阅读。在仓库根目录执行下列命令检查路径与语法：

```sh
git status --short
node --version
cd 第三篇-电磁透镜精修
for f in physics.js stagehub.js optics.js column3d.js reader.js bench.js figures.js; do node --check "$f"; done
```

- 仅改样式或浏览器脚本，刷新页面验证即可。修改模板、出版逻辑或经授权原文时，在该目录运行 `node publish.mjs`，输出应为 **`19 374 34`**（19 个一至三级标题、374 个 KaTeX 表达式、34 个 `<img>` = **27 张作者原图** + 7 张 `noscript` 静态降级图 `still0.png`–`still6.png`）。
- 改场模型才运行 `node solve.cjs 0.05 36`，重算后复跑 196 组自检并同步截图与模型说明。
- `still0.png`–`still6.png` 均为不含工具栏与滑块按钮的纯实验静态画幅，避免降级时误导读者点击。`预览/` 目录保存 1440×900 浅/暗色与 390×844 手机评审实图。

## 物理与交互容易踩的坑

- z 沿束流向下，沿束向俯视以顺时针为正切向。三维渲染映射 `(x, −z, y)`。单电子离场区（如 `z = 6 mm`）残余力仅 ~3 fN，已按峰值比例衰减隐去，防止归一化误导。
- 7 个三维站共用 1 块 WebGL 画布，`choosePrimary()` 保证同一帧仅推进 1 个主活跃站动画，其余可见脏站刷新后立即冻结为 2D 快照，避免同帧交替抢占闪烁。
- 仅变更参数/高亮的轻量指令（如「入口/中心/出口/离场」、部件高亮）不重建右侧 `.inspection` DOM，防止滚入或切换时出现瞬间空白帧。
- 原位点「展开」退出时保留用户探索状态；点正文短语借用弹窗（如「球差」「拉莫尔旋转」）时保存 `restoreSnapshot`，关闭后恢复正文原位状态。
- 仍使用词句与相邻元素挂载（共 30 处短语绑定），正式迁入 Astro/MDX 时需升级为稳定语义锚点。
