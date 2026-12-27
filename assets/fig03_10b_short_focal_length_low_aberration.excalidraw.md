---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
为什么物镜焦距 f 越短，像差越小、束斑越细？

固定相同的会聚半角 α：对比长焦距与短焦距，看清「离轴半径 r ≈ f·α」与近轴安全区

1

长焦距 f（如 20 mm，常规针孔物镜）

同样半角 α 下，光束在物镜里铺得很宽，大面积进入边缘球差区

离轴半径 r ≈ f·α（大）

近轴安全区

边缘球差区

焦距 f
（长）

半角 α（理想虚线）

边缘电子偏折过头
提前交汇（球差大）

色差焦距漂移
Δf = f·(ΔV/V₀)
范围大

样品表面

球差与色差叠加 → 束斑变粗

结果：离轴半径 r 大 + 色差漂移 Δf 大 + 缩小倍数小 → 束斑粗

2

短焦距 f（如 2 mm，半浸没 / 全浸没物镜）

同样半角 α 下，光束只走中央近轴安全区，误差也没有距离放大

离轴半径 r ≈ f·α（仅为 1/10）

整束电子全在中央
绿色近轴安全区内
不触碰边缘区 → 球差骤降

边缘区未触碰

焦距 f
（短）

相同半角 α

色差漂移 Δf
同步缩为 1/10

样品表面

束斑极细（亚纳米级）

结果：全在近轴安全区 + Δf 极小 + 缩小倍数大 → 束斑极细

短焦距的三重优势：

① 同样半角 α 下，离轴半径 r ≈ f·α 同步缩小，避开边缘球差区（球差正比于 r³）；

② 由布施公式，色差焦距漂移 Δf = f·(ΔV/V₀) 直接正比于 f；  ③ 几何缩小倍数 u/f 同步增大，把上游束腰缩得更细。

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
      "width": 1160,
      "height": 748,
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
      "width": 860,
      "height": 35,
      "text": "为什么物镜焦距 f 越短，像差越小、束斑越细？",
      "originalText": "为什么物镜焦距 f 越短，像差越小、束斑越细？",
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
      "width": 980,
      "height": 19,
      "text": "固定相同的会聚半角 α：对比长焦距与短焦距，看清「离轴半径 r ≈ f·α」与近轴安全区",
      "originalText": "固定相同的会聚半角 α：对比长焦距与短焦距，看清「离轴半径 r ≈ f·α」与近轴安全区",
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
      "width": 1072,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          1072,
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
      "x": 580,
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
      "width": 420,
      "height": 24,
      "text": "长焦距 f（如 20 mm，常规针孔物镜）",
      "originalText": "长焦距 f（如 20 mm，常规针孔物镜）",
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
      "width": 460,
      "height": 17,
      "text": "同样半角 α 下，光束在物镜里铺得很宽，大面积进入边缘球差区",
      "originalText": "同样半角 α 下，光束在物镜里铺得很宽，大面积进入边缘球差区",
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
      "x": 290,
      "y": 158,
      "width": 0,
      "height": 350,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          350
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "r_12",
      "type": "rectangle",
      "x": 172,
      "y": 218,
      "width": 74,
      "height": 36,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 80,
      "roundness": null
    },
    {
      "id": "r_13",
      "type": "rectangle",
      "x": 334,
      "y": 218,
      "width": 74,
      "height": 36,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 80,
      "roundness": null
    },
    {
      "id": "r_14",
      "type": "rectangle",
      "x": 246,
      "y": 218,
      "width": 88,
      "height": 36,
      "strokeColor": "#0F766E",
      "backgroundColor": "#D1FAE5",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 85,
      "roundness": null
    },
    {
      "id": "r_15",
      "type": "rectangle",
      "x": 100,
      "y": 214,
      "width": 72,
      "height": 44,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "r_16",
      "type": "rectangle",
      "x": 114,
      "y": 225,
      "width": 44,
      "height": 22,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "r_17",
      "type": "rectangle",
      "x": 408,
      "y": 214,
      "width": 72,
      "height": 44,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "r_18",
      "type": "rectangle",
      "x": 422,
      "y": 225,
      "width": 44,
      "height": 22,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "l_19",
      "type": "line",
      "x": 172,
      "y": 236,
      "width": 236,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          236,
          0
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_20",
      "type": "line",
      "x": 185,
      "y": 166,
      "width": 210,
      "height": 70,
      "points": [
        [
          0,
          0
        ],
        [
          210,
          0
        ],
        [
          210,
          70
        ],
        [
          0,
          70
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
      "opacity": 40
    },
    {
      "id": "l_21",
      "type": "line",
      "x": 256,
      "y": 236,
      "width": 68,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          68,
          0
        ],
        [
          34,
          250
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#BFE8E0",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 50
    },
    {
      "id": "l_22",
      "type": "line",
      "x": 185,
      "y": 236,
      "width": 105,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          105,
          250
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 75
    },
    {
      "id": "l_23",
      "type": "line",
      "x": 395,
      "y": 236,
      "width": 105,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          -105,
          250
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 75
    },
    {
      "id": "l_24",
      "type": "line",
      "x": 290.0,
      "y": 432.0,
      "width": 20.899999999999977,
      "height": 4.199999999999989,
      "points": [
        [
          0.0,
          0.0
        ],
        [
          2.6999999999999886,
          0.10000000000002274
        ],
        [
          5.399999999999977,
          0.30000000000001137
        ],
        [
          8.0,
          0.6000000000000227
        ],
        [
          10.699999999999989,
          1.1000000000000227
        ],
        [
          13.300000000000011,
          1.6999999999999886
        ],
        [
          15.899999999999977,
          2.3999999999999773
        ],
        [
          18.399999999999977,
          3.1999999999999886
        ],
        [
          20.899999999999977,
          4.199999999999989
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_25",
      "type": "line",
      "x": 185,
      "y": 236,
      "width": 135,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          105,
          194
        ],
        [
          135,
          250
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_26",
      "type": "line",
      "x": 395,
      "y": 236,
      "width": 135,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          -105,
          194
        ],
        [
          -135,
          250
        ]
      ],
      "strokeColor": "#B44225",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "a_27",
      "type": "arrow",
      "x": 290,
      "y": 194,
      "width": 105,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          105,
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
      "id": "t_28",
      "type": "text",
      "x": 296,
      "y": 168,
      "width": 150,
      "height": 16,
      "text": "离轴半径 r ≈ f·α（大）",
      "originalText": "离轴半径 r ≈ f·α（大）",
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
      "id": "r_29",
      "type": "rectangle",
      "x": 254,
      "y": 226,
      "width": 72,
      "height": 20,
      "strokeColor": "transparent",
      "backgroundColor": "#D1FAE5",
      "fillStyle": "solid",
      "strokeWidth": 0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "t_30",
      "type": "text",
      "x": 252,
      "y": 227,
      "width": 76,
      "height": 15,
      "text": "近轴安全区",
      "originalText": "近轴安全区",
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
      "id": "t_31",
      "type": "text",
      "x": 176,
      "y": 262,
      "width": 74,
      "height": 15,
      "text": "边缘球差区",
      "originalText": "边缘球差区",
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
      "id": "a_32",
      "type": "arrow",
      "x": 78,
      "y": 236,
      "width": 0,
      "height": 250,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          250
        ]
      ],
      "strokeColor": "#475569",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "t_33",
      "type": "text",
      "x": 22,
      "y": 344,
      "width": 52,
      "height": 35,
      "text": "焦距 f\n（长）",
      "originalText": "焦距 f\n（长）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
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
      "id": "t_34",
      "type": "text",
      "x": 318,
      "y": 434,
      "width": 116,
      "height": 15,
      "text": "半角 α（理想虚线）",
      "originalText": "半角 α（理想虚线）",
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
      "id": "t_35",
      "type": "text",
      "x": 90,
      "y": 396,
      "width": 125,
      "height": 30,
      "text": "边缘电子偏折过头\n提前交汇（球差大）",
      "originalText": "边缘电子偏折过头\n提前交汇（球差大）",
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
      "id": "a_36",
      "type": "arrow",
      "x": 212,
      "y": 416,
      "width": 70,
      "height": 14,
      "points": [
        [
          0,
          0
        ],
        [
          70,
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
      "id": "a_37",
      "type": "arrow",
      "x": 442,
      "y": 458,
      "width": 0,
      "height": 50,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          50
        ]
      ],
      "strokeColor": "#2B6CB0",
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
      "id": "t_38",
      "type": "text",
      "x": 456,
      "y": 452,
      "width": 110,
      "height": 45,
      "text": "色差焦距漂移\nΔf = f·(ΔV/V₀)\n范围大",
      "originalText": "色差焦距漂移\nΔf = f·(ΔV/V₀)\n范围大",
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
      "id": "r_39",
      "type": "rectangle",
      "x": 90,
      "y": 486,
      "width": 338,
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
      "id": "t_40",
      "type": "text",
      "x": 98,
      "y": 489,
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
      "id": "r_41",
      "type": "rectangle",
      "x": 260,
      "y": 481,
      "width": 60,
      "height": 10,
      "strokeColor": "#B44225",
      "backgroundColor": "#D95D39",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 5
      }
    },
    {
      "id": "t_42",
      "type": "text",
      "x": 214,
      "y": 512,
      "width": 190,
      "height": 16,
      "text": "球差与色差叠加 → 束斑变粗",
      "originalText": "球差与色差叠加 → 束斑变粗",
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
      "id": "r_43",
      "type": "rectangle",
      "x": 54,
      "y": 548,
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
      "id": "t_44",
      "type": "text",
      "x": 64,
      "y": 558,
      "width": 466,
      "height": 17,
      "text": "结果：离轴半径 r 大 + 色差漂移 Δf 大 + 缩小倍数小 → 束斑粗",
      "originalText": "结果：离轴半径 r 大 + 色差漂移 Δf 大 + 缩小倍数小 → 束斑粗",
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
      "id": "e_45",
      "type": "ellipse",
      "x": 610,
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
      "id": "t_46",
      "type": "text",
      "x": 619,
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
      "id": "t_47",
      "type": "text",
      "x": 648,
      "y": 103,
      "width": 450,
      "height": 24,
      "text": "短焦距 f（如 2 mm，半浸没 / 全浸没物镜）",
      "originalText": "短焦距 f（如 2 mm，半浸没 / 全浸没物镜）",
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
      "id": "t_48",
      "type": "text",
      "x": 648,
      "y": 130,
      "width": 460,
      "height": 17,
      "text": "同样半角 α 下，光束只走中央近轴安全区，误差也没有距离放大",
      "originalText": "同样半角 α 下，光束只走中央近轴安全区，误差也没有距离放大",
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
      "id": "l_49",
      "type": "line",
      "x": 860,
      "y": 158,
      "width": 0,
      "height": 350,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          350
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.6,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "r_50",
      "type": "rectangle",
      "x": 742,
      "y": 387,
      "width": 74,
      "height": 36,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 80,
      "roundness": null
    },
    {
      "id": "r_51",
      "type": "rectangle",
      "x": 904,
      "y": 387,
      "width": 74,
      "height": 36,
      "strokeColor": "#D95D39",
      "backgroundColor": "#FCEAE4",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 80,
      "roundness": null
    },
    {
      "id": "r_52",
      "type": "rectangle",
      "x": 816,
      "y": 387,
      "width": 88,
      "height": 36,
      "strokeColor": "#0F766E",
      "backgroundColor": "#D1FAE5",
      "fillStyle": "solid",
      "strokeWidth": 1.2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 85,
      "roundness": null
    },
    {
      "id": "r_53",
      "type": "rectangle",
      "x": 670,
      "y": 383,
      "width": 72,
      "height": 44,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "r_54",
      "type": "rectangle",
      "x": 684,
      "y": 394,
      "width": 44,
      "height": 22,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "r_55",
      "type": "rectangle",
      "x": 978,
      "y": 383,
      "width": 72,
      "height": 44,
      "strokeColor": "#334155",
      "backgroundColor": "#E2E8F0",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 6
      }
    },
    {
      "id": "r_56",
      "type": "rectangle",
      "x": 992,
      "y": 394,
      "width": 44,
      "height": 22,
      "strokeColor": "#B45309",
      "backgroundColor": "#F6C270",
      "fillStyle": "solid",
      "strokeWidth": 1.4,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "roundness": {
        "type": 3,
        "value": 3
      }
    },
    {
      "id": "l_57",
      "type": "line",
      "x": 742,
      "y": 405,
      "width": 236,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          236,
          0
        ]
      ],
      "strokeColor": "#64748B",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "l_58",
      "type": "line",
      "x": 826,
      "y": 166,
      "width": 68,
      "height": 239,
      "points": [
        [
          0,
          0
        ],
        [
          68,
          0
        ],
        [
          68,
          239
        ],
        [
          0,
          239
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
      "opacity": 55
    },
    {
      "id": "l_59",
      "type": "line",
      "x": 826,
      "y": 405,
      "width": 68,
      "height": 81,
      "points": [
        [
          0,
          0
        ],
        [
          68,
          0
        ],
        [
          34,
          81
        ],
        [
          0,
          0
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "#A7F3D0",
      "fillStyle": "solid",
      "strokeWidth": 2.2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 75
    },
    {
      "id": "l_60",
      "type": "line",
      "x": 860.0,
      "y": 432.0,
      "width": 20.899999999999977,
      "height": 4.199999999999989,
      "points": [
        [
          0.0,
          0.0
        ],
        [
          2.7000000000000455,
          0.10000000000002274
        ],
        [
          5.399999999999977,
          0.30000000000001137
        ],
        [
          8.0,
          0.6000000000000227
        ],
        [
          10.700000000000045,
          1.1000000000000227
        ],
        [
          13.299999999999955,
          1.6999999999999886
        ],
        [
          15.899999999999977,
          2.3999999999999773
        ],
        [
          18.399999999999977,
          3.1999999999999886
        ],
        [
          20.899999999999977,
          4.199999999999989
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2.0,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "a_61",
      "type": "arrow",
      "x": 860,
      "y": 354,
      "width": 34,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          34,
          0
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
      "id": "t_62",
      "type": "text",
      "x": 900,
      "y": 344,
      "width": 195,
      "height": 16,
      "text": "离轴半径 r ≈ f·α（仅为 1/10）",
      "originalText": "离轴半径 r ≈ f·α（仅为 1/10）",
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
      "id": "r_63",
      "type": "rectangle",
      "x": 618,
      "y": 228,
      "width": 192,
      "height": 68,
      "strokeColor": "#0F766E",
      "backgroundColor": "#E6F4F1",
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
      "id": "t_64",
      "type": "text",
      "x": 628,
      "y": 237,
      "width": 175,
      "height": 49,
      "text": "整束电子全在中央\n绿色近轴安全区内\n不触碰边缘区 → 球差骤降",
      "originalText": "整束电子全在中央\n绿色近轴安全区内\n不触碰边缘区 → 球差骤降",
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
      "id": "a_65",
      "type": "arrow",
      "x": 810,
      "y": 282,
      "width": 12,
      "height": 104,
      "points": [
        [
          0,
          0
        ],
        [
          12,
          104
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
      "id": "t_66",
      "type": "text",
      "x": 910,
      "y": 395,
      "width": 74,
      "height": 13,
      "text": "边缘区未触碰",
      "originalText": "边缘区未触碰",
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
      "id": "a_67",
      "type": "arrow",
      "x": 646,
      "y": 405,
      "width": 0,
      "height": 81,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          81
        ]
      ],
      "strokeColor": "#0F766E",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1.8,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "startArrowhead": "arrow",
      "endArrowhead": "arrow"
    },
    {
      "id": "t_68",
      "type": "text",
      "x": 590,
      "y": 428,
      "width": 52,
      "height": 35,
      "text": "焦距 f\n（短）",
      "originalText": "焦距 f\n（短）",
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
      "id": "t_69",
      "type": "text",
      "x": 888,
      "y": 444,
      "width": 78,
      "height": 15,
      "text": "相同半角 α",
      "originalText": "相同半角 α",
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
      "id": "a_70",
      "type": "arrow",
      "x": 1012,
      "y": 477,
      "width": 0,
      "height": 18,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          18
        ]
      ],
      "strokeColor": "#2B6CB0",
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
      "id": "t_71",
      "type": "text",
      "x": 1024,
      "y": 464,
      "width": 105,
      "height": 30,
      "text": "色差漂移 Δf\n同步缩为 1/10",
      "originalText": "色差漂移 Δf\n同步缩为 1/10",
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
      "id": "r_72",
      "type": "rectangle",
      "x": 660,
      "y": 486,
      "width": 338,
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
      "id": "t_73",
      "type": "text",
      "x": 668,
      "y": 489,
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
      "id": "e_74",
      "type": "ellipse",
      "x": 855,
      "y": 481,
      "width": 10,
      "height": 10,
      "strokeColor": "#0F766E",
      "backgroundColor": "#0F766E",
      "fillStyle": "solid",
      "strokeWidth": 1.5,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100
    },
    {
      "id": "t_75",
      "type": "text",
      "x": 796,
      "y": 512,
      "width": 160,
      "height": 16,
      "text": "束斑极细（亚纳米级）",
      "originalText": "束斑极细（亚纳米级）",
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
      "id": "r_76",
      "type": "rectangle",
      "x": 620,
      "y": 548,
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
      "id": "t_77",
      "type": "text",
      "x": 630,
      "y": 558,
      "width": 466,
      "height": 17,
      "text": "结果：全在近轴安全区 + Δf 极小 + 缩小倍数大 → 束斑极细",
      "originalText": "结果：全在近轴安全区 + Δf 极小 + 缩小倍数大 → 束斑极细",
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
      "id": "l_78",
      "type": "line",
      "x": 44,
      "y": 610,
      "width": 1072,
      "height": 0,
      "points": [
        [
          0,
          0
        ],
        [
          1072,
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
      "id": "r_79",
      "type": "rectangle",
      "x": 44,
      "y": 624,
      "width": 1072,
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
      "id": "t_80",
      "type": "text",
      "x": 66,
      "y": 636,
      "width": 155,
      "height": 22,
      "text": "短焦距的三重优势：",
      "originalText": "短焦距的三重优势：",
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
      "id": "t_81",
      "type": "text",
      "x": 220,
      "y": 636,
      "width": 870,
      "height": 20,
      "text": "① 同样半角 α 下，离轴半径 r ≈ f·α 同步缩小，避开边缘球差区（球差正比于 r³）；",
      "originalText": "① 同样半角 α 下，离轴半径 r ≈ f·α 同步缩小，避开边缘球差区（球差正比于 r³）；",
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
      "id": "t_82",
      "type": "text",
      "x": 66,
      "y": 670,
      "width": 1030,
      "height": 20,
      "text": "② 由布施公式，色差焦距漂移 Δf = f·(ΔV/V₀) 直接正比于 f；  ③ 几何缩小倍数 u/f 同步增大，把上游束腰缩得更细。",
      "originalText": "② 由布施公式，色差焦距漂移 Δf = f·(ΔV/V₀) 直接正比于 f；  ③ 几何缩小倍数 u/f 同步增大，把上游束腰缩得更细。",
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
