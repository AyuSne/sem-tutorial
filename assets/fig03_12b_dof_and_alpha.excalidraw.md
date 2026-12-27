---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
在 SEM 里，为什么会聚半角 α 直接决定景深？

把电子束看作“上下对顶的沙漏”：只要光斑宽度还没超过 1 个像素的容许上限 d_允许，画面就清晰

1

大张角 α（短工作距离 / 大光阑）

沙漏矮胖：稍微偏离焦平面，光斑就急剧变粗 → 浅景深

大光阑

大 α

焦平面

清晰带极薄
（浅景深）

刚好达到上限
d_允许

山顶（高处）
光斑太大 × 拍糊

中层 ✓ 清晰

谷底（低处）
光斑太大 × 拍糊

结果：只有焦平面附近一薄层清晰，山顶和谷底全糊了

2

小张角 α（长工作距离 / 小光阑）

沙漏像细针：上下偏离很远，光斑依然很细 → 大景深

小光阑

小 α（细针状）

焦平面

清晰带极厚（大景深）

爬高 3.5 倍后
才达到 d_允许

山顶（高处）
光斑仍很细 ✓ 清晰

中层 ✓ 清晰

谷底（低处）
光斑仍很细 ✓ 清晰

结果：山顶、中层、谷底全在清晰带内，立体感极强

几何一句话看透：

偏离焦平面高度 Δz 时，圆锥截面变宽 Δd ≈ 2·Δz·α（小角度下 tan α ≈ α）

只要 Δd 不超过当前倍率的像素容许上限 d_允许，画面就不糊  ⇒  景深 DoF ≈ d_允许 / α 。所以 α 越小，景深越大！

%%
# Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "sem-tutorial",
  "elements": [
    {
      "id": "rect_1",
      "type": "rectangle",
      "x": 0,
      "y": 0,
      "width": 1140,
      "height": 720,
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
      "id": "txt_2",
      "type": "text",
      "x": 44,
      "y": 26,
      "width": 760,
      "height": 38,
      "text": "在 SEM 里，为什么会聚半角 α 直接决定景深？",
      "originalText": "在 SEM 里，为什么会聚半角 α 直接决定景深？",
      "fontSize": 28,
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
      "id": "txt_3",
      "type": "text",
      "x": 44,
      "y": 64,
      "width": 920,
      "height": 19,
      "text": "把电子束看作“上下对顶的沙漏”：只要光斑宽度还没超过 1 个像素的容许上限 d_允许，画面就清晰",
      "originalText": "把电子束看作“上下对顶的沙漏”：只要光斑宽度还没超过 1 个像素的容许上限 d_允许，画面就清晰",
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
      "id": "line_4",
      "type": "line",
      "x": 44,
      "y": 92,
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
      "id": "line_5",
      "type": "line",
      "x": 44,
      "y": 92,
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
      "id": "line_6",
      "type": "line",
      "x": 570,
      "y": 112,
      "width": 0,
      "height": 466,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          466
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
      "id": "ell_7",
      "type": "ellipse",
      "x": 48,
      "y": 112,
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
      "id": "txt_8",
      "type": "text",
      "x": 57,
      "y": 115,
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
      "id": "txt_9",
      "type": "text",
      "x": 86,
      "y": 111,
      "width": 380,
      "height": 26,
      "text": "大张角 α（短工作距离 / 大光阑）",
      "originalText": "大张角 α（短工作距离 / 大光阑）",
      "fontSize": 19,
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
      "id": "txt_10",
      "type": "text",
      "x": 86,
      "y": 138,
      "width": 420,
      "height": 17,
      "text": "沙漏矮胖：稍微偏离焦平面，光斑就急剧变粗 → 浅景深",
      "originalText": "沙漏矮胖：稍微偏离焦平面，光斑就急剧变粗 → 浅景深",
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
      "id": "rect_11",
      "type": "rectangle",
      "x": 64,
      "y": 358,
      "width": 476,
      "height": 48,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 75,
      "roundness": null
    },
    {
      "id": "line_12",
      "type": "line",
      "x": 82,
      "y": 506,
      "width": 424,
      "height": 194,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          -194
        ],
        [
          100,
          -194
        ],
        [
          124,
          -124
        ],
        [
          292,
          -124
        ],
        [
          316,
          -54
        ],
        [
          424,
          -54
        ],
        [
          424,
          0
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 85
    },
    {
      "id": "rect_13",
      "type": "rectangle",
      "x": 120,
      "y": 179,
      "width": 102,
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
      "id": "rect_14",
      "type": "rectangle",
      "x": 358,
      "y": 179,
      "width": 102,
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
      "id": "txt_15",
      "type": "text",
      "x": 468,
      "y": 176,
      "width": 60,
      "height": 16,
      "text": "大光阑",
      "originalText": "大光阑",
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
      "id": "line_16",
      "type": "line",
      "x": 222,
      "y": 186,
      "width": 136,
      "height": 196,
      "points": [
        [
          0,
          0
        ],
        [
          136,
          0
        ],
        [
          71,
          196
        ],
        [
          65,
          196
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "#FAD4C8",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 65
    },
    {
      "id": "line_17",
      "type": "line",
      "x": 287,
      "y": 382,
      "width": 58.285714285714334,
      "height": 84,
      "points": [
        [
          0,
          0
        ],
        [
          6,
          0
        ],
        [
          32.14285714285717,
          84
        ],
        [
          -26.142857142857167,
          84
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "#FAD4C8",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 45
    },
    {
      "id": "line_18",
      "type": "line",
      "x": 290,
      "y": 168,
      "width": 0,
      "height": 330,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          330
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
      "id": "arr_19",
      "type": "arrow",
      "x": 290,
      "y": 246,
      "width": 46,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          46,
          0
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_20",
      "type": "text",
      "x": 302,
      "y": 224,
      "width": 50,
      "height": 20,
      "text": "大 α",
      "originalText": "大 α",
      "fontSize": 15,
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
      "id": "line_21",
      "type": "line",
      "x": 64,
      "y": 382,
      "width": 476,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          476,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_22",
      "type": "text",
      "x": 68,
      "y": 362,
      "width": 55,
      "height": 16,
      "text": "焦平面",
      "originalText": "焦平面",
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
      "id": "arr_23",
      "type": "arrow",
      "x": 524,
      "y": 358,
      "width": 0,
      "height": 48,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          48
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_24",
      "type": "text",
      "x": 448,
      "y": 320,
      "width": 88,
      "height": 33,
      "text": "清晰带极薄\n（浅景深）",
      "originalText": "清晰带极薄\n（浅景深）",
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
      "id": "line_25",
      "type": "line",
      "x": 278.6734693877551,
      "y": 358,
      "width": 22.65306122448976,
      "height": 0,
      "points": [
        [
          0.0,
          0
        ],
        [
          22.65306122448976,
          0
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_26",
      "type": "text",
      "x": 313.3265306122449,
      "y": 326,
      "width": 95,
      "height": 30,
      "text": "刚好达到上限\nd_允许",
      "originalText": "刚好达到上限\nd_允许",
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
      "id": "rect_27",
      "type": "rectangle",
      "x": 106,
      "y": 307,
      "width": 52,
      "height": 9,
      "strokeColor": "#B44225",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "txt_28",
      "type": "text",
      "x": 84,
      "y": 266,
      "width": 115,
      "height": 33,
      "text": "山顶（高处）\n光斑太大 × 拍糊",
      "originalText": "山顶（高处）\n光斑太大 × 拍糊",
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
      "id": "ell_29",
      "type": "ellipse",
      "x": 286,
      "y": 378,
      "width": 8,
      "height": 8,
      "strokeColor": "#0F766E",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_30",
      "type": "text",
      "x": 306,
      "y": 386,
      "width": 85,
      "height": 16,
      "text": "中层 ✓ 清晰",
      "originalText": "中层 ✓ 清晰",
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
      "id": "rect_31",
      "type": "rectangle",
      "x": 426,
      "y": 447,
      "width": 52,
      "height": 9,
      "strokeColor": "#B44225",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 4
      }
    },
    {
      "id": "txt_32",
      "type": "text",
      "x": 396,
      "y": 462,
      "width": 115,
      "height": 33,
      "text": "谷底（低处）\n光斑太大 × 拍糊",
      "originalText": "谷底（低处）\n光斑太大 × 拍糊",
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
      "id": "rect_33",
      "type": "rectangle",
      "x": 76,
      "y": 524,
      "width": 452,
      "height": 42,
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
      "id": "txt_34",
      "type": "text",
      "x": 86,
      "y": 535,
      "width": 432,
      "height": 19,
      "text": "结果：只有焦平面附近一薄层清晰，山顶和谷底全糊了",
      "originalText": "结果：只有焦平面附近一薄层清晰，山顶和谷底全糊了",
      "fontSize": 14,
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
      "id": "ell_35",
      "type": "ellipse",
      "x": 602,
      "y": 112,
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
      "id": "txt_36",
      "type": "text",
      "x": 611,
      "y": 115,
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
      "id": "txt_37",
      "type": "text",
      "x": 640,
      "y": 111,
      "width": 380,
      "height": 26,
      "text": "小张角 α（长工作距离 / 小光阑）",
      "originalText": "小张角 α（长工作距离 / 小光阑）",
      "fontSize": 19,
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
      "id": "txt_38",
      "type": "text",
      "x": 640,
      "y": 138,
      "width": 430,
      "height": 17,
      "text": "沙漏像细针：上下偏离很远，光斑依然很细 → 大景深",
      "originalText": "沙漏像细针：上下偏离很远，光斑依然很细 → 大景深",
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
      "id": "rect_39",
      "type": "rectangle",
      "x": 616,
      "y": 298,
      "width": 476,
      "height": 168,
      "strokeColor": "#0F766E",
      "backgroundColor": "#E6F4F1",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 75,
      "roundness": null
    },
    {
      "id": "line_40",
      "type": "line",
      "x": 634,
      "y": 506,
      "width": 424,
      "height": 194,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          -194
        ],
        [
          100,
          -194
        ],
        [
          124,
          -124
        ],
        [
          292,
          -124
        ],
        [
          316,
          -54
        ],
        [
          424,
          -54
        ],
        [
          424,
          0
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 85
    },
    {
      "id": "rect_41",
      "type": "rectangle",
      "x": 672,
      "y": 179,
      "width": 158,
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
      "id": "rect_42",
      "type": "rectangle",
      "x": 870,
      "y": 179,
      "width": 158,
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
      "id": "txt_43",
      "type": "text",
      "x": 1034,
      "y": 176,
      "width": 60,
      "height": 16,
      "text": "小光阑",
      "originalText": "小光阑",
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
      "id": "line_44",
      "type": "line",
      "x": 830,
      "y": 186,
      "width": 40,
      "height": 196,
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
          23,
          196
        ],
        [
          17,
          196
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 75
    },
    {
      "id": "line_45",
      "type": "line",
      "x": 847,
      "y": 382,
      "width": 23.14285714285711,
      "height": 84,
      "points": [
        [
          0,
          0
        ],
        [
          6,
          0
        ],
        [
          14.571428571428555,
          84
        ],
        [
          -8.571428571428555,
          84
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 55
    },
    {
      "id": "line_46",
      "type": "line",
      "x": 850,
      "y": 168,
      "width": 0,
      "height": 330,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          330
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
      "id": "arr_47",
      "type": "arrow",
      "x": 850,
      "y": 232,
      "width": 16,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          16,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_48",
      "type": "text",
      "x": 872,
      "y": 222,
      "width": 120,
      "height": 19,
      "text": "小 α（细针状）",
      "originalText": "小 α（细针状）",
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
      "id": "line_49",
      "type": "line",
      "x": 616,
      "y": 382,
      "width": 476,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          476,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_50",
      "type": "text",
      "x": 620,
      "y": 362,
      "width": 55,
      "height": 16,
      "text": "焦平面",
      "originalText": "焦平面",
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
      "id": "arr_51",
      "type": "arrow",
      "x": 1076,
      "y": 298,
      "width": 0,
      "height": 168,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          168
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_52",
      "type": "text",
      "x": 968,
      "y": 274,
      "width": 145,
      "height": 17,
      "text": "清晰带极厚（大景深）",
      "originalText": "清晰带极厚（大景深）",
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
      "id": "line_53",
      "type": "line",
      "x": 838.4285714285714,
      "y": 298,
      "width": 23.14285714285711,
      "height": 0,
      "points": [
        [
          0.0,
          0
        ],
        [
          23.14285714285711,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 3,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_54",
      "type": "text",
      "x": 871.5714285714286,
      "y": 304,
      "width": 105,
      "height": 30,
      "text": "爬高 3.5 倍后\n才达到 d_允许",
      "originalText": "爬高 3.5 倍后\n才达到 d_允许",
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
      "id": "rect_55",
      "type": "rectangle",
      "x": 675,
      "y": 308,
      "width": 18,
      "height": 7,
      "strokeColor": "#0F766E",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "txt_56",
      "type": "text",
      "x": 636,
      "y": 254,
      "width": 125,
      "height": 33,
      "text": "山顶（高处）\n光斑仍很细 ✓ 清晰",
      "originalText": "山顶（高处）\n光斑仍很细 ✓ 清晰",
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
      "id": "ell_57",
      "type": "ellipse",
      "x": 846,
      "y": 378,
      "width": 8,
      "height": 8,
      "strokeColor": "#0F766E",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_58",
      "type": "text",
      "x": 864,
      "y": 386,
      "width": 85,
      "height": 16,
      "text": "中层 ✓ 清晰",
      "originalText": "中层 ✓ 清晰",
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
      "id": "rect_59",
      "type": "rectangle",
      "x": 995,
      "y": 448,
      "width": 18,
      "height": 7,
      "strokeColor": "#0F766E",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "txt_60",
      "type": "text",
      "x": 948,
      "y": 462,
      "width": 125,
      "height": 33,
      "text": "谷底（低处）\n光斑仍很细 ✓ 清晰",
      "originalText": "谷底（低处）\n光斑仍很细 ✓ 清晰",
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
      "id": "rect_61",
      "type": "rectangle",
      "x": 628,
      "y": 524,
      "width": 452,
      "height": 42,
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
      "id": "txt_62",
      "type": "text",
      "x": 638,
      "y": 535,
      "width": 432,
      "height": 19,
      "text": "结果：山顶、中层、谷底全在清晰带内，立体感极强",
      "originalText": "结果：山顶、中层、谷底全在清晰带内，立体感极强",
      "fontSize": 14,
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
      "id": "line_63",
      "type": "line",
      "x": 44,
      "y": 592,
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
      "id": "rect_64",
      "type": "rectangle",
      "x": 44,
      "y": 608,
      "width": 1052,
      "height": 86,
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
      "id": "txt_65",
      "type": "text",
      "x": 66,
      "y": 619,
      "width": 150,
      "height": 22,
      "text": "几何一句话看透：",
      "originalText": "几何一句话看透：",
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
      "id": "txt_66",
      "type": "text",
      "x": 212,
      "y": 619,
      "width": 640,
      "height": 20,
      "text": "偏离焦平面高度 Δz 时，圆锥截面变宽 Δd ≈ 2·Δz·α（小角度下 tan α ≈ α）",
      "originalText": "偏离焦平面高度 Δz 时，圆锥截面变宽 Δd ≈ 2·Δz·α（小角度下 tan α ≈ α）",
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
      "id": "txt_67",
      "type": "text",
      "x": 66,
      "y": 650,
      "width": 980,
      "height": 20,
      "text": "只要 Δd 不超过当前倍率的像素容许上限 d_允许，画面就不糊  ⇒  景深 DoF ≈ d_允许 / α 。所以 α 越小，景深越大！",
      "originalText": "只要 Δd 不超过当前倍率的像素容许上限 d_允许，画面就不糊  ⇒  景深 DoF ≈ d_允许 / α 。所以 α 越小，景深越大！",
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
