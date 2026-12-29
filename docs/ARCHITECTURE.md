# 正式工程地图

从 [START_HERE](../START_HERE.md) 运行正式站。当前为独立 npm 单包，依赖和命令以 [package.json](../package.json) 与 [锁文件](../package-lock.json) 为准。Astro 静态出版，MDX 组织正文，Svelte 5 管理局部交互，TypeScript 承担模型和状态，Three.js、SVG、Canvas 各处理合适的表达，Pagefind 提供中文全文检索，Vitest 运行回归。

[最初技术方案](../SEM-Atlas-项目设计与技术方案.md)保留设计依据。迁移到工作区、引入新求解器或新增浏览器测试框架都是可评估的选择。历史样版内置的脚本、依赖与生成物只供对照。正式站可独立构建，无需上层服务或真实设备。

## 从原稿到页面

| 需要改什么 | 正式维护点 | 验证与容易遗漏的影响 |
|---|---|---|
| 篇目、地址、标题与侧栏 | [目录](../src/data/catalog.ts)、[标题](../src/data/chapter-headings.ts)、[章节页](../src/pages/chapters/%5Bslug%5D.astro) | 确认 slug、稳定 ID、数学标题、章节前后跳转及子路径。显示标题变化不自动要求旧链接失效 |
| MDX 生成与实验落点 | [转换脚本](../scripts/convert-chapter.mjs)内有第三篇增强逻辑，01、02、04～07 见[同目录](../scripts/)的 `enhance-chapterNN.mjs`，08 走正文转换 | `node scripts/convert-chapter.mjs 03` 会写入[正式 MDX](../src/content/chapters/)。先查已有差异，按需指定章号，检查再生成是否可重复。`npm run build` 读取现有 MDX |
| 作者文字、图、公式和证明 | [出版管道](../src/publishing/)、[Astro 配置](../astro.config.mjs) | 查中文加粗、行内与块级公式、KaTeX、原图路径和语义标题。只处理引用的 PNG，第七篇按[授权清单](../src/publishing/chapter07.mjs)处理文字与输出图副本。保真校验另见[验收](QUALITY.md#本地复验) |
| 字体、版心、阅读与检索 | [全站布局](../src/layouts/AtlasLayout.astro)、[样式](../src/styles/)、[阅读外壳](../src/components/ChapterReaderShell.svelte)、[检索](../src/components/GlobalSearchDialog.svelte) | 首页、正文、术语页分开查。检查禁脚本阅读、公式溢出、放大原图、暗色、关键词与焦点返回 |
| 术语与正文全文检索 | [术语](../src/data/glossary.ts)、[术语页](../src/pages/glossary.astro)、[测试](../src/data/__tests__/glossary.test.ts) | 术语使用预选主讲点及关联锚点。Pagefind 取 `data-pagefind-body`，新增说明注意 `data-pagefind-ignore`。开发服务复用[对应构建目录](../scripts/site-paths.mjs)下的 `pagefind/`，可能过期 |

## 实验与渲染

- **首页**　`?gun=1` 直达枪室，`?chamber=1` 直达样品室。枪室沿用第二篇 [Gun](../src/experiments/ch02/Gun.svelte)，用两个共享 StageHub 的快照画布显示主视角与纵剖。首页整机保留自身渲染器。跨入第二篇时 `gunSource` 指定枪型，非轴向观察参数由会话存储恢复。第五篇反差站跳转采样前将当前历史项改到反差站锚点。
- **部件与装配**　[页面](../src/pages/index.astro)和 [HomeExplorer](../src/components/HomeExplorer.svelte)控制目录、全貌与近景。[部件映射](../src/instrument/reference-column.ts)定义标签和入口，[整机场景](../src/instrument/sem-column-scene.ts)创建首页渲染器，[镜筒](../src/instrument/column-optics.ts)与[枪体](../src/instrument/gun-assembly.ts)组织部件。[样品室组件](../src/instrument/chamber-assembly.ts)共享物理尺寸，首页以默认 WD 缩放。第五篇分瓣和第六篇采样分别调用成像 Worker 的 bseImage、bseGrid。WD、模式变更重算整图，分瓣增益与接线只重新合成。
- **01、02、04～07**　各章 `Lab.astro` 生成静态落点，`Host.svelte` 注册加载器，[共享挂载](../src/experiments/host.ts)负责按需加载、展开与回位。`.lab5` 和 [ch05/shared.ts](../src/experiments/ch05/shared.ts) 有跨章调用者，改名或改事件先搜全站。
- **03**　[主机](../src/components/Ch03LabHost.svelte)与[协调器](../src/stores/chapter-bridge.ts)管理短语、导览、八个工作台和活动画布。四个二维图解单独挂载。第五节的 raster 与 pivot 复用[样品与时序映射](../src/physics/scan-optics.ts)，从二维图带当前格进入三维时补上此前各行的消隐步数。维护点见[第三篇](CHAPTER_03.md)。
- **枪室电场**　[场图数据](../src/experiments/ch02/field-map.ts)缓存热枪的单位电势基底与针尖枪的预设网格。[等势面](../src/experiments/ch02/field-scene.ts)绕轴旋转半周，复用 StageSlot。表面图、枪室场与行程各用不同的空间参考，选中的枪型和电极工况在视图间传递。
- **整机渲染**　[独立材质和接触阴影](../src/visualization/renderer/instrument-studio.ts)用于整机与枪室主视图。[StageSlot](../src/visualization/renderer/stage-slot.ts)可注入绘制方法，其他实验仍用原渲染路径。深度缓冲在正交视图下成对采样，相同镜位与尺寸的行程帧复用枪体快照。
- **三维资源**　[StageHub](../src/visualization/renderer/stage-hub.ts)在同一页面共享渲染器。02、04 使用 [StageSlot](../src/visualization/renderer/stage-slot.ts)，03 场景与 05 样品室直接使用 StageHub。首页有自己的实现。目标是每页至多一个活跃 WebGL 2 上下文。检查时数上下文、画布与冻结快照，分别确认离屏暂停、销毁、失败降级与静态图。
- **08**　保留原生折叠证明，阅读层负责展开和定位，详见[第八篇](CHAPTER_08.md)。

## 计算与证据

模型入口按[章节索引](STATUS.md#八篇与实验索引)查找。先核对[教学样品](../src/data/teaching-samples/)身份、参数来源、坐标、单位、随机种子和有效域，再比对图与读数。坐标转换和显示放大留在绘图层。跨章复用相同公式前核对输出定义。

| 链路 | 数据和计算 | 验证要点 |
|---|---|---|
| 03、04 透镜 | [离线求解](../simulation/lens/solve.mjs) → [场表](../public/data/lens-field.json) → [采样](../src/physics/lens-field.ts)与[轨迹](../src/physics/lens-ray.ts) | `npm run solve:lens` 会覆盖正式场表。修改几何、网格或材料才考虑重算，保留旧基准，分开测场误差和轨迹步长误差 |
| 04、05 输运 | [协议](../src/workers/transport-protocol.ts)与[输运 Worker](../src/workers/electron-transport.worker.ts) | 跟踪模型版本、实例、输入修订号和样本量。核对迟到结果、停算、终止和不可用时的提示 |
| 06、07 成像与运动 | [成像调度](../src/experiments/ch06/compute.ts)、[成像 Worker](../src/workers/imaging.worker.ts)、[运动 Worker](../src/experiments/ch07/motion.worker.ts) | 调度实现分开。改共享代码时逐一测连续拖动、取消、旧图清除、失败与销毁 |
| 离线参考 | [像差](../simulation/aberration/)、[输运](../simulation/transport/)、[成像](../simulation/imaging/)各有 `report.mjs` 与 `reference.json` | 先读分章复算步骤，再判断能否比较。由同一内核生成的参考可防回归，外部物理准确性需要独立依据 |

## 导航与状态

| 行为 | 当前实现 | 恢复范围 |
|---|---|---|
| 直达和分享 | 站点根使用 `import.meta.env.BASE_URL`，章节地址用 `getChapterPath`。首页 `?column=mechanical`、`?column=3` 或 `?column=4`。03 选孔 `?deflect=2#sap`（也可 3、4），04 八极 `?view=octupole#ch04-spot-lab` | 地址表达目标和选定预设。首页没有两级选孔机构，两级只在 03 作对比 |
| 跨章带参 | [experiment-transfer](../src/stores/experiment-transfer.ts) 的 `transfer` 用 sessionStorage 写入一个目标、一份数据和时间。`take` 核对已登记站名、目标和当前 hash，超过 120 秒不取，成功后删除 | 下一次发送覆盖上一份。检查发送端、接收端与计算请求三个位置。站内普通链接不自动带参 |
| 阅读返回 | [reading-return](../src/stores/reading-return.ts) 记录来源地址、锚点、摘录和滚动偏移。按目标路径去重，最多 8 条。点击返回后生成待恢复记录，路径匹配时消费，超过 5 分钟忽略 | 5 分钟针对待恢复滚动记录。浏览器后退另测。第八篇的祖先折叠展开与滚动校正也在此处 |
| 实验本地记忆 | 部分站点用 `save/restore` 保存各自会话状态。[八极预览](../src/experiments/ch04/SpotLab.svelte)在没有传入数据且地址匹配时使用单独存档。03 导览还会保存操作前快照 | 按站点测试。返回原句并不保证恢复相机、所有旋钮或同一粒子。新标签、刷新和禁用存储需分别测 |

增加传递字段时记录来源、单位、有效范围、缺省与超域处理、接收方和返回承诺。在两种部署路径重做发送、消费、回退及无存储对照。长期目标与已知缺口见[问题清单](BACKLOG.md)。
