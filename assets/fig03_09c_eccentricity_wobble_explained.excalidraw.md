---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
用非中心光阑孔时，什么是「偏心」？——四级偏转归轴与 Wobble

严格按四级结构：D1+D2 上游双偏转纯平移选孔，D3+D4 下游双偏转归轴；进入物镜时是否回到磁轴才决定偏不偏心

1

偏心：穿左孔后，D3/D4 回正电流未调准

进物镜时中心线仍偏左 Δr → 整体被往右拉 → Wobble 晃动

物镜磁轴 (Br = 0)

D1

D2

上游双偏转
(纯平移选孔)

目标左孔
（非中心）

固定光阑(不动)

D3

D4

下游双偏转
(回正不够)

物镜

偏心距 Δr ≠ 0

整体往右拉

Wobble 电流小：
往右掰得轻，落点偏左

Wobble 电流大：
往右掰得狠，落点右移！

样品表面

落点不停左右横移（画面乱晃）

屏幕现象：画面一边变糊，一边大幅度左右来回晃动

2

对正：仍走左孔，D3/D4 精准归轴 (x=0, θ=0)

穿出非中心孔后由 D3/D4 严格拉回磁轴并掰直 → 零晃动

物镜磁轴 (Br = 0)

D1

D2

上游双偏转
(纯平移选孔)

目标左孔
（非中心）

固定光阑(不动)

D3

D4

下游双偏转
(调准归轴)

物镜

精准归轴
Δr = 0, θ = 0

Wobble 电流大：
焦点上移，但中心不动

Wobble 电流小：
焦点落在样品正中央

样品表面

两个落点同心重合，零横移

屏幕现象：画面原地「变糊 → 变清 → 变糊」，彻底不晃

物理严格对应：

每一次拐弯都需要一级偏转器——所以纯平移垂直穿孔靠 D1+D2，穿孔后再归轴掰直靠 D3+D4。

选用非中心孔本身不叫「偏心」；只有下游 D3/D4 没调准、导致进物镜时残留 Δr ≠ 0（或 θ ≠ 0），Wobble 才会左右晃。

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
      "height": 744,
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
      "y": 22,
      "width": 980,
      "height": 34,
      "text": "用非中心光阑孔时，什么是「偏心」？——四级偏转归轴与 Wobble",
      "originalText": "用非中心光阑孔时，什么是「偏心」？——四级偏转归轴与 Wobble",
      "fontSize": 25,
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
      "y": 58,
      "width": 1020,
      "height": 19,
      "text": "严格按四级结构：D1+D2 上游双偏转纯平移选孔，D3+D4 下游双偏转归轴；进入物镜时是否回到磁轴才决定偏不偏心",
      "originalText": "严格按四级结构：D1+D2 上游双偏转纯平移选孔，D3+D4 下游双偏转归轴；进入物镜时是否回到磁轴才决定偏不偏心",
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
      "id": "line_5",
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
      "id": "line_6",
      "type": "line",
      "x": 570,
      "y": 104,
      "width": 0,
      "height": 494,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          494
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
      "id": "txt_8",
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
      "id": "txt_9",
      "type": "text",
      "x": 86,
      "y": 103,
      "width": 420,
      "height": 24,
      "text": "偏心：穿左孔后，D3/D4 回正电流未调准",
      "originalText": "偏心：穿左孔后，D3/D4 回正电流未调准",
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
      "id": "txt_10",
      "type": "text",
      "x": 86,
      "y": 130,
      "width": 440,
      "height": 17,
      "text": "进物镜时中心线仍偏左 Δr → 整体被往右拉 → Wobble 晃动",
      "originalText": "进物镜时中心线仍偏左 Δr → 整体被往右拉 → Wobble 晃动",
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
      "id": "line_11",
      "type": "line",
      "x": 278,
      "y": 152,
      "width": 0,
      "height": 368,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          368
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
      "id": "txt_12",
      "type": "text",
      "x": 286,
      "y": 148,
      "width": 115,
      "height": 15,
      "text": "物镜磁轴 (Br = 0)",
      "originalText": "物镜磁轴 (Br = 0)",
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
      "id": "rect_13",
      "type": "rectangle",
      "x": 166,
      "y": 167,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_14",
      "type": "rectangle",
      "x": 360,
      "y": 167,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_15",
      "type": "rectangle",
      "x": 166,
      "y": 203,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_16",
      "type": "rectangle",
      "x": 360,
      "y": 203,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "txt_17",
      "type": "text",
      "x": 396,
      "y": 168,
      "width": 26,
      "height": 15,
      "text": "D1",
      "originalText": "D1",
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
      "id": "txt_18",
      "type": "text",
      "x": 396,
      "y": 204,
      "width": 26,
      "height": 15,
      "text": "D2",
      "originalText": "D2",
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
      "id": "txt_19",
      "type": "text",
      "x": 422,
      "y": 180,
      "width": 85,
      "height": 30,
      "text": "上游双偏转\n(纯平移选孔)",
      "originalText": "上游双偏转\n(纯平移选孔)",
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
      "id": "rect_20",
      "type": "rectangle",
      "x": 144,
      "y": 237,
      "width": 70,
      "height": 10,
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
      "id": "rect_21",
      "type": "rectangle",
      "x": 234,
      "y": 237,
      "width": 32,
      "height": 10,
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
      "id": "rect_22",
      "type": "rectangle",
      "x": 290,
      "y": 237,
      "width": 32,
      "height": 10,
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
      "id": "rect_23",
      "type": "rectangle",
      "x": 342,
      "y": 237,
      "width": 70,
      "height": 10,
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
      "id": "txt_24",
      "type": "text",
      "x": 64,
      "y": 232,
      "width": 72,
      "height": 30,
      "text": "目标左孔\n（非中心）",
      "originalText": "目标左孔\n（非中心）",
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
      "id": "txt_25",
      "type": "text",
      "x": 418,
      "y": 234,
      "width": 92,
      "height": 15,
      "text": "固定光阑(不动)",
      "originalText": "固定光阑(不动)",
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
      "id": "rect_26",
      "type": "rectangle",
      "x": 166,
      "y": 263,
      "width": 30,
      "height": 18,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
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
      "id": "rect_27",
      "type": "rectangle",
      "x": 360,
      "y": 263,
      "width": 30,
      "height": 18,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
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
      "id": "rect_28",
      "type": "rectangle",
      "x": 166,
      "y": 299,
      "width": 30,
      "height": 18,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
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
      "id": "rect_29",
      "type": "rectangle",
      "x": 360,
      "y": 299,
      "width": 30,
      "height": 18,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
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
      "id": "txt_30",
      "type": "text",
      "x": 396,
      "y": 264,
      "width": 26,
      "height": 15,
      "text": "D3",
      "originalText": "D3",
      "fontSize": 11,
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
      "id": "txt_31",
      "type": "text",
      "x": 396,
      "y": 300,
      "width": 26,
      "height": 15,
      "text": "D4",
      "originalText": "D4",
      "fontSize": 11,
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
      "id": "txt_32",
      "type": "text",
      "x": 422,
      "y": 276,
      "width": 82,
      "height": 30,
      "text": "下游双偏转\n(回正不够)",
      "originalText": "下游双偏转\n(回正不够)",
      "fontSize": 11,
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
      "id": "rect_33",
      "type": "rectangle",
      "x": 102,
      "y": 348,
      "width": 98,
      "height": 48,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "rect_34",
      "type": "rectangle",
      "x": 120,
      "y": 358,
      "width": 62,
      "height": 28,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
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
      "id": "rect_35",
      "type": "rectangle",
      "x": 356,
      "y": 348,
      "width": 98,
      "height": 48,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "rect_36",
      "type": "rectangle",
      "x": 374,
      "y": 358,
      "width": 62,
      "height": 28,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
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
      "id": "txt_37",
      "type": "text",
      "x": 460,
      "y": 363,
      "width": 40,
      "height": 17,
      "text": "物镜",
      "originalText": "物镜",
      "fontSize": 13,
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
      "id": "line_38",
      "type": "line",
      "x": 272,
      "y": 158,
      "width": 66,
      "height": 214,
      "points": [
        [
          0,
          0
        ],
        [
          12,
          0
        ],
        [
          12,
          18
        ],
        [
          -42,
          54
        ],
        [
          -42,
          114
        ],
        [
          -18,
          150
        ],
        [
          -18,
          214
        ],
        [
          -30,
          214
        ],
        [
          -30,
          150
        ],
        [
          -54,
          114
        ],
        [
          -54,
          54
        ],
        [
          0,
          18
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#D95D39",
      "backgroundColor": "#FAD4C8",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 65
    },
    {
      "id": "line_39",
      "type": "line",
      "x": 248,
      "y": 308,
      "width": 0,
      "height": 64,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          64
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "arr_40",
      "type": "arrow",
      "x": 250,
      "y": 328,
      "width": 26,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          26,
          0
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_41",
      "type": "text",
      "x": 286,
      "y": 320,
      "width": 95,
      "height": 16,
      "text": "偏心距 Δr ≠ 0",
      "originalText": "偏心距 Δr ≠ 0",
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
      "id": "arr_42",
      "type": "arrow",
      "x": 256,
      "y": 372,
      "width": 18,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          18,
          0
        ]
      ],
      "strokeColor": "#B44225",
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
      "id": "txt_43",
      "type": "text",
      "x": 286,
      "y": 362,
      "width": 66,
      "height": 15,
      "text": "整体往右拉",
      "originalText": "整体往右拉",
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
      "id": "line_44",
      "type": "line",
      "x": 242,
      "y": 372,
      "width": 17,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          17,
          124
        ]
      ],
      "strokeColor": "#D97706",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "line_45",
      "type": "line",
      "x": 254,
      "y": 372,
      "width": 11,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          11,
          124
        ]
      ],
      "strokeColor": "#D97706",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "arr_46",
      "type": "arrow",
      "x": 248,
      "y": 372,
      "width": 14,
      "height": 120,
      "points": [
        [
          0,
          0
        ],
        [
          14,
          120
        ]
      ],
      "strokeColor": "#D97706",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "line_47",
      "type": "line",
      "x": 242,
      "y": 372,
      "width": 81,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          36,
          64
        ],
        [
          81,
          124
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "line_48",
      "type": "line",
      "x": 254,
      "y": 372,
      "width": 55,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          24,
          64
        ],
        [
          55,
          124
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "arr_49",
      "type": "arrow",
      "x": 248,
      "y": 372,
      "width": 68,
      "height": 120,
      "points": [
        [
          0,
          0
        ],
        [
          68,
          120
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "txt_50",
      "type": "text",
      "x": 64,
      "y": 424,
      "width": 142,
      "height": 30,
      "text": "Wobble 电流小：\n往右掰得轻，落点偏左",
      "originalText": "Wobble 电流小：\n往右掰得轻，落点偏左",
      "fontSize": 11,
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
      "id": "arr_51",
      "type": "arrow",
      "x": 200,
      "y": 440,
      "width": 44,
      "height": 10,
      "points": [
        [
          0,
          0
        ],
        [
          44,
          10
        ]
      ],
      "strokeColor": "#D97706",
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
      "id": "txt_52",
      "type": "text",
      "x": 348,
      "y": 422,
      "width": 145,
      "height": 30,
      "text": "Wobble 电流大：\n往右掰得狠，落点右移！",
      "originalText": "Wobble 电流大：\n往右掰得狠，落点右移！",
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
      "id": "arr_53",
      "type": "arrow",
      "x": 344,
      "y": 440,
      "width": 42,
      "height": 10,
      "points": [
        [
          0,
          0
        ],
        [
          -42,
          10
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
      "id": "rect_54",
      "type": "rectangle",
      "x": 76,
      "y": 496,
      "width": 408,
      "height": 22,
      "strokeColor": "#64748B",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "txt_55",
      "type": "text",
      "x": 84,
      "y": 499,
      "width": 60,
      "height": 15,
      "text": "样品表面",
      "originalText": "样品表面",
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
      "id": "ell_56",
      "type": "ellipse",
      "x": 257,
      "y": 491,
      "width": 10,
      "height": 10,
      "strokeColor": "#D97706",
      "backgroundColor": "#F59E0B",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "rect_57",
      "type": "rectangle",
      "x": 307,
      "y": 492,
      "width": 18,
      "height": 8,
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
      "id": "arr_58",
      "type": "arrow",
      "x": 269,
      "y": 507,
      "width": 37,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          37,
          0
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
      "id": "txt_59",
      "type": "text",
      "x": 212,
      "y": 522,
      "width": 195,
      "height": 16,
      "text": "落点不停左右横移（画面乱晃）",
      "originalText": "落点不停左右横移（画面乱晃）",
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
      "id": "rect_60",
      "type": "rectangle",
      "x": 64,
      "y": 550,
      "width": 456,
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
      "id": "txt_61",
      "type": "text",
      "x": 74,
      "y": 560,
      "width": 436,
      "height": 19,
      "text": "屏幕现象：画面一边变糊，一边大幅度左右来回晃动",
      "originalText": "屏幕现象：画面一边变糊，一边大幅度左右来回晃动",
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
      "id": "ell_62",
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
      "id": "txt_63",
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
      "id": "txt_64",
      "type": "text",
      "x": 640,
      "y": 103,
      "width": 440,
      "height": 24,
      "text": "对正：仍走左孔，D3/D4 精准归轴 (x=0, θ=0)",
      "originalText": "对正：仍走左孔，D3/D4 精准归轴 (x=0, θ=0)",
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
      "id": "txt_65",
      "type": "text",
      "x": 640,
      "y": 130,
      "width": 440,
      "height": 17,
      "text": "穿出非中心孔后由 D3/D4 严格拉回磁轴并掰直 → 零晃动",
      "originalText": "穿出非中心孔后由 D3/D4 严格拉回磁轴并掰直 → 零晃动",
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
      "id": "line_66",
      "type": "line",
      "x": 838,
      "y": 152,
      "width": 0,
      "height": 368,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          368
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
      "id": "txt_67",
      "type": "text",
      "x": 846,
      "y": 148,
      "width": 115,
      "height": 15,
      "text": "物镜磁轴 (Br = 0)",
      "originalText": "物镜磁轴 (Br = 0)",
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
      "id": "rect_68",
      "type": "rectangle",
      "x": 726,
      "y": 167,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_69",
      "type": "rectangle",
      "x": 920,
      "y": 167,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_70",
      "type": "rectangle",
      "x": 726,
      "y": 203,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "rect_71",
      "type": "rectangle",
      "x": 920,
      "y": 203,
      "width": 30,
      "height": 18,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#DBEAFE",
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
      "id": "txt_72",
      "type": "text",
      "x": 956,
      "y": 168,
      "width": 26,
      "height": 15,
      "text": "D1",
      "originalText": "D1",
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
      "id": "txt_73",
      "type": "text",
      "x": 956,
      "y": 204,
      "width": 26,
      "height": 15,
      "text": "D2",
      "originalText": "D2",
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
      "id": "txt_74",
      "type": "text",
      "x": 982,
      "y": 180,
      "width": 85,
      "height": 30,
      "text": "上游双偏转\n(纯平移选孔)",
      "originalText": "上游双偏转\n(纯平移选孔)",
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
      "id": "rect_75",
      "type": "rectangle",
      "x": 704,
      "y": 237,
      "width": 70,
      "height": 10,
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
      "id": "rect_76",
      "type": "rectangle",
      "x": 794,
      "y": 237,
      "width": 32,
      "height": 10,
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
      "id": "rect_77",
      "type": "rectangle",
      "x": 850,
      "y": 237,
      "width": 32,
      "height": 10,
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
      "id": "rect_78",
      "type": "rectangle",
      "x": 902,
      "y": 237,
      "width": 70,
      "height": 10,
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
      "id": "txt_79",
      "type": "text",
      "x": 624,
      "y": 232,
      "width": 72,
      "height": 30,
      "text": "目标左孔\n（非中心）",
      "originalText": "目标左孔\n（非中心）",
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
      "id": "txt_80",
      "type": "text",
      "x": 978,
      "y": 234,
      "width": 92,
      "height": 15,
      "text": "固定光阑(不动)",
      "originalText": "固定光阑(不动)",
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
      "id": "rect_81",
      "type": "rectangle",
      "x": 726,
      "y": 263,
      "width": 30,
      "height": 18,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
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
      "id": "rect_82",
      "type": "rectangle",
      "x": 920,
      "y": 263,
      "width": 30,
      "height": 18,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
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
      "id": "rect_83",
      "type": "rectangle",
      "x": 726,
      "y": 299,
      "width": 30,
      "height": 18,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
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
      "id": "rect_84",
      "type": "rectangle",
      "x": 920,
      "y": 299,
      "width": 30,
      "height": 18,
      "strokeColor": "#0F766E",
      "backgroundColor": "#CCFBF1",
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
      "id": "txt_85",
      "type": "text",
      "x": 956,
      "y": 264,
      "width": 26,
      "height": 15,
      "text": "D3",
      "originalText": "D3",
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
      "id": "txt_86",
      "type": "text",
      "x": 956,
      "y": 300,
      "width": 26,
      "height": 15,
      "text": "D4",
      "originalText": "D4",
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
      "id": "txt_87",
      "type": "text",
      "x": 982,
      "y": 276,
      "width": 82,
      "height": 30,
      "text": "下游双偏转\n(调准归轴)",
      "originalText": "下游双偏转\n(调准归轴)",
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
      "id": "rect_88",
      "type": "rectangle",
      "x": 662,
      "y": 348,
      "width": 98,
      "height": 48,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "rect_89",
      "type": "rectangle",
      "x": 680,
      "y": 358,
      "width": 62,
      "height": 28,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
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
      "id": "rect_90",
      "type": "rectangle",
      "x": 916,
      "y": 348,
      "width": 98,
      "height": 48,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 8
      }
    },
    {
      "id": "rect_91",
      "type": "rectangle",
      "x": 934,
      "y": 358,
      "width": 62,
      "height": 28,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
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
      "id": "txt_92",
      "type": "text",
      "x": 1020,
      "y": 363,
      "width": 40,
      "height": 17,
      "text": "物镜",
      "originalText": "物镜",
      "fontSize": 13,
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
      "id": "line_93",
      "type": "line",
      "x": 832,
      "y": 158,
      "width": 67,
      "height": 214,
      "points": [
        [
          0,
          0
        ],
        [
          12,
          0
        ],
        [
          12,
          18
        ],
        [
          -42,
          54
        ],
        [
          -42,
          114
        ],
        [
          13,
          150
        ],
        [
          13,
          214
        ],
        [
          -1,
          214
        ],
        [
          -1,
          150
        ],
        [
          -54,
          114
        ],
        [
          -54,
          54
        ],
        [
          0,
          18
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 70
    },
    {
      "id": "txt_94",
      "type": "text",
      "x": 850,
      "y": 316,
      "width": 92,
      "height": 30,
      "text": "精准归轴\nΔr = 0, θ = 0",
      "originalText": "精准归轴\nΔr = 0, θ = 0",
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
      "id": "line_95",
      "type": "line",
      "x": 831,
      "y": 372,
      "width": 14,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          14,
          0
        ],
        [
          7,
          124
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
      "opacity": 65
    },
    {
      "id": "line_96",
      "type": "line",
      "x": 831,
      "y": 372,
      "width": 13,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          7,
          74
        ],
        [
          13,
          124
        ]
      ],
      "strokeColor": "#2B6CB0",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "line_97",
      "type": "line",
      "x": 845,
      "y": 372,
      "width": 13,
      "height": 124,
      "points": [
        [
          0,
          0
        ],
        [
          -7,
          74
        ],
        [
          -13,
          124
        ]
      ],
      "strokeColor": "#2B6CB0",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "txt_98",
      "type": "text",
      "x": 636,
      "y": 424,
      "width": 140,
      "height": 30,
      "text": "Wobble 电流大：\n焦点上移，但中心不动",
      "originalText": "Wobble 电流大：\n焦点上移，但中心不动",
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
      "id": "arr_99",
      "type": "arrow",
      "x": 774,
      "y": 442,
      "width": 56,
      "height": 10,
      "points": [
        [
          0,
          0
        ],
        [
          56,
          10
        ]
      ],
      "strokeColor": "#2B6CB0",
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
      "id": "txt_100",
      "type": "text",
      "x": 904,
      "y": 428,
      "width": 138,
      "height": 30,
      "text": "Wobble 电流小：\n焦点落在样品正中央",
      "originalText": "Wobble 电流小：\n焦点落在样品正中央",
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
      "id": "arr_101",
      "type": "arrow",
      "x": 900,
      "y": 446,
      "width": 54,
      "height": 20,
      "points": [
        [
          0,
          0
        ],
        [
          -54,
          20
        ]
      ],
      "strokeColor": "#0F766E",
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
      "id": "rect_102",
      "type": "rectangle",
      "x": 636,
      "y": 496,
      "width": 408,
      "height": 22,
      "strokeColor": "#64748B",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": null
    },
    {
      "id": "txt_103",
      "type": "text",
      "x": 644,
      "y": 499,
      "width": 60,
      "height": 15,
      "text": "样品表面",
      "originalText": "样品表面",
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
      "id": "rect_104",
      "type": "rectangle",
      "x": 830,
      "y": 492,
      "width": 16,
      "height": 8,
      "strokeColor": "#2B6CB0",
      "backgroundColor": "#BFDBFE",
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
      "id": "ell_105",
      "type": "ellipse",
      "x": 834,
      "y": 492,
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
      "id": "txt_106",
      "type": "text",
      "x": 774,
      "y": 522,
      "width": 165,
      "height": 16,
      "text": "两个落点同心重合，零横移",
      "originalText": "两个落点同心重合，零横移",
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
      "id": "rect_107",
      "type": "rectangle",
      "x": 624,
      "y": 550,
      "width": 456,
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
      "id": "txt_108",
      "type": "text",
      "x": 634,
      "y": 560,
      "width": 436,
      "height": 19,
      "text": "屏幕现象：画面原地「变糊 → 变清 → 变糊」，彻底不晃",
      "originalText": "屏幕现象：画面原地「变糊 → 变清 → 变糊」，彻底不晃",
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
      "id": "line_109",
      "type": "line",
      "x": 44,
      "y": 610,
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
      "id": "rect_110",
      "type": "rectangle",
      "x": 44,
      "y": 624,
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
      "id": "txt_111",
      "type": "text",
      "x": 66,
      "y": 636,
      "width": 130,
      "height": 22,
      "text": "物理严格对应：",
      "originalText": "物理严格对应：",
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
      "id": "txt_112",
      "type": "text",
      "x": 196,
      "y": 636,
      "width": 860,
      "height": 20,
      "text": "每一次拐弯都需要一级偏转器——所以纯平移垂直穿孔靠 D1+D2，穿孔后再归轴掰直靠 D3+D4。",
      "originalText": "每一次拐弯都需要一级偏转器——所以纯平移垂直穿孔靠 D1+D2，穿孔后再归轴掰直靠 D3+D4。",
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
      "id": "txt_113",
      "type": "text",
      "x": 66,
      "y": 670,
      "width": 1010,
      "height": 20,
      "text": "选用非中心孔本身不叫「偏心」；只有下游 D3/D4 没调准、导致进物镜时残留 Δr ≠ 0（或 θ ≠ 0），Wobble 才会左右晃。",
      "originalText": "选用非中心孔本身不叫「偏心」；只有下游 D3/D4 没调准、导致进物镜时残留 Δr ≠ 0（或 θ ≠ 0），Wobble 才会左右晃。",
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
