# 从这里接手 SEM Atlas

**目标**　让读者能沿着电子束理解整台扫描电镜，也能指着图像中的一个像素反推它如何产生。作者原文负责讲解。可视化专门补足读者脑中难以形成的画面。

## 前五分钟

本轮正式工程从首页「放大镜筒」开始。运行 `npm run dev`，在终端给出的本地地址切换机械、三级与四级选孔，点部件进入第三、四篇。先看[镜筒数值与浏览器复验](docs/CHAPTER_03_CHECKS.md)。下方双击打开的独立版只用于历史对比。

1. 在 `sem-tutorial` 打开项目，读 [协作约定](AGENTS.md)、[当前状态](docs/STATUS.md)、[最近交接](docs/HANDOFF.md)。若只能读少量上下文，先读这三份，再读下表的一行。
2. 检查 `git status --short`、`git log -3 --oneline`。核实眼前任务对应哪个目录。**只需体验时，直接在浏览器打开[第三篇独立精修版](第三篇-电磁透镜精修/index.html)**。保留与上一级 assets 的相对路径，无需安装或启动服务。
3. 依次试一下“拆解”、正文“进门先转圈”、正文“球差”。切换观察面，再返回原句。时间紧时先看[图文并读截图](第三篇-电磁透镜精修/预览/原文联动.png)和[截面截图](第三篇-电磁透镜精修/预览/束斑截面.png)。这两张展示了工作方式，审美仍待用户评价。
4. 明确本轮交付对象、不能变的内容和验证方式。用户最新明确要求优先于本手册里的默认建议。对已有判断有异议，先拿出对照和证据。

## 任务导航

| 这次要做什么 | 优先读什么 | 去哪里核对 |
|---|---|---|
| 理解用户口味、决定范围 | [项目与偏好](docs/PROJECT.md)、[决策](docs/DECISIONS.md) | [原始设计参考](网站设计参考/一些设计的参考.md) |
| 改首页、中文阅读、动效 | [设计规范](docs/DESIGN_SYSTEM.md)、[参考画板](docs/REFERENCES.md) | [A 版首页](第一阶段-视觉样稿/画板/A首页.png)、[宽版实图](第一阶段-视觉样稿/宽版.png) |
| 改第三篇实验、公式、模型 | [第三篇档案](docs/CHAPTER_03.md)、[验收](docs/QUALITY.md) | [模型参数与数值记录](第三篇-电磁透镜精修/阅读与模型说明.md)、[第三篇原文](03-电磁透镜与扫描系统.md) |
| 第二篇电子源与枪体 | [第二篇档案](docs/CHAPTER_02.md)、[复验记录](docs/CHAPTER_02_CHECKS.md) | [发射](src/physics/emission.ts)、[静电](src/physics/gun.ts)、[六站](src/experiments/ch02/) |
| 第一篇尺度与逐点成像 | [第一篇档案](docs/CHAPTER_01.md)、[验收记录](docs/CHAPTER_01_CHECKS.md) | [像素记录](src/physics/imaging/pixel.ts)、[五站源码](src/experiments/ch01/) |
| 第四篇像差、束斑与束减速 | [第四篇档案](docs/CHAPTER_04.md)、[验收记录](docs/CHAPTER_04_CHECKS.md) | [像差基准](simulation/aberration/reference.json)、[像差内核](src/physics/aberration/)、[四站源码](src/experiments/ch04/) |
| 第五篇散射、探测与计数 | [第五篇档案](docs/CHAPTER_05.md)、[验收记录](docs/CHAPTER_05_CHECKS.md) | [输运基准](simulation/transport/reference.json)、[四站源码](src/experiments/ch05/) |
| 第六篇分辨率、采样与扫描 | [第六篇档案](docs/CHAPTER_06.md)、[验收记录](docs/CHAPTER_06_CHECKS.md) | [配准记录](simulation/imaging/reference.json)、[成像内核](src/physics/imaging/) |
| 第七篇真空、伪影与手动诊断 | [第七篇档案](docs/CHAPTER_07.md)、[验收记录](docs/CHAPTER_07_CHECKS.md) | [环境模型](src/physics/environment/)、[五站源码](src/experiments/ch07/)、[出版删节](src/publishing/chapter07.mjs) |
| 给某段加交互、制作新组件 | [融合与科学表达](docs/VISUALIZATION.md)、[操作手册](docs/PLAYBOOK.md) | 对应原稿和配图，再查[各组件观察任务](SEM-Atlas-项目设计与技术方案.md#每个组件独有的观察任务) |
| 做整机、索引、正式工程 | [架构](docs/ARCHITECTURE.md)、[决策](docs/DECISIONS.md) | [总体方案](SEM-Atlas-项目设计与技术方案.md)里的八篇教学设计、整机与术语部分 |
| 只做审查、发布检查或交接 | [验收](docs/QUALITY.md)、[操作手册](docs/PLAYBOOK.md) | 对应版本实际页面、源码、变更记录和未决项 |

长篇[项目设计与技术方案](SEM-Atlas-项目设计与技术方案.md)保留完整愿景、教学分镜和技术比较。它写于样稿之前。遇到时间差，例如正文宽度、技术落地、完成度，以用户后续明确选择和现场核验结果为准。发现矛盾时分清“应当怎样”和“现在怎样”，更新失准的记录。

## 给新对话的一句话

> 请从 sem-tutorial/START_HERE.md 接手 SEM Atlas，先核实本轮相关的文件与验收状态。今天只做【具体任务】。保持八篇原文与配图完整，交付时说明验证依据和仍需我判断的地方。

需要先看方案时，可另加“本轮只讨论，请等我确认再改文件”。使用不自动识别 AGENTS.md 的工具时，直接指定上述入口即可。

## 更新规则

| 变化 | 只在这里维护事实 | 其他位置怎样处理 |
|---|---|---|
| 用户明确选择或否决 | [PROJECT](docs/PROJECT.md) 记偏好，[DECISIONS](docs/DECISIONS.md) 记有取舍的决定 | [REFERENCES](docs/REFERENCES.md) 链接证据，说明认可范围 |
| 版式、交互或科学表达规则改变 | [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) 或 [VISUALIZATION](docs/VISUALIZATION.md) | 用具体例子补充验收，避免多份规则互相矛盾 |
| 代码、模型或试验变化 | 对应章节档案，现有 [CHAPTER_03](docs/CHAPTER_03.md)、[CHAPTER_04](docs/CHAPTER_04.md)、[CHAPTER_05](docs/CHAPTER_05.md) 和 [CHAPTER_06](docs/CHAPTER_06.md) | 输入、误差和验证结果放在模型记录，架构文档记录跨章约定 |
| 实现进度、已知问题、下一步 | [STATUS](docs/STATUS.md) 维护持久状态，[HANDOFF](docs/HANDOFF.md) 只留最近交接 | 旧交接保存在 Git 历史。只改发生变化的部分 |

只读咨询无需机械更新。文档中的路径从所在文件出发，命令默认在项目根目录运行。提交前查失效链接、误改原稿、遗漏的依赖。新章节真正开工后再按第三篇档案的分工建档。
