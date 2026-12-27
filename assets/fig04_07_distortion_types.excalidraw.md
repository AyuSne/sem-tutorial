---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data
## Text Elements
畸变：清晰度没掉，为什么正方形网格被画歪了？ ^title

一句话：物镜边缘非线性导致相同扫描电流下实际位移偏多或偏少，但电脑按均匀方格填图，网格就歪了。 ^ftr_txt

1 ^l_bt

和第三篇不矛盾：是位移比例偏了 ^l_h

电脑以为每步挪 10 μm，边缘实际挪了 10.2 μm ^l_s

电脑发出的扫描电流（严格等步长）： ^r_t1

0 mA ^i_lb0

1 mA ^i_lb1

2 mA ^i_lb2

3 mA ^i_lb3

4 mA ^i_lb4

经过物镜边缘非线性磁场 ^m_dn_t

样品上电子束实际落点（边缘拉宽）： ^r_t2

10.0μm ^a_d1

10.0μm ^a_d2

10.1μm ^a_d3

10.2μm! ^a_d4

电脑按均匀像素格画图 → 边缘结构被扭曲
注意：每个点本身依然是清晰的（没变糊）！ ^dist_note_t

工程标定：拍标准硅光栅网格 → 拟合畸变场
在 CD-SEM 量测与自动拼图（Stitching）前必做 ^dist_fix_t

2 ^r_bt

低倍大视野常见的三种网格畸变形态 ^r_h

灰虚线为理想正方形参考网格，彩线为实际拍出的变形网格 ^r_s

枕形畸变 ^gt_0

Pincushion ^ge_0

边缘偏转偏大
四角向外拉扯 ^gd_0_t

桶形畸变 ^gt_1

Barrel ^ge_1

边缘偏转偏小
四边向外鼓起 ^gd_1_t

螺旋畸变 ^gt_2

Spiral / S 型 ^ge_2

磁透镜独有！
边缘拉莫尔旋转变化 ^gd_2_t

提示：螺旋畸变是电磁透镜（拉莫尔旋转）特有的现象，普通玻璃光学透镜不会出现。 ^r_bot

%%
## Drawing
```json
{
 "type": "excalidraw",
 "version": 2,
 "source": "mcp-excalidraw-server",
 "elements": [
  {
   "id": "bg",
   "type": "rectangle",
   "x": 0,
   "y": 0,
   "width": 1120,
   "height": 680,
   "angle": 0,
   "strokeColor": "#FFFCF4",
   "backgroundColor": "#FFFCF4",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0001",
   "roundness": null,
   "seed": 107920,
   "version": 1,
   "versionNonce": 115839,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": true
  },
  {
   "id": "title",
   "type": "text",
   "x": 42,
   "y": 24,
   "width": 677.2,
   "height": 37.5,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0002",
   "roundness": null,
   "seed": 123758,
   "version": 1,
   "versionNonce": 131677,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "畸变：清晰度没掉，为什么正方形网格被画歪了？",
   "rawText": "畸变：清晰度没掉，为什么正方形网格被画歪了？",
   "originalText": "畸变：清晰度没掉，为什么正方形网格被画歪了？",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 30,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "dot_0",
   "type": "ellipse",
   "x": 947,
   "y": 44,
   "width": 8,
   "height": 8,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#bbcac9",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0003",
   "roundness": null,
   "seed": 139596,
   "version": 1,
   "versionNonce": 147515,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_1",
   "type": "ellipse",
   "x": 970,
   "y": 44,
   "width": 8,
   "height": 8,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#bbcac9",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0004",
   "roundness": null,
   "seed": 155434,
   "version": 1,
   "versionNonce": 163353,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_2",
   "type": "ellipse",
   "x": 993,
   "y": 44,
   "width": 8,
   "height": 8,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#bbcac9",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0005",
   "roundness": null,
   "seed": 171272,
   "version": 1,
   "versionNonce": 179191,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_3",
   "type": "ellipse",
   "x": 1013,
   "y": 41,
   "width": 14,
   "height": 14,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "#F5C553",
   "fillStyle": "solid",
   "strokeWidth": 1.6,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0006",
   "roundness": null,
   "seed": 187110,
   "version": 1,
   "versionNonce": 195029,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_4",
   "type": "ellipse",
   "x": 1039,
   "y": 44,
   "width": 8,
   "height": 8,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#bbcac9",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0007",
   "roundness": null,
   "seed": 202948,
   "version": 1,
   "versionNonce": 210867,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_5",
   "type": "ellipse",
   "x": 1062,
   "y": 44,
   "width": 8,
   "height": 8,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#bbcac9",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0008",
   "roundness": null,
   "seed": 218786,
   "version": 1,
   "versionNonce": 226705,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "hdr_line",
   "type": "line",
   "x": 42,
   "y": 84,
   "width": 1036,
   "height": 0,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.15,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0009",
   "roundness": null,
   "seed": 234624,
   "version": 1,
   "versionNonce": 242543,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     1036,
     0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "hdr_accent",
   "type": "line",
   "x": 43,
   "y": 84,
   "width": 74,
   "height": 0,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0010",
   "roundness": null,
   "seed": 250462,
   "version": 1,
   "versionNonce": 258381,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     74,
     0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "ftr_line",
   "type": "line",
   "x": 42,
   "y": 604,
   "width": 1036,
   "height": 0,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0011",
   "roundness": null,
   "seed": 266300,
   "version": 1,
   "versionNonce": 274219,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     1036,
     0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "ftr_dot",
   "type": "ellipse",
   "x": 49,
   "y": 629,
   "width": 18,
   "height": 18,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "#F5C553",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.35,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0012",
   "roundness": null,
   "seed": 282138,
   "version": 1,
   "versionNonce": 290057,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "ftr_dot_hi",
   "type": "ellipse",
   "x": 52.6,
   "y": 632.8,
   "width": 4.8,
   "height": 3.8,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "#FFFFFF",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0.3,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0013",
   "roundness": null,
   "seed": 297976,
   "version": 1,
   "versionNonce": 305895,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "ftr_txt",
   "type": "text",
   "x": 82,
   "y": 625,
   "width": 842.95,
   "height": 21.88,
   "angle": 0,
   "strokeColor": "#365264",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0014",
   "roundness": null,
   "seed": 313814,
   "version": 1,
   "versionNonce": 321733,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "一句话：物镜边缘非线性导致相同扫描电流下实际位移偏多或偏少，但电脑按均匀方格填图，网格就歪了。",
   "rawText": "一句话：物镜边缘非线性导致相同扫描电流下实际位移偏多或偏少，但电脑按均匀方格填图，网格就歪了。",
   "originalText": "一句话：物镜边缘非线性导致相同扫描电流下实际位移偏多或偏少，但电脑按均匀方格填图，网格就歪了。",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "l_card",
   "type": "rectangle",
   "x": 42,
   "y": 104,
   "width": 376,
   "height": 480,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "#FFFFFF",
   "fillStyle": "solid",
   "strokeWidth": 1.6,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0015",
   "roundness": {
    "type": 3
   },
   "seed": 329652,
   "version": 1,
   "versionNonce": 337571,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "l_b",
   "type": "ellipse",
   "x": 58,
   "y": 120,
   "width": 28,
   "height": 28,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "#1A6FA8",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0016",
   "roundness": null,
   "seed": 345490,
   "version": 1,
   "versionNonce": 353409,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "l_bt",
   "type": "text",
   "x": 66.94,
   "y": 123,
   "width": 10.12,
   "height": 21.25,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0017",
   "roundness": null,
   "seed": 361328,
   "version": 1,
   "versionNonce": 369247,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "1",
   "rawText": "1",
   "originalText": "1",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "l_h",
   "type": "text",
   "x": 96,
   "y": 121,
   "width": 310.0,
   "height": 25.0,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0018",
   "roundness": null,
   "seed": 377166,
   "version": 1,
   "versionNonce": 385085,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "和第三篇不矛盾：是位移比例偏了",
   "rawText": "和第三篇不矛盾：是位移比例偏了",
   "originalText": "和第三篇不矛盾：是位移比例偏了",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 20,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "l_s",
   "type": "text",
   "x": 96,
   "y": 150,
   "width": 304.78,
   "height": 16.88,
   "angle": 0,
   "strokeColor": "#526b77",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0019",
   "roundness": null,
   "seed": 393004,
   "version": 1,
   "versionNonce": 400923,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "电脑以为每步挪 10 μm，边缘实际挪了 10.2 μm",
   "rawText": "电脑以为每步挪 10 μm，边缘实际挪了 10.2 μm",
   "originalText": "电脑以为每步挪 10 μm，边缘实际挪了 10.2 μm",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_t1",
   "type": "text",
   "x": 62,
   "y": 198,
   "width": 238.09,
   "height": 16.88,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0020",
   "roundness": null,
   "seed": 408842,
   "version": 1,
   "versionNonce": 416761,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "电脑发出的扫描电流（严格等步长）：",
   "rawText": "电脑发出的扫描电流（严格等步长）：",
   "originalText": "电脑发出的扫描电流（严格等步长）：",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_tk0",
   "type": "line",
   "x": 74,
   "y": 224,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0021",
   "roundness": null,
   "seed": 424680,
   "version": 1,
   "versionNonce": 432599,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "i_lb0",
   "type": "text",
   "x": 58.37,
   "y": 248,
   "width": 31.26,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0022",
   "roundness": null,
   "seed": 440518,
   "version": 1,
   "versionNonce": 448437,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "0 mA",
   "rawText": "0 mA",
   "originalText": "0 mA",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_tk1",
   "type": "line",
   "x": 150,
   "y": 224,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0023",
   "roundness": null,
   "seed": 456356,
   "version": 1,
   "versionNonce": 464275,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "i_lb1",
   "type": "text",
   "x": 135.63,
   "y": 248,
   "width": 28.73,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0024",
   "roundness": null,
   "seed": 472194,
   "version": 1,
   "versionNonce": 480113,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "1 mA",
   "rawText": "1 mA",
   "originalText": "1 mA",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_tk2",
   "type": "line",
   "x": 226,
   "y": 224,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0025",
   "roundness": null,
   "seed": 488032,
   "version": 1,
   "versionNonce": 495951,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "i_lb2",
   "type": "text",
   "x": 210.37,
   "y": 248,
   "width": 31.26,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0026",
   "roundness": null,
   "seed": 503870,
   "version": 1,
   "versionNonce": 511789,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "2 mA",
   "rawText": "2 mA",
   "originalText": "2 mA",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_tk3",
   "type": "line",
   "x": 302,
   "y": 224,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0027",
   "roundness": null,
   "seed": 519708,
   "version": 1,
   "versionNonce": 527627,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "i_lb3",
   "type": "text",
   "x": 286.37,
   "y": 248,
   "width": 31.26,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0028",
   "roundness": null,
   "seed": 535546,
   "version": 1,
   "versionNonce": 543465,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "3 mA",
   "rawText": "3 mA",
   "originalText": "3 mA",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_tk4",
   "type": "line",
   "x": 378,
   "y": 224,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0029",
   "roundness": null,
   "seed": 551384,
   "version": 1,
   "versionNonce": 559303,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "i_lb4",
   "type": "text",
   "x": 362.37,
   "y": 248,
   "width": 31.26,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0030",
   "roundness": null,
   "seed": 567222,
   "version": 1,
   "versionNonce": 575141,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "4 mA",
   "rawText": "4 mA",
   "originalText": "4 mA",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "i_bar",
   "type": "line",
   "x": 74,
   "y": 234,
   "width": 304,
   "height": 0,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.8,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0031",
   "roundness": null,
   "seed": 583060,
   "version": 1,
   "versionNonce": 590979,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     304,
     0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "m_dn",
   "type": "arrow",
   "x": 230,
   "y": 274,
   "width": 0,
   "height": 30,
   "angle": 0,
   "strokeColor": "#D46A1A",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.15,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0032",
   "roundness": null,
   "seed": 598898,
   "version": 1,
   "versionNonce": 606817,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     30
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": "arrow",
   "lastCommittedPoint": null
  },
  {
   "id": "m_dn_t",
   "type": "text",
   "x": 242,
   "y": 278,
   "width": 144.25,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#D46A1A",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0033",
   "roundness": null,
   "seed": 614736,
   "version": 1,
   "versionNonce": 622655,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "经过物镜边缘非线性磁场",
   "rawText": "经过物镜边缘非线性磁场",
   "originalText": "经过物镜边缘非线性磁场",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_t2",
   "type": "text",
   "x": 62,
   "y": 314,
   "width": 238.09,
   "height": 16.88,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0034",
   "roundness": null,
   "seed": 630574,
   "version": 1,
   "versionNonce": 638493,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "样品上电子束实际落点（边缘拉宽）：",
   "rawText": "样品上电子束实际落点（边缘拉宽）：",
   "originalText": "样品上电子束实际落点（边缘拉宽）：",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "a_bar",
   "type": "line",
   "x": 74,
   "y": 352,
   "width": 318,
   "height": 0,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.8,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0035",
   "roundness": null,
   "seed": 646412,
   "version": 1,
   "versionNonce": 654331,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     318,
     0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_tk0",
   "type": "line",
   "x": 74,
   "y": 342,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0036",
   "roundness": null,
   "seed": 662250,
   "version": 1,
   "versionNonce": 670169,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_tk1",
   "type": "line",
   "x": 146,
   "y": 342,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0037",
   "roundness": null,
   "seed": 678088,
   "version": 1,
   "versionNonce": 686007,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_tk2",
   "type": "line",
   "x": 220,
   "y": 342,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0038",
   "roundness": null,
   "seed": 693926,
   "version": 1,
   "versionNonce": 701845,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_tk3",
   "type": "line",
   "x": 300,
   "y": 342,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0039",
   "roundness": null,
   "seed": 709764,
   "version": 1,
   "versionNonce": 717683,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_tk4",
   "type": "line",
   "x": 392,
   "y": 342,
   "width": 0,
   "height": 20,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0040",
   "roundness": null,
   "seed": 725602,
   "version": 1,
   "versionNonce": 733521,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0
    ],
    [
     0,
     20
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "a_d1",
   "type": "text",
   "x": 87.38,
   "y": 366,
   "width": 45.25,
   "height": 13.75,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0041",
   "roundness": null,
   "seed": 741440,
   "version": 1,
   "versionNonce": 749359,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "10.0μm",
   "rawText": "10.0μm",
   "originalText": "10.0μm",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "a_d2",
   "type": "text",
   "x": 160.38,
   "y": 366,
   "width": 45.25,
   "height": 13.75,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0042",
   "roundness": null,
   "seed": 757278,
   "version": 1,
   "versionNonce": 765197,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "10.0μm",
   "rawText": "10.0μm",
   "originalText": "10.0μm",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "a_d3",
   "type": "text",
   "x": 238.59,
   "y": 366,
   "width": 42.83,
   "height": 13.75,
   "angle": 0,
   "strokeColor": "#D46A1A",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0043",
   "roundness": null,
   "seed": 773116,
   "version": 1,
   "versionNonce": 781035,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "10.1μm",
   "rawText": "10.1μm",
   "originalText": "10.1μm",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "a_d4",
   "type": "text",
   "x": 320.37,
   "y": 366,
   "width": 51.26,
   "height": 14.38,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0044",
   "roundness": null,
   "seed": 788954,
   "version": 1,
   "versionNonce": 796873,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "10.2μm!",
   "rawText": "10.2μm!",
   "originalText": "10.2μm!",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "dist_note_box",
   "type": "rectangle",
   "x": 62.0,
   "y": 408,
   "width": 336,
   "height": 74,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "#E4F2FB",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0045",
   "roundness": {
    "type": 3
   },
   "seed": 804792,
   "version": 1,
   "versionNonce": 812711,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dist_note_t",
   "type": "text",
   "x": 100.5,
   "y": 429.38,
   "width": 259.0,
   "height": 31.25,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0046",
   "roundness": null,
   "seed": 820630,
   "version": 1,
   "versionNonce": 828549,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "电脑按均匀像素格画图 → 边缘结构被扭曲\n注意：每个点本身依然是清晰的（没变糊）！",
   "rawText": "电脑按均匀像素格画图 → 边缘结构被扭曲\n注意：每个点本身依然是清晰的（没变糊）！",
   "originalText": "电脑按均匀像素格画图 → 边缘结构被扭曲\n注意：每个点本身依然是清晰的（没变糊）！",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "dist_fix_box",
   "type": "rectangle",
   "x": 62.0,
   "y": 498,
   "width": 336,
   "height": 66,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "#E8F5F1",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0047",
   "roundness": {
    "type": 3
   },
   "seed": 836468,
   "version": 1,
   "versionNonce": 844387,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dist_fix_t",
   "type": "text",
   "x": 87.31,
   "y": 515.38,
   "width": 285.38,
   "height": 31.25,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0048",
   "roundness": null,
   "seed": 852306,
   "version": 1,
   "versionNonce": 860225,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "工程标定：拍标准硅光栅网格 → 拟合畸变场\n在 CD-SEM 量测与自动拼图（Stitching）前必做",
   "rawText": "工程标定：拍标准硅光栅网格 → 拟合畸变场\n在 CD-SEM 量测与自动拼图（Stitching）前必做",
   "originalText": "工程标定：拍标准硅光栅网格 → 拟合畸变场\n在 CD-SEM 量测与自动拼图（Stitching）前必做",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_card",
   "type": "rectangle",
   "x": 438,
   "y": 104,
   "width": 640,
   "height": 480,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "#FFFFFF",
   "fillStyle": "solid",
   "strokeWidth": 1.6,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0049",
   "roundness": {
    "type": 3
   },
   "seed": 868144,
   "version": 1,
   "versionNonce": 876063,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "r_b",
   "type": "ellipse",
   "x": 454,
   "y": 120,
   "width": 28,
   "height": 28,
   "angle": 0,
   "strokeColor": "#6B46A8",
   "backgroundColor": "#6B46A8",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0050",
   "roundness": null,
   "seed": 883982,
   "version": 1,
   "versionNonce": 891901,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "r_bt",
   "type": "text",
   "x": 461.07,
   "y": 123,
   "width": 13.86,
   "height": 21.25,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0051",
   "roundness": null,
   "seed": 899820,
   "version": 1,
   "versionNonce": 907739,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "2",
   "rawText": "2",
   "originalText": "2",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_h",
   "type": "text",
   "x": 492,
   "y": 121,
   "width": 330.4,
   "height": 25.0,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0052",
   "roundness": null,
   "seed": 915658,
   "version": 1,
   "versionNonce": 923577,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "低倍大视野常见的三种网格畸变形态",
   "rawText": "低倍大视野常见的三种网格畸变形态",
   "originalText": "低倍大视野常见的三种网格畸变形态",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 20,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_s",
   "type": "text",
   "x": 492,
   "y": 150,
   "width": 362.02,
   "height": 16.88,
   "angle": 0,
   "strokeColor": "#526b77",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0053",
   "roundness": null,
   "seed": 931496,
   "version": 1,
   "versionNonce": 939415,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "灰虚线为理想正方形参考网格，彩线为实际拍出的变形网格",
   "rawText": "灰虚线为理想正方形参考网格，彩线为实际拍出的变形网格",
   "originalText": "灰虚线为理想正方形参考网格，彩线为实际拍出的变形网格",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "g0_bg",
   "type": "rectangle",
   "x": 462,
   "y": 204,
   "width": 178,
   "height": 178,
   "angle": 0,
   "strokeColor": "#3A4E5C",
   "backgroundColor": "#1C2730",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0054",
   "roundness": {
    "type": 3
   },
   "seed": 947334,
   "version": 1,
   "versionNonce": 955253,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g0_ref",
   "type": "rectangle",
   "x": 484,
   "y": 226,
   "width": 134,
   "height": 134,
   "angle": 0,
   "strokeColor": "#607888",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.1,
   "strokeStyle": "dashed",
   "roughness": 0.25,
   "opacity": 65,
   "groupIds": [],
   "frameId": null,
   "index": "a0055",
   "roundness": null,
   "seed": 963172,
   "version": 1,
   "versionNonce": 971091,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g0_h0",
   "type": "line",
   "x": 469.96,
   "y": 211.96,
   "width": 162.09,
   "height": 12.38,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0056",
   "roundness": {
    "type": 2
   },
   "seed": 979010,
   "version": 1,
   "versionNonce": 986929,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     24.32,
     5.42
    ],
    [
     45.16,
     9.29
    ],
    [
     63.68,
     11.61
    ],
    [
     81.04,
     12.38
    ],
    [
     98.4,
     11.61
    ],
    [
     116.92,
     9.29
    ],
    [
     137.76,
     5.42
    ],
    [
     162.09,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_h1",
   "type": "line",
   "x": 479.24,
   "y": 257.12,
   "width": 143.51,
   "height": 6.19,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0057",
   "roundness": {
    "type": 2
   },
   "seed": 994848,
   "version": 1,
   "versionNonce": 1002767,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     22.0,
     2.71
    ],
    [
     40.52,
     4.64
    ],
    [
     56.72,
     5.8
    ],
    [
     71.76,
     6.19
    ],
    [
     86.79,
     5.8
    ],
    [
     102.99,
     4.64
    ],
    [
     121.51,
     2.71
    ],
    [
     143.51,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_h2",
   "type": "line",
   "x": 482.34,
   "y": 293.0,
   "width": 137.32,
   "height": 0.0,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0058",
   "roundness": {
    "type": 2
   },
   "seed": 1010686,
   "version": 1,
   "versionNonce": 1018605,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     21.23,
     0.0
    ],
    [
     38.97,
     0.0
    ],
    [
     54.4,
     0.0
    ],
    [
     68.66,
     0.0
    ],
    [
     82.93,
     0.0
    ],
    [
     98.35,
     0.0
    ],
    [
     116.1,
     0.0
    ],
    [
     137.32,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_h3",
   "type": "line",
   "x": 479.24,
   "y": 328.88,
   "width": 143.51,
   "height": 6.19,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0059",
   "roundness": {
    "type": 2
   },
   "seed": 1026524,
   "version": 1,
   "versionNonce": 1034443,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     22.0,
     -2.71
    ],
    [
     40.52,
     -4.64
    ],
    [
     56.72,
     -5.8
    ],
    [
     71.76,
     -6.19
    ],
    [
     86.79,
     -5.8
    ],
    [
     102.99,
     -4.64
    ],
    [
     121.51,
     -2.71
    ],
    [
     143.51,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_h4",
   "type": "line",
   "x": 469.96,
   "y": 374.04,
   "width": 162.09,
   "height": 12.38,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0060",
   "roundness": {
    "type": 2
   },
   "seed": 1042362,
   "version": 1,
   "versionNonce": 1050281,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     24.32,
     -5.42
    ],
    [
     45.16,
     -9.29
    ],
    [
     63.68,
     -11.61
    ],
    [
     81.04,
     -12.38
    ],
    [
     98.4,
     -11.61
    ],
    [
     116.92,
     -9.29
    ],
    [
     137.76,
     -5.42
    ],
    [
     162.09,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_v0",
   "type": "line",
   "x": 469.96,
   "y": 211.96,
   "width": 12.38,
   "height": 162.09,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0061",
   "roundness": {
    "type": 2
   },
   "seed": 1058200,
   "version": 1,
   "versionNonce": 1066119,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     5.42,
     24.32
    ],
    [
     9.29,
     45.16
    ],
    [
     11.61,
     63.68
    ],
    [
     12.38,
     81.04
    ],
    [
     11.61,
     98.4
    ],
    [
     9.29,
     116.92
    ],
    [
     5.42,
     137.76
    ],
    [
     0.0,
     162.09
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_v1",
   "type": "line",
   "x": 515.12,
   "y": 221.24,
   "width": 6.19,
   "height": 143.51,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0062",
   "roundness": {
    "type": 2
   },
   "seed": 1074038,
   "version": 1,
   "versionNonce": 1081957,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     2.71,
     22.0
    ],
    [
     4.64,
     40.52
    ],
    [
     5.8,
     56.72
    ],
    [
     6.19,
     71.76
    ],
    [
     5.8,
     86.79
    ],
    [
     4.64,
     102.99
    ],
    [
     2.71,
     121.51
    ],
    [
     0.0,
     143.51
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_v2",
   "type": "line",
   "x": 551.0,
   "y": 224.34,
   "width": 0.0,
   "height": 137.32,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0063",
   "roundness": {
    "type": 2
   },
   "seed": 1089876,
   "version": 1,
   "versionNonce": 1097795,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     0.0,
     21.23
    ],
    [
     0.0,
     38.97
    ],
    [
     0.0,
     54.4
    ],
    [
     0.0,
     68.66
    ],
    [
     0.0,
     82.93
    ],
    [
     0.0,
     98.35
    ],
    [
     0.0,
     116.1
    ],
    [
     0.0,
     137.32
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_v3",
   "type": "line",
   "x": 586.88,
   "y": 221.24,
   "width": 6.19,
   "height": 143.51,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0064",
   "roundness": {
    "type": 2
   },
   "seed": 1105714,
   "version": 1,
   "versionNonce": 1113633,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -2.71,
     22.0
    ],
    [
     -4.64,
     40.52
    ],
    [
     -5.8,
     56.72
    ],
    [
     -6.19,
     71.76
    ],
    [
     -5.8,
     86.79
    ],
    [
     -4.64,
     102.99
    ],
    [
     -2.71,
     121.51
    ],
    [
     0.0,
     143.51
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g0_v4",
   "type": "line",
   "x": 632.04,
   "y": 211.96,
   "width": 12.38,
   "height": 162.09,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0065",
   "roundness": {
    "type": 2
   },
   "seed": 1121552,
   "version": 1,
   "versionNonce": 1129471,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -5.42,
     24.32
    ],
    [
     -9.29,
     45.16
    ],
    [
     -11.61,
     63.68
    ],
    [
     -12.38,
     81.04
    ],
    [
     -11.61,
     98.4
    ],
    [
     -9.29,
     116.92
    ],
    [
     -5.42,
     137.76
    ],
    [
     0.0,
     162.09
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "gt_0",
   "type": "text",
   "x": 514.32,
   "y": 396,
   "width": 73.36,
   "height": 21.25,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0066",
   "roundness": null,
   "seed": 1137390,
   "version": 1,
   "versionNonce": 1145309,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "枕形畸变",
   "rawText": "枕形畸变",
   "originalText": "枕形畸变",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "ge_0",
   "type": "text",
   "x": 515.5,
   "y": 420,
   "width": 71.0,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#526b77",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0067",
   "roundness": null,
   "seed": 1153228,
   "version": 1,
   "versionNonce": 1161147,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "Pincushion",
   "rawText": "Pincushion",
   "originalText": "Pincushion",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "gd_0_box",
   "type": "rectangle",
   "x": 464.0,
   "y": 448,
   "width": 174,
   "height": 54,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "#FFFCF4",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0068",
   "roundness": {
    "type": 3
   },
   "seed": 1169066,
   "version": 1,
   "versionNonce": 1176985,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "gd_0_t",
   "type": "text",
   "x": 510.75,
   "y": 459.38,
   "width": 80.5,
   "height": 31.25,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0069",
   "roundness": null,
   "seed": 1184904,
   "version": 1,
   "versionNonce": 1192823,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "边缘偏转偏大\n四角向外拉扯",
   "rawText": "边缘偏转偏大\n四角向外拉扯",
   "originalText": "边缘偏转偏大\n四角向外拉扯",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "g1_bg",
   "type": "rectangle",
   "x": 670,
   "y": 204,
   "width": 178,
   "height": 178,
   "angle": 0,
   "strokeColor": "#3A4E5C",
   "backgroundColor": "#1C2730",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0070",
   "roundness": {
    "type": 3
   },
   "seed": 1200742,
   "version": 1,
   "versionNonce": 1208661,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g1_ref",
   "type": "rectangle",
   "x": 692,
   "y": 226,
   "width": 134,
   "height": 134,
   "angle": 0,
   "strokeColor": "#607888",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.1,
   "strokeStyle": "dashed",
   "roughness": 0.25,
   "opacity": 65,
   "groupIds": [],
   "frameId": null,
   "index": "a0071",
   "roundness": null,
   "seed": 1216580,
   "version": 1,
   "versionNonce": 1224499,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g1_h0",
   "type": "line",
   "x": 717.73,
   "y": 251.73,
   "width": 82.54,
   "height": 16.21,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0072",
   "roundness": {
    "type": 2
   },
   "seed": 1232418,
   "version": 1,
   "versionNonce": 1240337,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     5.0,
     -7.09
    ],
    [
     14.56,
     -12.16
    ],
    [
     27.15,
     -15.2
    ],
    [
     41.27,
     -16.21
    ],
    [
     55.39,
     -15.2
    ],
    [
     67.99,
     -12.16
    ],
    [
     77.55,
     -7.09
    ],
    [
     82.54,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_h1",
   "type": "line",
   "x": 705.57,
   "y": 266.28,
   "width": 106.87,
   "height": 8.11,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0073",
   "roundness": {
    "type": 2
   },
   "seed": 1248256,
   "version": 1,
   "versionNonce": 1256175,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     8.04,
     -3.55
    ],
    [
     20.64,
     -6.08
    ],
    [
     36.27,
     -7.6
    ],
    [
     53.43,
     -8.11
    ],
    [
     70.59,
     -7.6
    ],
    [
     86.23,
     -6.08
    ],
    [
     98.83,
     -3.55
    ],
    [
     106.87,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_h2",
   "type": "line",
   "x": 701.51,
   "y": 293.0,
   "width": 114.97,
   "height": 0.0,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0074",
   "roundness": {
    "type": 2
   },
   "seed": 1264094,
   "version": 1,
   "versionNonce": 1272013,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     9.05,
     0.0
    ],
    [
     22.66,
     0.0
    ],
    [
     39.31,
     0.0
    ],
    [
     57.49,
     0.0
    ],
    [
     75.66,
     0.0
    ],
    [
     92.31,
     0.0
    ],
    [
     105.92,
     0.0
    ],
    [
     114.97,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_h3",
   "type": "line",
   "x": 705.57,
   "y": 319.72,
   "width": 106.87,
   "height": 8.11,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0075",
   "roundness": {
    "type": 2
   },
   "seed": 1279932,
   "version": 1,
   "versionNonce": 1287851,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     8.04,
     3.55
    ],
    [
     20.64,
     6.08
    ],
    [
     36.27,
     7.6
    ],
    [
     53.43,
     8.11
    ],
    [
     70.59,
     7.6
    ],
    [
     86.23,
     6.08
    ],
    [
     98.83,
     3.55
    ],
    [
     106.87,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_h4",
   "type": "line",
   "x": 717.73,
   "y": 334.27,
   "width": 82.54,
   "height": 16.21,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0076",
   "roundness": {
    "type": 2
   },
   "seed": 1295770,
   "version": 1,
   "versionNonce": 1303689,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     5.0,
     7.09
    ],
    [
     14.56,
     12.16
    ],
    [
     27.15,
     15.2
    ],
    [
     41.27,
     16.21
    ],
    [
     55.39,
     15.2
    ],
    [
     67.99,
     12.16
    ],
    [
     77.55,
     7.09
    ],
    [
     82.54,
     0.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_v0",
   "type": "line",
   "x": 717.73,
   "y": 251.73,
   "width": 16.21,
   "height": 82.54,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0077",
   "roundness": {
    "type": 2
   },
   "seed": 1311608,
   "version": 1,
   "versionNonce": 1319527,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -7.09,
     5.0
    ],
    [
     -12.16,
     14.56
    ],
    [
     -15.2,
     27.15
    ],
    [
     -16.21,
     41.27
    ],
    [
     -15.2,
     55.39
    ],
    [
     -12.16,
     67.99
    ],
    [
     -7.09,
     77.55
    ],
    [
     0.0,
     82.54
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_v1",
   "type": "line",
   "x": 732.28,
   "y": 239.57,
   "width": 8.11,
   "height": 106.87,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0078",
   "roundness": {
    "type": 2
   },
   "seed": 1327446,
   "version": 1,
   "versionNonce": 1335365,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -3.55,
     8.04
    ],
    [
     -6.08,
     20.64
    ],
    [
     -7.6,
     36.27
    ],
    [
     -8.11,
     53.43
    ],
    [
     -7.6,
     70.59
    ],
    [
     -6.08,
     86.23
    ],
    [
     -3.55,
     98.83
    ],
    [
     0.0,
     106.87
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_v2",
   "type": "line",
   "x": 759.0,
   "y": 235.51,
   "width": 0.0,
   "height": 114.97,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0079",
   "roundness": {
    "type": 2
   },
   "seed": 1343284,
   "version": 1,
   "versionNonce": 1351203,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     0.0,
     9.05
    ],
    [
     0.0,
     22.66
    ],
    [
     0.0,
     39.31
    ],
    [
     0.0,
     57.49
    ],
    [
     0.0,
     75.66
    ],
    [
     0.0,
     92.31
    ],
    [
     0.0,
     105.92
    ],
    [
     0.0,
     114.97
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_v3",
   "type": "line",
   "x": 785.72,
   "y": 239.57,
   "width": 8.11,
   "height": 106.87,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0080",
   "roundness": {
    "type": 2
   },
   "seed": 1359122,
   "version": 1,
   "versionNonce": 1367041,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     3.55,
     8.04
    ],
    [
     6.08,
     20.64
    ],
    [
     7.6,
     36.27
    ],
    [
     8.11,
     53.43
    ],
    [
     7.6,
     70.59
    ],
    [
     6.08,
     86.23
    ],
    [
     3.55,
     98.83
    ],
    [
     0.0,
     106.87
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g1_v4",
   "type": "line",
   "x": 800.27,
   "y": 251.73,
   "width": 16.21,
   "height": 82.54,
   "angle": 0,
   "strokeColor": "#7CC2EB",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0081",
   "roundness": {
    "type": 2
   },
   "seed": 1374960,
   "version": 1,
   "versionNonce": 1382879,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     7.09,
     5.0
    ],
    [
     12.16,
     14.56
    ],
    [
     15.2,
     27.15
    ],
    [
     16.21,
     41.27
    ],
    [
     15.2,
     55.39
    ],
    [
     12.16,
     67.99
    ],
    [
     7.09,
     77.55
    ],
    [
     0.0,
     82.54
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "gt_1",
   "type": "text",
   "x": 722.32,
   "y": 396,
   "width": 73.36,
   "height": 21.25,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0082",
   "roundness": null,
   "seed": 1390798,
   "version": 1,
   "versionNonce": 1398717,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "桶形畸变",
   "rawText": "桶形畸变",
   "originalText": "桶形畸变",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "ge_1",
   "type": "text",
   "x": 736.62,
   "y": 420,
   "width": 44.75,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#526b77",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0083",
   "roundness": null,
   "seed": 1406636,
   "version": 1,
   "versionNonce": 1414555,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "Barrel",
   "rawText": "Barrel",
   "originalText": "Barrel",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "gd_1_box",
   "type": "rectangle",
   "x": 672.0,
   "y": 448,
   "width": 174,
   "height": 54,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "#FFFCF4",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0084",
   "roundness": {
    "type": 3
   },
   "seed": 1422474,
   "version": 1,
   "versionNonce": 1430393,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "gd_1_t",
   "type": "text",
   "x": 718.75,
   "y": 459.38,
   "width": 80.5,
   "height": 31.25,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0085",
   "roundness": null,
   "seed": 1438312,
   "version": 1,
   "versionNonce": 1446231,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "边缘偏转偏小\n四边向外鼓起",
   "rawText": "边缘偏转偏小\n四边向外鼓起",
   "originalText": "边缘偏转偏小\n四边向外鼓起",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "g2_bg",
   "type": "rectangle",
   "x": 878,
   "y": 204,
   "width": 178,
   "height": 178,
   "angle": 0,
   "strokeColor": "#3A4E5C",
   "backgroundColor": "#1C2730",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0086",
   "roundness": {
    "type": 3
   },
   "seed": 1454150,
   "version": 1,
   "versionNonce": 1462069,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g2_ref",
   "type": "rectangle",
   "x": 900,
   "y": 226,
   "width": 134,
   "height": 134,
   "angle": 0,
   "strokeColor": "#607888",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.1,
   "strokeStyle": "dashed",
   "roughness": 0.25,
   "opacity": 65,
   "groupIds": [],
   "frameId": null,
   "index": "a0087",
   "roundness": null,
   "seed": 1469988,
   "version": 1,
   "versionNonce": 1477907,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "g2_h0",
   "type": "line",
   "x": 941.34,
   "y": 221.67,
   "width": 96.99,
   "height": 45.66,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0088",
   "roundness": {
    "type": 2
   },
   "seed": 1485826,
   "version": 1,
   "versionNonce": 1493745,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     5.88,
     7.31
    ],
    [
     14.43,
     12.46
    ],
    [
     25.04,
     16.08
    ],
    [
     37.36,
     19.02
    ],
    [
     51.12,
     22.29
    ],
    [
     66.01,
     27.02
    ],
    [
     81.58,
     34.41
    ],
    [
     96.99,
     45.66
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_h1",
   "type": "line",
   "x": 922.69,
   "y": 252.65,
   "width": 103.17,
   "height": 29.11,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0089",
   "roundness": {
    "type": 2
   },
   "seed": 1501664,
   "version": 1,
   "versionNonce": 1509583,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     9.51,
     6.83
    ],
    [
     20.61,
     10.77
    ],
    [
     32.78,
     12.69
    ],
    [
     45.78,
     13.59
    ],
    [
     59.52,
     14.53
    ],
    [
     73.89,
     16.65
    ],
    [
     88.63,
     21.12
    ],
    [
     103.17,
     29.11
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_h2",
   "type": "line",
   "x": 914.69,
   "y": 281.3,
   "width": 104.62,
   "height": 23.39,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0090",
   "roundness": {
    "type": 2
   },
   "seed": 1517502,
   "version": 1,
   "versionNonce": 1525421,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     12.42,
     6.74
    ],
    [
     25.55,
     10.22
    ],
    [
     38.91,
     11.51
    ],
    [
     52.31,
     11.7
    ],
    [
     65.71,
     11.88
    ],
    [
     79.07,
     13.17
    ],
    [
     92.2,
     16.66
    ],
    [
     104.62,
     23.39
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_h3",
   "type": "line",
   "x": 908.14,
   "y": 304.24,
   "width": 103.17,
   "height": 29.11,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0091",
   "roundness": {
    "type": 2
   },
   "seed": 1533340,
   "version": 1,
   "versionNonce": 1541259,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     14.54,
     7.99
    ],
    [
     29.28,
     12.46
    ],
    [
     43.65,
     14.58
    ],
    [
     57.39,
     15.52
    ],
    [
     70.39,
     16.42
    ],
    [
     82.56,
     18.34
    ],
    [
     93.66,
     22.28
    ],
    [
     103.17,
     29.11
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_h4",
   "type": "line",
   "x": 895.67,
   "y": 318.66,
   "width": 96.99,
   "height": 45.66,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0092",
   "roundness": {
    "type": 2
   },
   "seed": 1549178,
   "version": 1,
   "versionNonce": 1557097,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     15.41,
     11.25
    ],
    [
     30.98,
     18.64
    ],
    [
     45.87,
     23.37
    ],
    [
     59.63,
     26.64
    ],
    [
     71.95,
     29.58
    ],
    [
     82.56,
     33.2
    ],
    [
     91.11,
     38.35
    ],
    [
     96.99,
     45.66
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_v0",
   "type": "line",
   "x": 941.34,
   "y": 221.67,
   "width": 45.66,
   "height": 96.99,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0093",
   "roundness": {
    "type": 2
   },
   "seed": 1565016,
   "version": 1,
   "versionNonce": 1572935,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -11.25,
     15.41
    ],
    [
     -18.64,
     30.98
    ],
    [
     -23.37,
     45.87
    ],
    [
     -26.64,
     59.63
    ],
    [
     -29.58,
     71.95
    ],
    [
     -33.2,
     82.56
    ],
    [
     -38.35,
     91.11
    ],
    [
     -45.66,
     96.99
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_v1",
   "type": "line",
   "x": 955.76,
   "y": 234.14,
   "width": 29.11,
   "height": 103.17,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0094",
   "roundness": {
    "type": 2
   },
   "seed": 1580854,
   "version": 1,
   "versionNonce": 1588773,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -7.99,
     14.54
    ],
    [
     -12.46,
     29.28
    ],
    [
     -14.58,
     43.65
    ],
    [
     -15.52,
     57.39
    ],
    [
     -16.42,
     70.39
    ],
    [
     -18.34,
     82.56
    ],
    [
     -22.28,
     93.66
    ],
    [
     -29.11,
     103.17
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_v2",
   "type": "line",
   "x": 978.7,
   "y": 240.69,
   "width": 23.39,
   "height": 104.62,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0095",
   "roundness": {
    "type": 2
   },
   "seed": 1596692,
   "version": 1,
   "versionNonce": 1604611,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -6.74,
     12.42
    ],
    [
     -10.22,
     25.55
    ],
    [
     -11.51,
     38.91
    ],
    [
     -11.7,
     52.31
    ],
    [
     -11.88,
     65.71
    ],
    [
     -13.17,
     79.07
    ],
    [
     -16.66,
     92.2
    ],
    [
     -23.39,
     104.62
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_v3",
   "type": "line",
   "x": 1007.35,
   "y": 248.69,
   "width": 29.11,
   "height": 103.17,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 72,
   "groupIds": [],
   "frameId": null,
   "index": "a0096",
   "roundness": {
    "type": 2
   },
   "seed": 1612530,
   "version": 1,
   "versionNonce": 1620449,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -6.83,
     9.51
    ],
    [
     -10.77,
     20.61
    ],
    [
     -12.69,
     32.78
    ],
    [
     -13.59,
     45.78
    ],
    [
     -14.53,
     59.52
    ],
    [
     -16.65,
     73.89
    ],
    [
     -21.12,
     88.63
    ],
    [
     -29.11,
     103.17
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "g2_v4",
   "type": "line",
   "x": 1038.33,
   "y": 267.34,
   "width": 45.66,
   "height": 96.99,
   "angle": 0,
   "strokeColor": "#D4A5FF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1.9,
   "strokeStyle": "solid",
   "roughness": 0.1,
   "opacity": 95,
   "groupIds": [],
   "frameId": null,
   "index": "a0097",
   "roundness": {
    "type": 2
   },
   "seed": 1628368,
   "version": 1,
   "versionNonce": 1636287,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0.0,
     0.0
    ],
    [
     -7.31,
     5.88
    ],
    [
     -12.46,
     14.43
    ],
    [
     -16.08,
     25.04
    ],
    [
     -19.02,
     37.36
    ],
    [
     -22.29,
     51.12
    ],
    [
     -27.02,
     66.01
    ],
    [
     -34.41,
     81.58
    ],
    [
     -45.66,
     96.99
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "gt_2",
   "type": "text",
   "x": 930.32,
   "y": 396,
   "width": 73.36,
   "height": 21.25,
   "angle": 0,
   "strokeColor": "#162F42",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0098",
   "roundness": null,
   "seed": 1644206,
   "version": 1,
   "versionNonce": 1652125,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "螺旋畸变",
   "rawText": "螺旋畸变",
   "originalText": "螺旋畸变",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 17,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "ge_2",
   "type": "text",
   "x": 925.62,
   "y": 420,
   "width": 82.75,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#526b77",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0099",
   "roundness": null,
   "seed": 1660044,
   "version": 1,
   "versionNonce": 1667963,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "Spiral / S 型",
   "rawText": "Spiral / S 型",
   "originalText": "Spiral / S 型",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "gd_2_box",
   "type": "rectangle",
   "x": 880.0,
   "y": 448,
   "width": 174,
   "height": 54,
   "angle": 0,
   "strokeColor": "#6B46A8",
   "backgroundColor": "#FFFCF4",
   "fillStyle": "solid",
   "strokeWidth": 1.5,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0100",
   "roundness": {
    "type": 3
   },
   "seed": 1675882,
   "version": 1,
   "versionNonce": 1683801,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "gd_2_t",
   "type": "text",
   "x": 907.62,
   "y": 459.38,
   "width": 118.75,
   "height": 31.25,
   "angle": 0,
   "strokeColor": "#6B46A8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0101",
   "roundness": null,
   "seed": 1691720,
   "version": 1,
   "versionNonce": 1699639,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "磁透镜独有！\n边缘拉莫尔旋转变化",
   "rawText": "磁透镜独有！\n边缘拉莫尔旋转变化",
   "originalText": "磁透镜独有！\n边缘拉莫尔旋转变化",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_bot",
   "type": "text",
   "x": 504.06,
   "y": 534,
   "width": 507.88,
   "height": 16.25,
   "angle": 0,
   "strokeColor": "#6B46A8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0102",
   "roundness": null,
   "seed": 1707558,
   "version": 1,
   "versionNonce": 1715477,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "提示：螺旋畸变是电磁透镜（拉莫尔旋转）特有的现象，普通玻璃光学透镜不会出现。",
   "rawText": "提示：螺旋畸变是电磁透镜（拉莫尔旋转）特有的现象，普通玻璃光学透镜不会出现。",
   "originalText": "提示：螺旋畸变是电磁透镜（拉莫尔旋转）特有的现象，普通玻璃光学透镜不会出现。",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  }
 ],
 "appState": {
  "gridSize": null,
  "viewBackgroundColor": "#FFFCF4"
 },
 "files": {}
}
```
%%
