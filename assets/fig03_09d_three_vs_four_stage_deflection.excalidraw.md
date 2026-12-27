---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
电子束选孔怎么回到主光轴？——三级偏转 vs 四级偏转

核心目标：电子束离开光阑进入物镜前，必须同时满足「位置归零 x = 0」且「倾角归零 θ = 0」

1

三级偏转（D1 + D2 + D3）：紧凑经典方案

对称间距 (b = c) 下偏转角比例为 1 : -2 : 1，但斜着穿孔

主光轴 (x=0, θ=0)

D1：选孔 (+θ₁)

偏转角 θ₁ = r / a

固定光阑板

D2：拉回 (-2θ₁)

把束往光轴折返

D3：掰直 (+θ₁)

消除剩余倾角！

无 D3 会斜着冲出去

斜着穿过左孔
（倾角 θ₁）

a

b

c

当 b = c 时：
θ₁:θ₂:θ₃ = 1:-2:1

恢复 x=0, θ=0 ✓

优点：紧凑省高度 ｜ 短板：斜穿光阑孔，厚板/极小孔易遮挡

2

四级偏转（上游双偏转 + 下游双偏转）：垂直穿孔

上游纯平移垂直穿孔，下游反向纯平移归轴，位置与角度完全解耦

主光轴 (x=0, θ=0)

D1：往左推 (+θ)

D2：立刻掰直 (-θ)

上游纯平移！

固定光阑板

D3：往右拉 (-θ)

D4：回轴掰直 (+θ)

下游反向平移！

严格垂直穿孔
θ = 0，不刮壁！

上游双偏转
(Shift 选孔)

下游双偏转
(Shift 归轴)

恢复 x=0, θ=0 ✓

优点：垂直穿孔零截断、易标定 ｜ 代价：更占轴向空间与通道

为什么单级/两级都不行？

单级只能选孔，出去越偏越远；两级虽能拉回光轴 (x=0)，但到达光轴时仍带着斜角 (θ≠0)。

三级是「回轴 + 掰直」的最小配置（1:-2:1）；四级则进一步把「穿孔时的斜角」也消掉，让电子束垂直穿过每一个孔。

%%
# Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "sem-tutorial",
  "elements": [
    {
      "id": "r_1",
      "type": "rectangle",
      "x": 0,
      "y": 0,
      "width": 1140,
      "height": 740,
      "strokeColor": "transparent",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "t_2",
      "type": "text",
      "x": 44,
      "y": 22,
      "width": 920,
      "height": 35,
      "text": "电子束选孔怎么回到主光轴？——三级偏转 vs 四级偏转",
      "originalText": "电子束选孔怎么回到主光轴？——三级偏转 vs 四级偏转",
      "fontSize": 26,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F2D3A",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_3",
      "type": "text",
      "x": 44,
      "y": 58,
      "width": 960,
      "height": 19,
      "text": "核心目标：电子束离开光阑进入物镜前，必须同时满足「位置归零 x = 0」且「倾角归零 θ = 0」",
      "originalText": "核心目标：电子束离开光阑进入物镜前，必须同时满足「位置归零 x = 0」且「倾角归零 θ = 0」",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_4",
      "type": "line",
      "x": 44,
      "y": 86,
      "width": 1052,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          1052,
          0
        ]
      ],
      "strokeColor": "#CBD5E1",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_5",
      "type": "line",
      "x": 44,
      "y": 86,
      "width": 86,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          86,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_6",
      "type": "line",
      "x": 570,
      "y": 104,
      "width": 0,
      "height": 490,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          490
        ]
      ],
      "strokeColor": "#CBD5E1",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "e_7",
      "type": "ellipse",
      "x": 48,
      "y": 104,
      "width": 28,
      "height": 28,
      "strokeColor": "transparent",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_8",
      "type": "text",
      "x": 57,
      "y": 107,
      "width": 20,
      "height": 22,
      "text": "1",
      "originalText": "1",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#FFFFFF",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_9",
      "type": "text",
      "x": 86,
      "y": 103,
      "width": 410,
      "height": 24,
      "text": "三级偏转（D1 + D2 + D3）：紧凑经典方案",
      "originalText": "三级偏转（D1 + D2 + D3）：紧凑经典方案",
      "fontSize": 18,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F2D3A",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_10",
      "type": "text",
      "x": 86,
      "y": 130,
      "width": 430,
      "height": 17,
      "text": "对称间距 (b = c) 下偏转角比例为 1 : -2 : 1，但斜着穿孔",
      "originalText": "对称间距 (b = c) 下偏转角比例为 1 : -2 : 1，但斜着穿孔",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_11",
      "type": "line",
      "x": 266,
      "y": 158,
      "width": 0,
      "height": 366,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          366
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_12",
      "type": "text",
      "x": 274,
      "y": 154,
      "width": 115,
      "height": 15,
      "text": "主光轴 (x=0, θ=0)",
      "originalText": "主光轴 (x=0, θ=0)",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_13",
      "type": "rectangle",
      "x": 156,
      "y": 182,
      "width": 32,
      "height": 24,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_14",
      "type": "rectangle",
      "x": 344,
      "y": 182,
      "width": 32,
      "height": 24,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_15",
      "type": "text",
      "x": 384,
      "y": 183,
      "width": 125,
      "height": 16,
      "text": "D1：选孔 (+θ₁)",
      "originalText": "D1：选孔 (+θ₁)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#D95D39",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_16",
      "type": "text",
      "x": 384,
      "y": 199,
      "width": 125,
      "height": 15,
      "text": "偏转角 θ₁ = r / a",
      "originalText": "偏转角 θ₁ = r / a",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_17",
      "type": "rectangle",
      "x": 138,
      "y": 282,
      "width": 64,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_18",
      "type": "rectangle",
      "x": 222,
      "y": 282,
      "width": 32,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_19",
      "type": "rectangle",
      "x": 278,
      "y": 282,
      "width": 32,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_20",
      "type": "rectangle",
      "x": 330,
      "y": 282,
      "width": 64,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "t_21",
      "type": "text",
      "x": 400,
      "y": 279,
      "width": 75,
      "height": 15,
      "text": "固定光阑板",
      "originalText": "固定光阑板",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_22",
      "type": "rectangle",
      "x": 156,
      "y": 323,
      "width": 32,
      "height": 24,
      "strokeColor": "#B45309",
      "backgroundColor": "#FEF3C7",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_23",
      "type": "rectangle",
      "x": 344,
      "y": 323,
      "width": 32,
      "height": 24,
      "strokeColor": "#B45309",
      "backgroundColor": "#FEF3C7",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_24",
      "type": "text",
      "x": 384,
      "y": 324,
      "width": 125,
      "height": 16,
      "text": "D2：拉回 (-2θ₁)",
      "originalText": "D2：拉回 (-2θ₁)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#B45309",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_25",
      "type": "text",
      "x": 384,
      "y": 340,
      "width": 125,
      "height": 15,
      "text": "把束往光轴折返",
      "originalText": "把束往光轴折返",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_26",
      "type": "rectangle",
      "x": 156,
      "y": 464,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_27",
      "type": "rectangle",
      "x": 344,
      "y": 464,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_28",
      "type": "text",
      "x": 384,
      "y": 465,
      "width": 125,
      "height": 16,
      "text": "D3：掰直 (+θ₁)",
      "originalText": "D3：掰直 (+θ₁)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_29",
      "type": "text",
      "x": 384,
      "y": 481,
      "width": 125,
      "height": 15,
      "text": "消除剩余倾角！",
      "originalText": "消除剩余倾角！",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_30",
      "type": "line",
      "x": 266,
      "y": 476,
      "width": 22,
      "height": 50,
      "points": [
        [
          0,
          0
        ],
        [
          22,
          50
        ]
      ],
      "strokeColor": "#94A3B8",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_31",
      "type": "text",
      "x": 294,
      "y": 514,
      "width": 120,
      "height": 13,
      "text": "无 D3 会斜着冲出去",
      "originalText": "无 D3 会斜着冲出去",
      "fontSize": 10,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_32",
      "type": "line",
      "x": 266,
      "y": 162,
      "width": 81,
      "height": 360,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ],
        [
          -54,
          126
        ],
        [
          -81,
          173
        ],
        [
          0,
          314
        ],
        [
          0,
          360
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "a_33",
      "type": "arrow",
      "x": 266,
      "y": 482,
      "width": 0,
      "height": 42,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          42
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t_34",
      "type": "text",
      "x": 104,
      "y": 232,
      "width": 95,
      "height": 30,
      "text": "斜着穿过左孔\n（倾角 θ₁）",
      "originalText": "斜着穿过左孔\n（倾角 θ₁）",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "a_35",
      "type": "arrow",
      "x": 178,
      "y": 266,
      "width": 26,
      "height": 14,
      "points": [
        [
          0,
          0
        ],
        [
          26,
          14
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a_36",
      "type": "arrow",
      "x": 60,
      "y": 194,
      "width": 0,
      "height": 94,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          94
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "t_37",
      "type": "text",
      "x": 44,
      "y": 233,
      "width": 16,
      "height": 16,
      "text": "a",
      "originalText": "a",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "a_38",
      "type": "arrow",
      "x": 86,
      "y": 194,
      "width": 0,
      "height": 141,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          141
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "t_39",
      "type": "text",
      "x": 71,
      "y": 304,
      "width": 16,
      "height": 16,
      "text": "b",
      "originalText": "b",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "a_40",
      "type": "arrow",
      "x": 86,
      "y": 335,
      "width": 0,
      "height": 141,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          141
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "t_41",
      "type": "text",
      "x": 71,
      "y": 397,
      "width": 16,
      "height": 16,
      "text": "c",
      "originalText": "c",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_42",
      "type": "rectangle",
      "x": 366,
      "y": 384,
      "width": 146,
      "height": 52,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FFFFFF",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "t_43",
      "type": "text",
      "x": 376,
      "y": 392,
      "width": 130,
      "height": 33,
      "text": "当 b = c 时：\nθ₁:θ₂:θ₃ = 1:-2:1",
      "originalText": "当 b = c 时：\nθ₁:θ₂:θ₃ = 1:-2:1",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_44",
      "type": "text",
      "x": 151,
      "y": 502,
      "width": 110,
      "height": 15,
      "text": "恢复 x=0, θ=0 ✓",
      "originalText": "恢复 x=0, θ=0 ✓",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_45",
      "type": "rectangle",
      "x": 48,
      "y": 542,
      "width": 486,
      "height": 40,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FFFFFF",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_46",
      "type": "text",
      "x": 58,
      "y": 552,
      "width": 466,
      "height": 17,
      "text": "优点：紧凑省高度 ｜ 短板：斜穿光阑孔，厚板/极小孔易遮挡",
      "originalText": "优点：紧凑省高度 ｜ 短板：斜穿光阑孔，厚板/极小孔易遮挡",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "e_47",
      "type": "ellipse",
      "x": 602,
      "y": 104,
      "width": 28,
      "height": 28,
      "strokeColor": "transparent",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_48",
      "type": "text",
      "x": 611,
      "y": 107,
      "width": 20,
      "height": 22,
      "text": "2",
      "originalText": "2",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#FFFFFF",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_49",
      "type": "text",
      "x": 640,
      "y": 103,
      "width": 450,
      "height": 24,
      "text": "四级偏转（上游双偏转 + 下游双偏转）：垂直穿孔",
      "originalText": "四级偏转（上游双偏转 + 下游双偏转）：垂直穿孔",
      "fontSize": 18,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F2D3A",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_50",
      "type": "text",
      "x": 640,
      "y": 130,
      "width": 450,
      "height": 17,
      "text": "上游纯平移垂直穿孔，下游反向纯平移归轴，位置与角度完全解耦",
      "originalText": "上游纯平移垂直穿孔，下游反向纯平移归轴，位置与角度完全解耦",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_51",
      "type": "line",
      "x": 826,
      "y": 158,
      "width": 0,
      "height": 366,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          366
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_52",
      "type": "text",
      "x": 834,
      "y": 154,
      "width": 115,
      "height": 15,
      "text": "主光轴 (x=0, θ=0)",
      "originalText": "主光轴 (x=0, θ=0)",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_53",
      "type": "rectangle",
      "x": 716,
      "y": 180,
      "width": 32,
      "height": 24,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_54",
      "type": "rectangle",
      "x": 904,
      "y": 180,
      "width": 32,
      "height": 24,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_55",
      "type": "text",
      "x": 944,
      "y": 181,
      "width": 125,
      "height": 16,
      "text": "D1：往左推 (+θ)",
      "originalText": "D1：往左推 (+θ)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#2B6CB0",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_56",
      "type": "rectangle",
      "x": 716,
      "y": 254,
      "width": 32,
      "height": 24,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_57",
      "type": "rectangle",
      "x": 904,
      "y": 254,
      "width": 32,
      "height": 24,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_58",
      "type": "text",
      "x": 944,
      "y": 255,
      "width": 125,
      "height": 16,
      "text": "D2：立刻掰直 (-θ)",
      "originalText": "D2：立刻掰直 (-θ)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#2B6CB0",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_59",
      "type": "text",
      "x": 944,
      "y": 271,
      "width": 125,
      "height": 15,
      "text": "上游纯平移！",
      "originalText": "上游纯平移！",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_60",
      "type": "rectangle",
      "x": 698,
      "y": 328,
      "width": 64,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_61",
      "type": "rectangle",
      "x": 782,
      "y": 328,
      "width": 32,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_62",
      "type": "rectangle",
      "x": 838,
      "y": 328,
      "width": 32,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_63",
      "type": "rectangle",
      "x": 890,
      "y": 328,
      "width": 64,
      "height": 12,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "t_64",
      "type": "text",
      "x": 960,
      "y": 325,
      "width": 75,
      "height": 15,
      "text": "固定光阑板",
      "originalText": "固定光阑板",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_65",
      "type": "rectangle",
      "x": 716,
      "y": 390,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_66",
      "type": "rectangle",
      "x": 904,
      "y": 390,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_67",
      "type": "text",
      "x": 944,
      "y": 391,
      "width": 125,
      "height": 16,
      "text": "D3：往右拉 (-θ)",
      "originalText": "D3：往右拉 (-θ)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_68",
      "type": "rectangle",
      "x": 716,
      "y": 464,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "r_69",
      "type": "rectangle",
      "x": 904,
      "y": 464,
      "width": 32,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "t_70",
      "type": "text",
      "x": 944,
      "y": 465,
      "width": 125,
      "height": 16,
      "text": "D4：回轴掰直 (+θ)",
      "originalText": "D4：回轴掰直 (+θ)",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_71",
      "type": "text",
      "x": 944,
      "y": 481,
      "width": 125,
      "height": 15,
      "text": "下游反向平移！",
      "originalText": "下游反向平移！",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#52606D",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_72",
      "type": "line",
      "x": 826,
      "y": 162,
      "width": 54,
      "height": 360,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          30
        ],
        [
          -54,
          104
        ],
        [
          -54,
          172
        ],
        [
          -54,
          240
        ],
        [
          0,
          314
        ],
        [
          0,
          360
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "a_73",
      "type": "arrow",
      "x": 826,
      "y": 482,
      "width": 0,
      "height": 42,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          42
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "r_74",
      "type": "rectangle",
      "x": 606,
      "y": 312,
      "width": 118,
      "height": 44,
      "strokeColor": "#0F766E",
      "backgroundColor": "#E6F4F1",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "t_75",
      "type": "text",
      "x": 614,
      "y": 318,
      "width": 104,
      "height": 30,
      "text": "严格垂直穿孔\nθ = 0，不刮壁！",
      "originalText": "严格垂直穿孔\nθ = 0，不刮壁！",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "a_76",
      "type": "arrow",
      "x": 726,
      "y": 334,
      "width": 36,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          36,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t_77",
      "type": "text",
      "x": 612,
      "y": 218,
      "width": 85,
      "height": 30,
      "text": "上游双偏转\n(Shift 选孔)",
      "originalText": "上游双偏转\n(Shift 选孔)",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#2B6CB0",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_78",
      "type": "text",
      "x": 612,
      "y": 426,
      "width": 85,
      "height": 30,
      "text": "下游双偏转\n(Shift 归轴)",
      "originalText": "下游双偏转\n(Shift 归轴)",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_79",
      "type": "text",
      "x": 711,
      "y": 502,
      "width": 110,
      "height": 15,
      "text": "恢复 x=0, θ=0 ✓",
      "originalText": "恢复 x=0, θ=0 ✓",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "r_80",
      "type": "rectangle",
      "x": 606,
      "y": 542,
      "width": 486,
      "height": 40,
      "strokeColor": "#0F766E",
      "backgroundColor": "#FFFFFF",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_81",
      "type": "text",
      "x": 616,
      "y": 552,
      "width": 466,
      "height": 17,
      "text": "优点：垂直穿孔零截断、易标定 ｜ 代价：更占轴向空间与通道",
      "originalText": "优点：垂直穿孔零截断、易标定 ｜ 代价：更占轴向空间与通道",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_82",
      "type": "line",
      "x": 44,
      "y": 604,
      "width": 1052,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          1052,
          0
        ]
      ],
      "strokeColor": "#CBD5E1",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "r_83",
      "type": "rectangle",
      "x": 44,
      "y": 618,
      "width": 1052,
      "height": 92,
      "strokeColor": "#E6A23C",
      "backgroundColor": "#FEF9E7",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 10
      }
    },
    {
      "id": "t_84",
      "type": "text",
      "x": 66,
      "y": 630,
      "width": 205,
      "height": 22,
      "text": "为什么单级/两级都不行？",
      "originalText": "为什么单级/两级都不行？",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#9A6700",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_85",
      "type": "text",
      "x": 270,
      "y": 630,
      "width": 800,
      "height": 20,
      "text": "单级只能选孔，出去越偏越远；两级虽能拉回光轴 (x=0)，但到达光轴时仍带着斜角 (θ≠0)。",
      "originalText": "单级只能选孔，出去越偏越远；两级虽能拉回光轴 (x=0)，但到达光轴时仍带着斜角 (θ≠0)。",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F2D3A",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "t_86",
      "type": "text",
      "x": 66,
      "y": 664,
      "width": 1010,
      "height": 20,
      "text": "三级是「回轴 + 掰直」的最小配置（1:-2:1）；四级则进一步把「穿孔时的斜角」也消掉，让电子束垂直穿过每一个孔。",
      "originalText": "三级是「回轴 + 掰直」的最小配置（1:-2:1）；四级则进一步把「穿孔时的斜角」也消掉，让电子束垂直穿过每一个孔。",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#0F2D3A",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    }
  ],
  "appState": {
    "viewBackgroundColor": "#FDFBF4",
    "gridSize": null
  },
  "files": {}
}
```
%%
