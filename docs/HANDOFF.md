# 最近一次交接

**交接主题**　在保留 [第三篇-电磁透镜精修/](../第三篇-电磁透镜精修/index.html) 与 [第一阶段-视觉样稿/](../第一阶段-视觉样稿/index.html) 原样作为对照基准、且八篇原稿与 [assets/](../assets/) 一字不动的前提下，完成 SEM Atlas 正式静态出版工程骨架搭建（Astro 7 + MDX + Svelte 5 + 严格 TypeScript + 原生 Three.js + Vitest），并跑通「A 版首页（左目录 + 右可交互三维 SEM 整机结构参照）+ 第三篇完整迁入」最小闭环，经自动化门禁与本地浏览器二次实机走查验证通过。

## 接手后第一件事

在 `sem-tutorial/` 根目录运行预览或开发服务体验最小闭环：

```sh
cd sem-tutorial
npm run preview
# 或开发热更新：npm run dev
```

打开 `http://localhost:4321/` 按以下路径检查：
1. **A 版首页**：悬停或键盘切换左侧 8 篇目录（一至七主线 + 分隔线 + 第八篇数学专题），观察即时轻量高亮与 180 ms 防抖后的三维整机对应分区高亮及姿态缓动；拖动观察半剖 SEM 整机（双击复位），试切右上角明暗模式；点击未迁入篇目核实无 404 且给出就地定位说明；点击「三 电磁透镜与扫描系统」或整机「聚光镜与光阑」直达第三篇。
2. **第三篇完整迁入**：依次检查开篇 `#lens0`、磁场探针 `#lens1`、第二节四步宽屏并读 `#lens2`、直点正文「球差」首击展开 `#lens3` 束斑截面（核对全屏下「近轴焦点」与「观察面」引线准确落点及 Esc 恢复原位）、`#busch`、`#condense`、`#aperture3d`、`#wobble`、`#sap`（含 `?deflect=4` URL 同步）、`#distance`、`#raster`、`#pivot`、`⌘K` 查找（无重复项）、原图两段放大（含 `.native` 1:1 像素）及第五节「扫描线圈（Scan Coils）」无残留星号。

## 本轮新建工程结构与关键模块

- **构建与出版管线**：[package.json](../package.json)、[astro.config.mjs](../astro.config.mjs)（`@astrojs/markdown-remark` `unified` 处理器 + 只读 `assets/` 开发/构建桥接 + `ATLAS_BASE` 子路径支持）、[src/content.config.ts](../src/content.config.ts)、[src/publishing/remark-cjk-strong.ts](../src/publishing/remark-cjk-strong.ts)（修复 CommonMark 中文标点相邻 `**`/`*` 漏解析）、[src/publishing/remark-math-blocks.ts](../src/publishing/remark-math-blocks.ts)、[src/publishing/rehype-chapter-assets.ts](../src/publishing/rehype-chapter-assets.ts)（注入 PNG 真实宽高）、[src/publishing/rehype-semantic-headings.ts](../src/publishing/rehype-semantic-headings.ts)（升级为稳定语义标题 ID）、[scripts/convert-chapter.mjs](../scripts/convert-chapter.mjs)、[scripts/verify-fidelity.mjs](../scripts/verify-fidelity.mjs)。
- **纯物理数值层与回归测试**：[src/physics/lens-field.ts](../src/physics/lens-field.ts)、[src/physics/lens-ray.ts](../src/physics/lens-ray.ts)、[src/physics/condenser-optics.ts](../src/physics/condenser-optics.ts)、[src/physics/aperture-optics.ts](../src/physics/aperture-optics.ts)、[src/physics/deflector-selector.ts](../src/physics/deflector-selector.ts)、[simulation/lens/solve.mjs](../simulation/lens/solve.mjs)、[public/data/lens-field.json](../public/data/lens-field.json)，以及 Vitest 测试 [lens-ray.test.ts](../src/physics/__tests__/lens-ray.test.ts) 与 [column-optics.test.ts](../src/physics/__tests__/column-optics.test.ts)。
- **共享渲染与三维场景**：[src/visualization/renderer/stage-hub.ts](../src/visualization/renderer/stage-hub.ts)（全页单一 WebGL 2 上下文）、[alloy-materials.ts](../src/visualization/renderer/alloy-materials.ts)（同源车削/拉丝 Shader 材质库，经 Three.js r188 色空间核对一致）、[geometry-helpers.ts](../src/visualization/renderer/geometry-helpers.ts)；首页整机 [reference-column.ts](../src/instrument/reference-column.ts) 与 [sem-column-scene.ts](../src/instrument/sem-column-scene.ts)；第三篇 4 场景 [lens-scene.ts](../src/experiments/ch03/scenes/lens-scene.ts)、[condenser-scene.ts](../src/experiments/ch03/scenes/condenser-scene.ts)、[aperture-scene.ts](../src/experiments/ch03/scenes/aperture-scene.ts)、[selector-scene.ts](../src/experiments/ch03/scenes/selector-scene.ts)。
- **界面与第三篇迁入**：[AtlasLayout.astro](../src/layouts/AtlasLayout.astro)、[SiteHeader.astro](../src/components/SiteHeader.astro)、[HomeExplorer.svelte](../src/components/HomeExplorer.svelte)、[ChapterReaderShell.svelte](../src/components/ChapterReaderShell.svelte)、[PhraseAction.astro](../src/components/PhraseAction.astro)、[SingleElectronNarrative.astro](../src/components/SingleElectronNarrative.astro)、[chapter-bridge.ts](../src/stores/chapter-bridge.ts)、[StationWorkbench.svelte](../src/experiments/ch03/workbench/StationWorkbench.svelte)、[ExpandDialog.svelte](../src/experiments/ch03/workbench/ExpandDialog.svelte)、4 个响应式 Svelte 检视区、5 个二维 Svelte 图解与 MDX 工作稿 [03-electromagnetic-lens-and-scan.mdx](../src/content/chapters/03-electromagnetic-lens-and-scan.mdx)。
- **只读基线保护**：八篇原稿、`assets/`、`第一阶段-视觉样稿/`、`第三篇-电磁透镜精修/` 全部零修改。

## 验证依据与局限

- **自动化门禁（`npm run verify:all`）**：
  - `vitest run`：2 个测试文件 6 项全通过（含 196 组相对论 RK4 电磁透镜自检 + 镜筒三项解析单测）。
  - `astro check`：35 个文件 **0 errors / 0 warnings / 0 hints**。
  - `astro build`：默认 `/` 与 `ATLAS_BASE=/sem-atlas/` 子路径双构建均成功，`dist/assets/` 精准仅输出第三篇引用的 27 张 PNG（不拷贝 `.excalidraw.md`）。
  - `verify-fidelity.mjs`：对照只读原稿核验 19 标题、374 公式源（含 27 块级）、27 张原图顺序与宽高、30 处短语锚点、21,728 字作者纯文本 100% 一致，0 处残留 `**` 星号。
- **本地浏览器实机走查（首轮审片 + 修正后二次复核）**：
  - 覆盖 `1440×900`（浅/暗色）、`1156×800`、`390×844`：首页 8 篇目录与三维整机、未迁入点击提示、第三篇 918px 版心、27/27 作者原图加载、7 站三维与 5 项二维图解、第二节双栏并读、`?deflect=4` 同步、`#find` 无重复项与搜索、原图两段缩放、零控制台报错、零失败网络请求、全视口零水平溢出。
  - 首轮审片发现并已修复：全屏弹窗内 `ResizeObserver` 绑定时机导致引线未随全屏尺寸重算（改用 Svelte `$effect` 响应式观察 + 弹窗展开/关闭下一帧重绘，二次截图复核引线精准落点）；未滚动前直点“球差”短语受 `client:visible` 延迟影响（7 站改为 `client:idle` 轻量注册 + `chapterBridge` 排队兜底，二次复核首击即开）；390px 首页整机底部底座略贴边（窄屏视场微调至 `31.5`，二次截图复核完整居中）。
- **未测项与待用户裁决**：真实触控手机手感、禁用 JS / 禁用 WebGL 2 浏览器实测、长时间交互帧率与显存曲线、`public/images/home/sem-column-still.png` 替换为同构图纯三维渲染静态首帧，以及用户对首页三维整机细节与下一阶段优先级的选择。

## 下一次如何更新

进入下一阶段（全书其余 7 篇静态迁入 + 全站索引，或新章节交互精修）后，按验证结果同步更新本页与 [STATUS](STATUS.md)；每迁入一章须把该章纳入自动化保真门禁。
