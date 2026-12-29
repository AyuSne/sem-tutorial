# 从这里接手 SEM Atlas

交互改动交付前按[精修审查](docs/QUALITY.md#精修审查)亲自走查。运行 `npm run verify:review` 生成成品站证据，命令通过后还要审片。当前脚本覆盖范围见[浏览器复验](docs/QUALITY.md#浏览器复验)。

让读者能沿着电子束理解整台扫描电镜，也能指着图像中的一个像素反推它如何产生。保留决定物理过程的部件和级数，允许简化制造细节。交互优先解释原图难以表达的变化。

## 前五分钟

1. 读 [AGENTS.md](AGENTS.md)，在独立仓库执行下列命令。确认顶层目录为 `sem-tutorial`，辨认工作区与暂存区已有改动。上层应用不参与运行。
2. 读 [最近交接](docs/HANDOFF.md) 和 [全书状态](docs/STATUS.md)。前者说明上次停在哪里，后者列八篇能力、入口与证据。若代码比交接新，先查变化，再判断哪些结论仍成立。
3. 依用户当前任务选读下表的一行。读 [待办与裁决](docs/BACKLOG.md) 中相关条目，需选题时对照[长期路线](docs/ROADMAP.md)，先复现一项。只要思路时停在方案。上次建议不自动代表本次授权。

```sh
git rev-parse --show-toplevel
git status --short --branch
git diff --stat
git diff --cached --stat
git log -5 --oneline
```

## 运行正式站

在仓库根目录使用 Node 和 npm。已验证环境见[镜筒复验](docs/CHAPTER_03_CHECKS.md)。首次安装或锁文件变化时运行 `npm ci`，它会重建本地依赖。已有匹配依赖时直接运行 `npm run dev`。使用本次终端显示的地址，旧会话的端口、浏览器、缓存和临时脚本都可能消失。全文搜索需要构建索引，见[本地复验](docs/QUALITY.md#本地复验)。

首页点「放大电子枪 → 空间电场」，比较杯极 −200 V 与 −500 V，再点「电子行程」看表面发射、过孔或折返。选肖特基后试 1 kV 出枪，在减速段打开电场，再回到原进度。

首页可切「看外观」与「看半剖」，在同一角度检查法兰与电极。点「放大电子枪」再点「电子行程」，比较热枪两档偏压或肖特基两档出枪电压。

也可在首页点「沿束观察」，从发射端走到样品；也可「放大电子枪」切肖特基，点引出极、尖端和沿孔看，再次沿孔看恢复原视角。镜筒可点「放大镜筒」，比较机械、三级与四级选孔，进入选孔实验再返回。也可从第八篇折叠证明检查纯阅读路径。正式页面由 [src](src/) 和 [出版脚本](scripts/) 生成。根路径构建在 `dist/`，子路径构建在 `dist-subpath/`。两者分别按构建时的 `ATLAS_BASE` 预览。

**保护范围**　根目录 01～08 原稿、[assets](assets/)、[第一阶段样稿](第一阶段-视觉样稿/index.html)和[第三篇独立版](第三篇-电磁透镜精修/index.html)保持原样。历史样版可直接打开作比较。第七篇已有[限定出版删节](docs/CHAPTER_07.md#作者授权范围)，不扩展到其他内容。原稿疑点记录位置和证据，等作者裁决。静态发布准备与对外操作分开。

## 任务导航

| 本次任务 | 先查 | 再核对 |
|---|---|---|
| 任一章的内容、实验、模型 | [八篇与实验索引](docs/STATUS.md#八篇与实验索引) | 对应章节档案、原稿原图、正式 MDX、实现与分版验收 |
| 首页、整机和镜筒 | [整机部件与构型](docs/INSTRUMENT.md)、[第三篇正式工程](docs/CHAPTER_03.md) | [场景与部件](src/instrument/)、[复验与浏览器截图](docs/CHAPTER_03_CHECKS.md) |
| 科学复算与单位 | [科学审计](docs/SCIENTIFIC_AUDIT.md)、[物理量字典](docs/PHYSICAL_QUANTITIES.md) | 先核验版本和输入，复算后再判断原因与影响 |
| 全书整合与长期选题 | [四条探索路径](docs/LEARNING_PATHS.md)、[建设路线](docs/ROADMAP.md) | 区分已带参、只能跳转、需手动对照和候选增强 |
| 解释作者的选择或设计取舍 | [项目偏好](docs/PROJECT.md)、[决策](docs/DECISIONS.md) | [参考画板](docs/REFERENCES.md)、[网站设计参考](网站设计参考/一些设计的参考.md) |
| 阅读、版式、交互及科学表达 | [设计规范](docs/DESIGN_SYSTEM.md)、[可视化](docs/VISUALIZATION.md) | [工作方法](docs/PLAYBOOK.md)、[最初方案](SEM-Atlas-项目设计与技术方案.md) |
| 参数传递、返回、检索、静态路径 | [架构](docs/ARCHITECTURE.md) | [状态管理](src/stores/)、[章节数据](src/data/)、[第八篇](docs/CHAPTER_08.md) |
| 验收、维护与交班 | [验收](docs/QUALITY.md)、[交接方法](docs/PLAYBOOK.md#跨会话交接) | 当前版本原始输出与未验证边界 |

## 更新规则

| 信息 | 维护位置 |
|---|---|
| 上次进展、工作区、下一步 | [HANDOFF](docs/HANDOFF.md) 只留最近一棒，旧记录可用 `git log -p -- docs/HANDOFF.md` 查看 |
| 现有能力、新章或入口变化 | [STATUS](docs/STATUS.md) 维护总索引，章节内部实现写入对应的 `CHAPTER_NN.md` |
| 部件、探索或里程碑改变 | [INSTRUMENT](docs/INSTRUMENT.md) 维护 INS 部件，[LEARNING_PATHS](docs/LEARNING_PATHS.md) 维护读者任务，[ROADMAP](docs/ROADMAP.md) 维护阶段依赖 |
| 科学争议与定义变更 | [SCIENTIFIC_AUDIT](docs/SCIENTIFIC_AUDIT.md) 维护 SCI 证据与反例，[PHYSICAL_QUANTITIES](docs/PHYSICAL_QUANTITIES.md) 维护可比条件 |
| 未解决问题、假设和作者裁决 | [BACKLOG](docs/BACKLOG.md) 保留编号、证据和结案条件，解决后链接复验 |
| 模型、浏览器和截图 | 对应 `CHAPTER_NN_CHECKS.md` 或章内复验段，保留测试版本与局限。机理或接口变化再更新 [ARCHITECTURE](docs/ARCHITECTURE.md) |
| 明确偏好与选型 | [PROJECT](docs/PROJECT.md) 记录作者意图，[DECISIONS](docs/DECISIONS.md) 说明取舍。历史截图和通过测试均不能替代用户认可 |

[信息标记与编号](docs/PLAYBOOK.md#信息与版本)区分用户决定、事实、旧证据和建议。只改受影响的记录。只读讨论无需改文档。交接前按[独立接手演练](docs/QUALITY.md#独立接手演练)检查入口。

## 新会话可以直接这样说

> 从 sem-tutorial/START_HERE.md 接手，先核实 Git、最近交接和本次任务的现有证据。这次只做【任务或待办编号】。保留原稿、assets 和历史样版，交付时分别说明验证结果和未测边界。
