---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
多孔光阑板怎么设计？——环形排布、孔壁厚度与像差考量

电子选孔不只是「把束掰过去」，光阑板本身的几何排布、板厚和材料都直接决定束斑质量

1

俯视图：中心孔 + 外围等半径环形排布

高分辨主力孔放正中（零偏转），其余孔按半径 R 环形对称分布

X

Y

中心主力孔
(零偏转)

120 μm

60 μm

20 μm

10 μm

7.5 μm

200 μm

半径 R
(R cosφ, R sinφ)

• 中心放最吃分辨率的常用孔：零偏转，避开偏转色散与离轴彗差
• 外围同半径 R 排布：偏转幅度一致，仅按 (cosφ, sinφ) 分配 X/Y 电流

2

剖面放大：为什么光阑厚度怕「斜入射」？

钼片厚度往往比 10 μm 小孔还厚，斜着穿就像斜着钻隧道

A. 三级结构：斜着穿孔（倾角 θ₁ ≠ 0）

钼片厚度 t

× 孔壁遮挡截断
× 有效通孔变窄
× 束斑被切扁
× 撞壁发热/散射

束斑变椭圆

B. 四级结构：垂直穿孔（倾角 θ = 0）

同厚度钼片

✓ 100% 完整通孔
✓ 零孔壁遮挡
✓ 束斑保持正圆
✓ 更容易精确标定

对称正圆

• 材料与热稳：常用钼 (Mo) 或铂铱合金，耐高温、导电导热好、无磁性
• 像差与标定：每个孔建立独立 LUT 参数表，并用 Focus Wobble 闭环收尾

研发视角总览：

光阑不仅是「一片带孔金属」，而是与偏转选孔、回轴对中、像差控制深度耦合的系统。

小孔间距要防串孔、半径 R 要压低偏转像差、板厚决定是否需四级垂直穿孔；切换后再靠 LUT + Wobble 把残余误差压到零。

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
      "text": "多孔光阑板怎么设计？——环形排布、孔壁厚度与像差考量",
      "originalText": "多孔光阑板怎么设计？——环形排布、孔壁厚度与像差考量",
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
      "text": "电子选孔不只是「把束掰过去」，光阑板本身的几何排布、板厚和材料都直接决定束斑质量",
      "originalText": "电子选孔不只是「把束掰过去」，光阑板本身的几何排布、板厚和材料都直接决定束斑质量",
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
      "backgroundColor": "#0F766E",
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
      "width": 420,
      "height": 24,
      "text": "俯视图：中心孔 + 外围等半径环形排布",
      "originalText": "俯视图：中心孔 + 外围等半径环形排布",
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
      "width": 440,
      "height": 17,
      "text": "高分辨主力孔放正中（零偏转），其余孔按半径 R 环形对称分布",
      "originalText": "高分辨主力孔放正中（零偏转），其余孔按半径 R 环形对称分布",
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
      "id": "e_11",
      "type": "ellipse",
      "x": 134,
      "y": 186,
      "width": 312,
      "height": 312,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "e_12",
      "type": "ellipse",
      "x": 198,
      "y": 250,
      "width": 184,
      "height": 184,
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_13",
      "type": "line",
      "x": 122,
      "y": 342,
      "width": 336,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          336,
          0
        ]
      ],
      "strokeColor": "#94A3B8",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_14",
      "type": "line",
      "x": 290,
      "y": 174,
      "width": 0,
      "height": 336,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          336
        ]
      ],
      "strokeColor": "#94A3B8",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_15",
      "type": "text",
      "x": 462,
      "y": 332,
      "width": 20,
      "height": 17,
      "text": "X",
      "originalText": "X",
      "fontSize": 13,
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
      "id": "t_16",
      "type": "text",
      "x": 284,
      "y": 154,
      "width": 20,
      "height": 17,
      "text": "Y",
      "originalText": "Y",
      "fontSize": 13,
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
      "id": "e_17",
      "type": "ellipse",
      "x": 277,
      "y": 329,
      "width": 26,
      "height": 26,
      "strokeColor": "#0F766E",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_18",
      "type": "text",
      "x": 248,
      "y": 360,
      "width": 84,
      "height": 30,
      "text": "中心主力孔\n(零偏转)",
      "originalText": "中心主力孔\n(零偏转)",
      "fontSize": 11,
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
      "id": "e_19",
      "type": "ellipse",
      "x": 368.0,
      "y": 328.0,
      "width": 28,
      "height": 28,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_20",
      "type": "text",
      "x": 362.0,
      "y": 362.0,
      "width": 56,
      "height": 16,
      "text": "120 μm",
      "originalText": "120 μm",
      "fontSize": 12,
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
      "id": "e_21",
      "type": "ellipse",
      "x": 325.0,
      "y": 251.32566285183168,
      "width": 22,
      "height": 22,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_22",
      "type": "text",
      "x": 352.0,
      "y": 238.32566285183168,
      "width": 56,
      "height": 16,
      "text": "60 μm",
      "originalText": "60 μm",
      "fontSize": 12,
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
      "id": "e_23",
      "type": "ellipse",
      "x": 236.00000000000003,
      "y": 254.32566285183162,
      "width": 16,
      "height": 16,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_24",
      "type": "text",
      "x": 178.00000000000003,
      "y": 238.32566285183162,
      "width": 56,
      "height": 16,
      "text": "20 μm",
      "originalText": "20 μm",
      "fontSize": 12,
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
      "id": "e_25",
      "type": "ellipse",
      "x": 192.0,
      "y": 336.0,
      "width": 12,
      "height": 12,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_26",
      "type": "text",
      "x": 182.0,
      "y": 314.0,
      "width": 56,
      "height": 16,
      "text": "10 μm",
      "originalText": "10 μm",
      "fontSize": 12,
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
      "id": "e_27",
      "type": "ellipse",
      "x": 238.99999999999994,
      "y": 416.6743371481683,
      "width": 10,
      "height": 10,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_28",
      "type": "text",
      "x": 177.99999999999994,
      "y": 431.6743371481683,
      "width": 56,
      "height": 16,
      "text": "7.5 μm",
      "originalText": "7.5 μm",
      "fontSize": 12,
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
      "id": "e_29",
      "type": "ellipse",
      "x": 319.0,
      "y": 404.6743371481683,
      "width": 34,
      "height": 34,
      "strokeColor": "#1E293B",
      "backgroundColor": "#FDFBF4",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_30",
      "type": "text",
      "x": 358.0,
      "y": 431.6743371481683,
      "width": 56,
      "height": 16,
      "text": "200 μm",
      "originalText": "200 μm",
      "fontSize": 12,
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
      "id": "a_31",
      "type": "arrow",
      "x": 296.0,
      "y": 331.60769515458674,
      "width": 33.0,
      "height": 57.15767664977295,
      "points": [
        [
          0.0,
          0.0
        ],
        [
          33.0,
          -57.15767664977295
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t_32",
      "type": "text",
      "x": 320,
      "y": 288,
      "width": 105,
      "height": 30,
      "text": "半径 R\n(R cosφ, R sinφ)",
      "originalText": "半径 R\n(R cosφ, R sinφ)",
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
      "id": "r_33",
      "type": "rectangle",
      "x": 48,
      "y": 518,
      "width": 486,
      "height": 66,
      "strokeColor": "#0F766E",
      "backgroundColor": "#FFFFFF",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_34",
      "type": "text",
      "x": 62,
      "y": 526,
      "width": 460,
      "height": 33,
      "text": "• 中心放最吃分辨率的常用孔：零偏转，避开偏转色散与离轴彗差\n• 外围同半径 R 排布：偏转幅度一致，仅按 (cosφ, sinφ) 分配 X/Y 电流",
      "originalText": "• 中心放最吃分辨率的常用孔：零偏转，避开偏转色散与离轴彗差\n• 外围同半径 R 排布：偏转幅度一致，仅按 (cosφ, sinφ) 分配 X/Y 电流",
      "fontSize": 12,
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
      "id": "e_35",
      "type": "ellipse",
      "x": 602,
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
      "id": "t_36",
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
      "id": "t_37",
      "type": "text",
      "x": 640,
      "y": 103,
      "width": 420,
      "height": 24,
      "text": "剖面放大：为什么光阑厚度怕「斜入射」？",
      "originalText": "剖面放大：为什么光阑厚度怕「斜入射」？",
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
      "id": "t_38",
      "type": "text",
      "x": 640,
      "y": 130,
      "width": 440,
      "height": 17,
      "text": "钼片厚度往往比 10 μm 小孔还厚，斜着穿就像斜着钻隧道",
      "originalText": "钼片厚度往往比 10 μm 小孔还厚，斜着穿就像斜着钻隧道",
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
      "id": "r_39",
      "type": "rectangle",
      "x": 606,
      "y": 162,
      "width": 486,
      "height": 166,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FFF7F5",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_40",
      "type": "text",
      "x": 622,
      "y": 172,
      "width": 320,
      "height": 19,
      "text": "A. 三级结构：斜着穿孔（倾角 θ₁ ≠ 0）",
      "originalText": "A. 三级结构：斜着穿孔（倾角 θ₁ ≠ 0）",
      "fontSize": 14,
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
      "id": "r_41",
      "type": "rectangle",
      "x": 628,
      "y": 216,
      "width": 120,
      "height": 54,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_42",
      "type": "rectangle",
      "x": 808,
      "y": 216,
      "width": 120,
      "height": 54,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "t_43",
      "type": "text",
      "x": 636,
      "y": 234,
      "width": 75,
      "height": 15,
      "text": "钼片厚度 t",
      "originalText": "钼片厚度 t",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_44",
      "type": "line",
      "x": 714,
      "y": 196,
      "width": 94,
      "height": 74,
      "points": [
        [
          0,
          0
        ],
        [
          60,
          0
        ],
        [
          94,
          74
        ],
        [
          34,
          74
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "#FAD4C8",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 55
    },
    {
      "id": "r_45",
      "type": "rectangle",
      "x": 744,
      "y": 258,
      "width": 8,
      "height": 12,
      "strokeColor": "#B44225",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_46",
      "type": "rectangle",
      "x": 804,
      "y": 216,
      "width": 8,
      "height": 12,
      "strokeColor": "#B44225",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "l_47",
      "type": "line",
      "x": 762,
      "y": 270,
      "width": 56,
      "height": 40,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          0
        ],
        [
          56,
          40
        ],
        [
          16,
          40
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "#F5B7A5",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 80
    },
    {
      "id": "t_48",
      "type": "text",
      "x": 940,
      "y": 196,
      "width": 140,
      "height": 66,
      "text": "× 孔壁遮挡截断\n× 有效通孔变窄\n× 束斑被切扁\n× 撞壁发热/散射",
      "originalText": "× 孔壁遮挡截断\n× 有效通孔变窄\n× 束斑被切扁\n× 撞壁发热/散射",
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
      "id": "e_49",
      "type": "ellipse",
      "x": 856,
      "y": 286,
      "width": 36,
      "height": 16,
      "strokeColor": "#B44225",
      "backgroundColor": "#FAD4C8",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_50",
      "type": "text",
      "x": 840,
      "y": 305,
      "width": 70,
      "height": 13,
      "text": "束斑变椭圆",
      "originalText": "束斑变椭圆",
      "fontSize": 10,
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
      "id": "r_51",
      "type": "rectangle",
      "x": 606,
      "y": 344,
      "width": 486,
      "height": 166,
      "strokeColor": "#0F766E",
      "backgroundColor": "#F2FBF9",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_52",
      "type": "text",
      "x": 622,
      "y": 354,
      "width": 320,
      "height": 19,
      "text": "B. 四级结构：垂直穿孔（倾角 θ = 0）",
      "originalText": "B. 四级结构：垂直穿孔（倾角 θ = 0）",
      "fontSize": 14,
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
      "x": 628,
      "y": 398,
      "width": 120,
      "height": 54,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "r_54",
      "type": "rectangle",
      "x": 808,
      "y": 398,
      "width": 120,
      "height": 54,
      "strokeColor": "#334155",
      "backgroundColor": "#CBD5E1",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "t_55",
      "type": "text",
      "x": 636,
      "y": 416,
      "width": 75,
      "height": 15,
      "text": "同厚度钼片",
      "originalText": "同厚度钼片",
      "fontSize": 11,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "roughness": 0,
      "opacity": 100,
      "lineHeight": 1.32
    },
    {
      "id": "l_56",
      "type": "line",
      "x": 750,
      "y": 378,
      "width": 56,
      "height": 116,
      "points": [
        [
          0,
          0
        ],
        [
          56,
          0
        ],
        [
          56,
          116
        ],
        [
          0,
          116
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 75
    },
    {
      "id": "a_57",
      "type": "arrow",
      "x": 778,
      "y": 382,
      "width": 0,
      "height": 110,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          110
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t_58",
      "type": "text",
      "x": 940,
      "y": 380,
      "width": 142,
      "height": 66,
      "text": "✓ 100% 完整通孔\n✓ 零孔壁遮挡\n✓ 束斑保持正圆\n✓ 更容易精确标定",
      "originalText": "✓ 100% 完整通孔\n✓ 零孔壁遮挡\n✓ 束斑保持正圆\n✓ 更容易精确标定",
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
      "id": "e_59",
      "type": "ellipse",
      "x": 860,
      "y": 464,
      "width": 24,
      "height": 24,
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_60",
      "type": "text",
      "x": 846,
      "y": 490,
      "width": 60,
      "height": 13,
      "text": "对称正圆",
      "originalText": "对称正圆",
      "fontSize": 10,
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
      "id": "r_61",
      "type": "rectangle",
      "x": 606,
      "y": 518,
      "width": 486,
      "height": 66,
      "strokeColor": "#334155",
      "backgroundColor": "#FFFFFF",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "t_62",
      "type": "text",
      "x": 620,
      "y": 526,
      "width": 462,
      "height": 33,
      "text": "• 材料与热稳：常用钼 (Mo) 或铂铱合金，耐高温、导电导热好、无磁性\n• 像差与标定：每个孔建立独立 LUT 参数表，并用 Focus Wobble 闭环收尾",
      "originalText": "• 材料与热稳：常用钼 (Mo) 或铂铱合金，耐高温、导电导热好、无磁性\n• 像差与标定：每个孔建立独立 LUT 参数表，并用 Focus Wobble 闭环收尾",
      "fontSize": 12,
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
      "id": "l_63",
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
      "id": "r_64",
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
      "id": "t_65",
      "type": "text",
      "x": 66,
      "y": 630,
      "width": 130,
      "height": 22,
      "text": "研发视角总览：",
      "originalText": "研发视角总览：",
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
      "id": "t_66",
      "type": "text",
      "x": 196,
      "y": 630,
      "width": 860,
      "height": 20,
      "text": "光阑不仅是「一片带孔金属」，而是与偏转选孔、回轴对中、像差控制深度耦合的系统。",
      "originalText": "光阑不仅是「一片带孔金属」，而是与偏转选孔、回轴对中、像差控制深度耦合的系统。",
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
      "id": "t_67",
      "type": "text",
      "x": 66,
      "y": 664,
      "width": 1010,
      "height": 20,
      "text": "小孔间距要防串孔、半径 R 要压低偏转像差、板厚决定是否需四级垂直穿孔；切换后再靠 LUT + Wobble 把残余误差压到零。",
      "originalText": "小孔间距要防串孔、半径 R 要压低偏转像差、板厚决定是否需四级垂直穿孔；切换后再靠 LUT + Wobble 把残余误差压到零。",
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
