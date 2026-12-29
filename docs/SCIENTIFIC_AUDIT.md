# 全书科学审计

初审版本 `4fccbca`，复算环境 Node 26.14.0。只读命令均在仓库根目录运行。以下是重点审计样本，尚未逐式复算八篇。`SCI` 是可追溯的科学问题，`SEM` 是处理任务，`A` 是作者裁决。任务进度与原稿授权查[待办](BACKLOG.md)，物理定义查[量与单位](PHYSICAL_QUANTITIES.md)。

| 证据编号 | 对应任务 | 本轮最强证据 | 尚缺的结论 |
|---|---|---|---|
| [SCI-001](#sci-001) | SEM-05 | Au 单点外部理论对照与两种积分 | 跨能区、材料及最终图像偏差 |
| [SCI-002](#sci-002) | SEM-02 | [跨章实测](CHAPTER_04_CHECKS.md#低能链复验) | 其他传递边需独立复查 |
| [SCI-003](#sci-003) | SEM-01 | [轴向终态复验](CHAPTER_04_CHECKS.md#低能链复验) | 非轴向场解未覆盖 |
| [SCI-004](#sci-004) | SEM-04 | 正反励磁轨迹与角度复算 | 独立拉莫尔积分、越轴解释 |
| [SCI-005](#sci-005) | A-08、SEM-10 | 预算与图像指标的定义对照 | 逐站标签、近似误差与原稿裁决 |
| [SCI-006](#sci-006) | SEM-03、SEM-07 | 读出模型、单像素计数、四瓣独立积分与旋转复验 | 端到端标定 |
| [SCI-007](#sci-007) | SEM-11 | 圆瞳面积权重与纯离焦圆盘二阶矩 | 原综合实验和跨章历史口径的迁移 |

## SCI-001

### 金在低能区的输运截面

**追加。** 第四至六篇已提示金仅作模型趋势比较。四材料复算见[低能链复验](CHAPTER_04_CHECKS.md#低能链复验)，屏蔽近似保持原版，偏差尚未消除。

**P0 定量误导风险 · 新增模型**　[输运模型](../src/physics/electron-transport/model.ts) `sr-jl-1` 采用屏蔽散射近似。[追迹](../src/physics/electron-transport/transport.ts)逐次按当前能量抽样。该输入影响 05 输运、04 减速后作用区及 06 信号核。05 合成反差图另有固定响应，不能一概套用。

**外部依据**　Jablonski、Salvat、Powell，NIST NSRDS 64，Version 4.0 User’s Guide，2016 年 9 月，DOI `10.6028/NIST.NSRDS.64`。[原始指南](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=921195)印刷页 12，图 10 的 Au 表第 5 行，1000 eV 的 TCS 为 2.477 a₀²。已与指南内同能量的单点计算截图核对。此处 TCS 指输运截面。这里只引用公开示例中的一个理论对照点，未导入数据库。若拟分发截面表，先核对许可。

**如何复算**　用原子数密度把单位路径碰撞率换回每原子总弹性截面。输运截面为总弹性截面乘以 `1−cosθ` 的期望。令屏蔽参数为 α，按当前逆分布对均匀变量 u 从 0 到 1 积分，该期望为 `2α[(1+α) ln(1+1/α)−1]`。再以一百万个等宽小区间的中点直接调用角分布核验。

```sh
node --input-type=module -e "
import { medium, materials, cosine, modelVersion } from './src/physics/electron-transport/model.ts'
const gold = medium('Au')
const density = 602.214076 * materials.Au.rho / materials.Au.A
const bohrNm = 0.05291772109
const energyEv = 1000
const total = gold.rate(energyEv) / density / bohrNm ** 2
const alpha = gold.screen / energyEv
const analytic = total * 2 * alpha * ((1 + alpha) * Math.log1p(1 / alpha) - 1)
let sum = 0
const steps = 1000000
for (let index = 0; index < steps; index++) {
  sum += 1 - cosine(alpha, (index + 0.5) / steps)
}
console.log(modelVersion, analytic, total * sum / steps, analytic / 2.477)
"
```

两种算法均得约 13.726409 a₀²，模型与参考之比约 **5.54**。输出多位小数供回归定位。两次积分共用同一散射假设，独立物理参照来自图 10。不能据此把沉积深度、背散射率或图像分辨率除以 5.54。增加轨迹数不会消除模型差异。

**下一次判断**　固定材料、能量、散射角定义，先把总截面与输运截面分表对照。再比较作用区和出射统计，报告种子间离散度与独立参考偏差。没有可靠数据覆盖的区域保留定性说明，避免给出精度承诺。切换模型时重建 04、05、06 的共同基准，保留旧模型版本和差异说明。

## SCI-002

### 着陆能量在传递时改变

**已修正。** 以下记录对应 `4fccbca`。新版本保留原始能量与材料，超域停止传递。见[低能链复验](CHAPTER_04_CHECKS.md#低能链复验)。

**P1 跨章断裂 · 实现已定位**　[DecelLab](../src/experiments/ch04/DecelLab.svelte) 的 `runTransport` 与发给 `transport`、`resolution` 的两个 `transfer` 使用不同取值规则。10 kV、负偏压幅值 8.5 kV、无额外荷电时，着陆 1.5 keV，本站输运使用 1.5，跨章发出 2。若为 0.5 keV，本站和发出值都受限至 1。前者展示舍入，后者展示有效域，两类问题要分测。

早期全书审查按 P0 处理，后续组件审查记为 P1。若接收页将替代工况标成原值并给出定量结论，按 P0 处理。复验应分别抓取发送值、接收值、Worker 输入、读数和返回现场。测试集及处理条件见[SEM-02](BACKLOG.md#优先核实)。

## SCI-003

### 镜面反射和轨迹终点

**已修正水平轴向反例。** 当前[独立测试](../src/physics/aberration/landing.test.ts)检查临界零点、两侧轨迹和转折位置。以下为旧版记录。

**P0 内核冲突 · 已复现**　[减速模型](../src/physics/aberration/deceleration.ts)中，汇总状态对剩余能量 ≤ 0.02 keV 判镜面，追迹在 > 0.0001 keV 仍落地。直接运行[SEM-01 的四组对照](BACKLOG.md#优先核实)，5 kV 与 4.99 kV、零倾角、中心射线的结果同时给出镜面和到达样品面。

下一步先区分零轴向动能、数值保护阈值与模型低能下限。逐项核对轨迹、信号、消息和跨章入口。非零入射角要区分法向与总动能。尚未证明现有网页滑块能输入该差值。界面步进限制不能替代内核边界测试。

## SCI-004

### 电子过焦时的角度

**P1 误读风险 · 数值已复现**　[射线积分](../src/physics/lens-ray.ts)展开横向位置 `atan2(y,x)` 的变化。[导览](../src/stores/chapter-bridge.ts)含固定的约 45° 描述。先检查这句话绑定哪些参数，再决定改为动态值还是限定为原例。

```sh
node --input-type=module -e "
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
registerHooks({resolve(name, context, next) {
  return next(name === './lens-field' ? './lens-field.ts' : name, context)
}})
const { traceLensRay } = await import('./src/physics/lens-ray.ts')
const field = JSON.parse(readFileSync('public/data/lens-field.json', 'utf8'))
for (const amps of [1.8, -1.8]) {
  const ray = traceLensRay(field, 0.12, amps, 15, 0.04)
  console.log(amps, ray.focus, [4,6,8,10,15].map(zMm => {
    const point = ray.out.find(sample => Math.abs(sample.z - zMm) < 1e-6)
    return (point.theta * 180 / Math.PI).toFixed(2)
  }))
}
"
```

命令只为当前 Node 进程补齐相对导入扩展名。固定 15 kV、初始半径 0.12 mm、步长 0.04 mm，两极性最近轴坐标均约 9.62176 mm。

| 电流 | z=4 mm | 6 mm | 8 mm | 10 mm | 15 mm |
|---|---:|---:|---:|---:|---:|
| +1.8 A | 43.97° | 44.37° | 44.33° | −134.30° | −135.24° |
| −1.8 A | −43.97° | −44.37° | −44.33° | 134.30° | 135.24° |

这组数值描述位置方位的变化。近轴点两侧位置向量可近乎反向，不能从中断言电子突然反向旋转。后续并排记录横向位置、速度方向、带符号像高和近轴拉莫尔参考积分。轴上方位无定义。另测 1.08 mm 导览入射和零励磁，避免混用两个例子。

## SCI-005

### 束斑与分辨判据

**P1 定义审查 · 作者层与实现分开**　[第八篇原稿](../08-电磁透镜完整数学推导.md)第 969、973 行的表述见 A-08。[标量预算](../src/physics/aberration/optical-model.ts)使用 `0.61 λ/α`，[二维 PSF](../src/physics/aberration/psf.ts)另算包围能量。两者数值不相等不构成自动失败。先按[宽度定义](PHYSICAL_QUANTITIES.md#宽度与分辨率)确定比较对象。

复验从圆对称高斯开始。其 D50 与截面 FWHM 恰好相同，单测只有这个样本会漏掉混用。再试非高斯长尾、像散、窗口截断及双峰。分别记录采样间距、能量分母、中心、方向、测不出的情形。03、04、06 的标签可独立核查，原稿继续保留。

## SCI-006

### 从分瓣收集到像素

**追加复验**　[四瓣实验](CHAPTER_05_CHECKS.md#四瓣与样品室复验)已按独立扇区计算。原左右方向遮挡在行 162 列 56、57 的同斜率铜坡上因 1.11×10⁻¹⁶ µm 的高度差给出不同判定，现对共面掠射保留 10⁻¹² µm 容差。此处的 20 keV 材料系数与 SCI-001 的截面模型各自独立。

**历史反例 · 局部计算已复现**　[第五篇](CHAPTER_05.md)的样品室有四扇区，成像响应只有 L、R 两路。[像素测试](../src/physics/imaging/pixel.test.ts)检查的是固定 SE 响应下的计数链。它无法证明 A、B、C、D 的独立收集效率。SEM-03 需分别检验立体结构、方向响应和通道代数。

```sh
node --input-type=module -e "import { recordFrame } from './src/physics/imaging/pixel.ts'
console.log(recordFrame(501, 1, 0).at(25800))"
```

本次得到 P03、Cu，列 200、行 80，时间 25800～25801 µs，期望约 29.21，观测 29，灰度 118。复查前提和后续跨章动作见[路径 B](LEARNING_PATHS.md#路径-b)。计数模型的泊松前提需与原稿 A-05 分开评价。

## SCI-007

### 等面积光瞳的径向权重

`4cd1257` 的 [getPupilSamples](../src/physics/aberration/psf.ts) 按 ρ² 等间隔取 20 环，各环面积相等，每环样本数却取 4(2m+1)，每条线权重相同。最外环与最内环的总权重比为 39，均匀照明时应为 1。这个取样会影响能量分布和双圆盘剖面，不能仅靠增加环数消除。

本次保留既有默认值，第四篇新导览使用 `uniformPupil:true`，同样的 1600 条线按每环 80 条分配。开启后传入第六篇的规格也带此选项。10 kV、14 mrad、Cs = 2 mm、0.4 nm 源像、仅球差与衍射、近轴焦面，32 nm 窗口 D₅₀ 在旧权重为 6.684 nm、均匀口径为 4.216 nm。−294 nm 处分别为 1.839 与 2.107 nm。纯离焦、无衍射、无源宽时圆盘半径 7 nm，均匀分布的半径平方均值为 24.5 nm²，另有[独立测试](../src/physics/aberration/focus-study.test.ts)。这属于实验取样差异，原文未改。

## 追加与结案

保留编号、产品提交、模型版本、原始输入、参考来源与页码、命令、结果、误差口径、影响路径和未验证范围。结案补修订提交、反例回归与读者路径复查。若新证据推翻旧结论，写明旧结论失效的条件。作者文字或图片疑点集中交给[作者裁决](BACKLOG.md#作者裁决)，不随实验修订改写。
