# 第四篇 · 六大像差与低电压破局

[作者原稿](../04-六大像差与低电压破局.md) · [出版工作稿](../src/content/chapters/04-aberrations-and-low-voltage.mdx) · [像差物理内核](../src/physics/aberration/) · [交互源码](../src/experiments/ch04/) · [离线数值基准](../simulation/aberration/reference.json) · [验收记录](CHAPTER_04_CHECKS.md)

## 贯穿三至六篇与第八篇的闭环

第四篇承接第三篇 [lens-field.json](../public/data/lens-field.json) 轴对称软铁极靴磁场与相对论 RK4 轨迹内核，将六大像差与低电压束减速统一进纯 TypeScript 电子光学与二维束斑 PSF 模型：

- **向第五篇传递**　束减速站复用第五篇输运 Worker。本站与第五、六篇共用未按显示取整的着陆能量。1～30 keV 以外或倾斜带偏压时停止输运。详见[低能链复验](CHAPTER_04_CHECKS.md#低能链复验)。第五篇低能工况也可反向进入第四篇对照。
- **向第六篇传递**：统一束斑站、光阑权衡站与束减速站可将真实二维非高斯/各向异性 `ProbeOpticalSpec` 传入[第六篇](CHAPTER_06.md)四道关卡与边缘/频谱测量站，经同一套二维 FFT 线性卷积链作用在标准纳米标样上。
- **从第六篇反向追溯**：第六篇测量站处于失焦、像散、空放大或导入束斑状态时，可一键带着当前诊断条件回溯至第四篇统一束斑站，定位镜筒内光学成因并动手消像散，再点顶部「返回原句」精准回到第六篇。
- **与第八篇推导联动**：各站页脚直连第八篇球差 $3/4$ 焦移、八极消像散器、$2\times$ 电流纹波、RSS 最优张角与电子斯涅尔定律推导。

## 怎样审阅

在正式站点打开 `/chapters/04-aberrations-and-low-voltage/`。先在实验 01 点「像散与 90° 翻转」来回切欠焦/过焦并「俯视八极消像散器」，再试「未知像散消像散练习」与「真实磁场 RK4 验证」；接着点「用当前束斑核检查第六篇四道关卡 ↗」核对非对称束斑传入第六篇，再在第六篇测量站选「像散」点「追溯此模糊的电子光学成因（第四篇）↗」并「返回原句」。在实验 03 对比 10 kV / 1 kV 与 2 nA 大束流右移；在实验 04 比较短 WD 2 mm、拉长 WD 10 mm、枪内减速与荷电镜面反射，再带当前着陆能量去第五篇追踪轨迹。

| 正文落点与 ID | 原句入口 | 一次能分辨的变化 |
|---|---|---|
| 第二节 `fig04_04c` 前 · `ch04-spot-lab` | 最小弥散圆、球差带来的模糊、严格旋转 90°、消像散器、磁极方位与实际挤压/拉伸主轴、跑得快的电子、色差瞬间暴涨 20 倍、物镜线圈电流抖动 | 球差高斯焦面 vs ¾ 最佳欠焦光晕；像散穿焦 90° 翻转与 Stig X/Y 归零；快电子受力更大但曲率半径更大；电流纹波 2× 惩罚；第三篇真实磁场 RK4 实证 |
| 第三节 `fig04_07` 后 · `ch04-offaxis-lab` | 单边小尾巴、四个角却隐约发虚、动态聚焦、枕形畸变、螺旋畸变 | 彗差单边偏移 vs 像散双边对称；场曲九宫格中心/四角焦移与动态聚焦拉平；畸变只歪网格、角落局部高倍颗粒依然锐利；第三篇磁场单/双偏转畸变对照 |
| 第四节 `fig04_08` 后 · `ch04-tradeoff-lab` | 最大短板、几何束斑、衍射极限、两个灾难同时爆发 | 显式区分固定目标束流 vs 固定聚光镜换光阑；双对数四项幂律与短板方差占比；2 nA 最优点右移与 1 kV 瓶颈切换；RSS 预算与二维 PSF 数值指标分开核对 |
| 第五节 `fig04_09b` 后 · `ch04-deceleration-lab` | 枪内减速、高速过镜筒，落地前急刹车、静电浸没透镜、能量过滤栅网、变成电子反射镜 | 枪内减速 vs 样品台束减速沿轴能量曲线；磁物镜色差 $R^{3/2}$ 压低后间隙静电项 $2L/(R+\sqrt{R})$ 接管；第五篇 1 keV 模拟作用区；SE/BSE 过滤分流与过荷电镜面反射 |

## 物理模型与科学证据边界

1. **真实磁场 RK4 数值追迹**（[lens-trace.ts](../src/physics/aberration/lens-trace.ts)）：复用第三篇 `lens-field.json`（2 mm 孔径教学软铁极靴）与相对论洛伦兹方程，扩展通用三维初态与缝隙区无散无旋解析磁四极微扰场 $\Phi_m = e(z)[g_x xy + \frac{1}{2}g_y(x^2-y^2)]$。轴对称平行入射与第三篇 `traceLensRay` 数值一致（误差 $< 10^{-10}\text{ mm}$）。用于实证 $B_z(r,0)$ 外强内弱、最小弥散圆约 ¾ 欠焦与约 4× 缩斑、15 kV 下相对论电流/电压焦移比 $-1.972\times$、四极 $45^\circ$ 力轴偏转及离轴单/双偏转畸变差异；该 mm 尺度教学透镜不能等同于商用物镜标定。
2. **解析像差与 RSS 权衡**（[optical-model.ts](../src/physics/aberration/optical-model.ts)）：与第四、八篇统一口径，采用 $d_d = 0.61\lambda/\alpha$、$d_s = \frac{1}{2}C_s\alpha^3$、$d_c = C_c\alpha\sqrt{(\Delta E/E_0)^2+(\Delta V/V)^2+(2\Delta I/I)^2}$、$d_g = \frac{2}{\pi\alpha}\sqrt{I_p/\beta}$（亮度 $\beta = B_r V$），闭式求解 $3B^2\alpha^8 + K^2\alpha^4 - (A^2+C_I^2) = 0$。不含空间电荷 Boersch 展宽与杂散场。
3. **统一二维束斑 PSF 引擎**（[psf.ts](../src/physics/aberration/psf.ts)）：1600 条等权分层圆瞳射线计算三阶像差落点（离焦、球差、残余像散、彗差），经 9 点 Gauss-Hermite 色差能量积分后，在 $2n\times 2n$ 零填充频域卷积精确艾里核 $[2J_1(k\alpha r)/(k\alpha r)]^2$ 与几何源高斯核，严格非负、能量守恒且无大像差相位混叠；窗外远尾保留在归一化分母中。采用非相干叠加，不模拟原子分辨相干干涉条纹。
4. **离轴模型与束减速运动学**（[off-axis.ts](../src/physics/aberration/off-axis.ts)、[deceleration.ts](../src/physics/aberration/deceleration.ts)）：主减速间隙采用匀强减速场解析运动学（电子斯涅尔定律 $\alpha_{\text{land}}=\sqrt{R}\alpha_{\text{col}}$、拉格朗日—亥姆霍兹不变量 $d\alpha\sqrt{V}$、间隙色差 $C_{c,\text{el}} = 2L/(R+\sqrt{R})$、过荷电反射转折高度与倒飞 SE/BSE 能沟）。极靴孔口弯曲等势面标明为结构场形示意；拉弧场强红线为教学工程警示，非特定机型击穿实测。

## 工程复算与多三维站管理

- 重建单章 MDX：`node scripts/convert-chapter.mjs 04`（调用 [enhance-chapter04.mjs](../scripts/enhance-chapter04.mjs) 校验 22 处唯一上下文短语，原稿与 `assets/` 零改动）。
- 复算离线数值基准：`node simulation/aberration/report.mjs`（加 `--write` 更新 [reference.json](../simulation/aberration/reference.json)）。
- 两个三维站（`spot-scene.ts`、`decel-scene.ts`）通过 [stage-slot.ts](../src/visualization/renderer/stage-slot.ts) 共享单一 `StageHub` WebGL2 上下文并绘制到各自视口快照画布，杜绝多三维站抢画布或展开弹窗黑屏；禁用 WebGL2 时仅三维窗静默降级，同站二维曲线与标样卷积保持可用。无脚本时呈现四张同源绘图区静帧 [public/images/ch04/](../public/images/ch04/)。

首页八极消像散入口使用 `?view=octupole#ch04-spot-lab`。首次打开采用 700 nm 寄生像散与俯视角，单独保存当前练习，常规束斑入口沿用原存档。参见[镜筒复验](CHAPTER_03_CHECKS.md)。

## 精修判断

**认知任务**　用受控对照判断模糊来自哪一项，再决定改变光学设置还是采集条件。镜面与能量传递已有[定向复验](CHAPTER_04_CHECKS.md#低能链复验)，倾斜场仍为示意。

| 站点 | 取舍与下一次验收 |
|---|---|
| spot | 保留焦前焦后、八极校正与未知像散练习。默认只显当前判据，详细分量按需展开。校正前后沿同方向测宽 |
| offaxis | 保留场点方向和理想像点对照。分清像点位移、局部变形与模糊，核对零视场极限 |
| tradeoff | 固定束流与固定缩倍分开展示。保留 U 形曲线，减少并列数字。按[宽度定义](PHYSICAL_QUANTITIES.md#宽度与分辨率)标明预算和数值 PSF 指标 |
| deceleration | 保留同着陆能量的枪内与样品减速对照。核实低能、镜面、零信号和跨章输入，错误状态应能退出并恢复上次有效例 |

验收时将 03 场表、05 输运、06 PSF 和 08 理论引用分别记录。二维 PSF 来自计算，截线测得的数值不能标作实机测量。

## 样品室装配对照

极靴通孔半径采用[第五篇共享基准](../src/physics/chamber.ts) 1.4 mm。过滤网丝为主束留出半径 0.32 mm 的中心通道，沿用本章简化构型。返回线与示例能窗仍为教学对照，未连接第五篇出射能谱。
