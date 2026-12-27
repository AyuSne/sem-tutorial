---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data
## Text Elements
50/60 Hz 电磁干扰 vs 机械振动：一秒看懂锯齿波浪 ^title

一句话：50 Hz 杂散磁场每 20 ms 左右推拉电子束一次，帧扫描时间翻倍、竖边锯齿数就严丝合缝翻倍；机械振动则无锁相规律。 ^ftr_txt

1 ^l_bt

为什么竖边变锯齿，且帧时间翻倍、齿数翻倍？ ^l_h

逐行向下慢推扫描 × 50 Hz（20 ms 周期）交变磁场横向推拉 ^l_s

50 Hz 磁场摆动 ^text_21

每 20 ms 一周期 ^text_22

慢推向下 ^text_25

整帧扫描 = 1 秒 ^text_27

1 秒经历 50 周期
竖边数出 50 个齿 ^text_29

整帧扫描 = 2 秒 ^text_31

2 秒经历 100 周期
齿数严丝合缝翻倍！ ^text_33

实操秒级验证法：把扫描速度放慢 2 倍（单帧时间 ×2）
• 齿数严格变 2 倍 → 100% 是 50/60 Hz 工频杂散磁场（查配电柜、变压器、接地环路）
• 齿数不按比例变 → 多为机械振动或声波干扰（查气浮台、空调风、真空泵） ^hz_law_t

2 ^r_bt

一秒区分：电磁干扰 vs 机械振动 ^r_h

看波浪的「整齐程度」与「是否随市电周期锁相」 ^r_s

① 工频杂散磁场（50 / 60 Hz） ^text_42

• 锯齿极其整齐等距
• 频率死锁 50/60 Hz
• 来源：配电箱、电梯、
  大电流电缆
• 对策：主动消磁器、
  远离强电、改快扫平均 ^text_45

② 机械振动 / 声波干扰 ^text_47

• 波纹粗细疏密杂乱
• 偶发剧烈晃动，不锁相
• 来源：脚步、地铁、
  空调轰鸣、机械泵
• 对策：查气浮防震台、
  关强风空调、加防声罩 ^text_50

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
   "seed": 107919,
   "version": 1,
   "versionNonce": 115838,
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
   "width": 718.8,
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
   "seed": 123757,
   "version": 1,
   "versionNonce": 131676,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "50/60 Hz 电磁干扰 vs 机械振动：一秒看懂锯齿波浪",
   "rawText": "50/60 Hz 电磁干扰 vs 机械振动：一秒看懂锯齿波浪",
   "originalText": "50/60 Hz 电磁干扰 vs 机械振动：一秒看懂锯齿波浪",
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
   "seed": 139595,
   "version": 1,
   "versionNonce": 147514,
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
   "seed": 155433,
   "version": 1,
   "versionNonce": 163352,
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
   "seed": 171271,
   "version": 1,
   "versionNonce": 179190,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_3",
   "type": "ellipse",
   "x": 1016,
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
   "index": "a0006",
   "roundness": null,
   "seed": 187109,
   "version": 1,
   "versionNonce": 195028,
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
   "seed": 202947,
   "version": 1,
   "versionNonce": 210866,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "dot_5",
   "type": "ellipse",
   "x": 1059,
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
   "index": "a0008",
   "roundness": null,
   "seed": 218785,
   "version": 1,
   "versionNonce": 226704,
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
   "seed": 234623,
   "version": 1,
   "versionNonce": 242542,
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
   "seed": 250461,
   "version": 1,
   "versionNonce": 258380,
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
   "seed": 266299,
   "version": 1,
   "versionNonce": 274218,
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
   "seed": 282137,
   "version": 1,
   "versionNonce": 290056,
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
   "seed": 297975,
   "version": 1,
   "versionNonce": 305894,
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
   "width": 1026.9,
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
   "seed": 313813,
   "version": 1,
   "versionNonce": 321732,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "一句话：50 Hz 杂散磁场每 20 ms 左右推拉电子束一次，帧扫描时间翻倍、竖边锯齿数就严丝合缝翻倍；机械振动则无锁相规律。",
   "rawText": "一句话：50 Hz 杂散磁场每 20 ms 左右推拉电子束一次，帧扫描时间翻倍、竖边锯齿数就严丝合缝翻倍；机械振动则无锁相规律。",
   "originalText": "一句话：50 Hz 杂散磁场每 20 ms 左右推拉电子束一次，帧扫描时间翻倍、竖边锯齿数就严丝合缝翻倍；机械振动则无锁相规律。",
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
   "width": 588,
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
   "index": "a0015",
   "roundness": {
    "type": 3
   },
   "seed": 329651,
   "version": 1,
   "versionNonce": 337570,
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
   "seed": 345489,
   "version": 1,
   "versionNonce": 353408,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "l_bt",
   "type": "text",
   "x": 67.07,
   "y": 123,
   "width": 9.86,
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
   "seed": 361327,
   "version": 1,
   "versionNonce": 369246,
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
   "width": 417.69,
   "height": 24.38,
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
   "seed": 377165,
   "version": 1,
   "versionNonce": 385084,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "为什么竖边变锯齿，且帧时间翻倍、齿数翻倍？",
   "rawText": "为什么竖边变锯齿，且帧时间翻倍、齿数翻倍？",
   "originalText": "为什么竖边变锯齿，且帧时间翻倍、齿数翻倍？",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 19.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "l_s",
   "type": "text",
   "x": 96,
   "y": 150,
   "width": 359.32,
   "height": 16.25,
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
   "seed": 393003,
   "version": 1,
   "versionNonce": 400922,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "逐行向下慢推扫描 × 50 Hz（20 ms 周期）交变磁场横向推拉",
   "rawText": "逐行向下慢推扫描 × 50 Hz（20 ms 周期）交变磁场横向推拉",
   "originalText": "逐行向下慢推扫描 × 50 Hz（20 ms 周期）交变磁场横向推拉",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_20",
   "type": "rectangle",
   "x": 64,
   "y": 186,
   "width": 164,
   "height": 240,
   "angle": 0,
   "strokeColor": "#bbcac9",
   "backgroundColor": "#FAFCFD",
   "fillStyle": "solid",
   "strokeWidth": 1.2,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0020",
   "roundness": {
    "type": 3
   },
   "seed": 408841,
   "version": 1,
   "versionNonce": 416760,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "text_21",
   "type": "text",
   "x": 103.4,
   "y": 194,
   "width": 85.2,
   "height": 15.0,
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
   "index": "a0021",
   "roundness": null,
   "seed": 424679,
   "version": 1,
   "versionNonce": 432598,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "50 Hz 磁场摆动",
   "rawText": "50 Hz 磁场摆动",
   "originalText": "50 Hz 磁场摆动",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "text_22",
   "type": "text",
   "x": 103.54,
   "y": 212,
   "width": 84.92,
   "height": 13.75,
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
   "index": "a0022",
   "roundness": null,
   "seed": 440517,
   "version": 1,
   "versionNonce": 448436,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "每 20 ms 一周期",
   "rawText": "每 20 ms 一周期",
   "originalText": "每 20 ms 一周期",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "line_23",
   "type": "line",
   "x": 146.0,
   "y": 236.0,
   "width": 49.46,
   "height": 176.0,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.2,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0023",
   "roundness": {
    "type": 2
   },
   "seed": 456355,
   "version": 1,
   "versionNonce": 464274,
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
     15.28,
     4.4
    ],
    [
     24.73,
     8.8
    ],
    [
     24.73,
     13.2
    ],
    [
     15.28,
     17.6
    ],
    [
     0.0,
     22.0
    ],
    [
     -15.28,
     26.4
    ],
    [
     -24.73,
     30.8
    ],
    [
     -24.73,
     35.2
    ],
    [
     -15.28,
     39.6
    ],
    [
     0.0,
     44.0
    ],
    [
     15.28,
     48.4
    ],
    [
     24.73,
     52.8
    ],
    [
     24.73,
     57.2
    ],
    [
     15.28,
     61.6
    ],
    [
     0.0,
     66.0
    ],
    [
     -15.28,
     70.4
    ],
    [
     -24.73,
     74.8
    ],
    [
     -24.73,
     79.2
    ],
    [
     -15.28,
     83.6
    ],
    [
     0.0,
     88.0
    ],
    [
     15.28,
     92.4
    ],
    [
     24.73,
     96.8
    ],
    [
     24.73,
     101.2
    ],
    [
     15.28,
     105.6
    ],
    [
     0.0,
     110.0
    ],
    [
     -15.28,
     114.4
    ],
    [
     -24.73,
     118.8
    ],
    [
     -24.73,
     123.2
    ],
    [
     -15.28,
     127.6
    ],
    [
     -0.0,
     132.0
    ],
    [
     15.28,
     136.4
    ],
    [
     24.73,
     140.8
    ],
    [
     24.73,
     145.2
    ],
    [
     15.28,
     149.6
    ],
    [
     0.0,
     154.0
    ],
    [
     -15.28,
     158.4
    ],
    [
     -24.73,
     162.8
    ],
    [
     -24.73,
     167.2
    ],
    [
     -15.28,
     171.6
    ],
    [
     -0.0,
     176.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "arrow_24",
   "type": "arrow",
   "x": 90,
   "y": 238,
   "width": 0,
   "height": 170,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.0,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0024",
   "roundness": null,
   "seed": 472193,
   "version": 1,
   "versionNonce": 480112,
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
     170
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": "arrow",
   "lastCommittedPoint": null
  },
  {
   "id": "text_25",
   "type": "text",
   "x": 68.58,
   "y": 412,
   "width": 42.84,
   "height": 13.12,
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
   "index": "a0025",
   "roundness": null,
   "seed": 488031,
   "version": 1,
   "versionNonce": 495950,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "慢推向下",
   "rawText": "慢推向下",
   "originalText": "慢推向下",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 10.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_26",
   "type": "rectangle",
   "x": 246,
   "y": 186,
   "width": 174,
   "height": 240,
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
   "index": "a0026",
   "roundness": {
    "type": 3
   },
   "seed": 503869,
   "version": 1,
   "versionNonce": 511788,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "text_27",
   "type": "text",
   "x": 287.31,
   "y": 196,
   "width": 91.38,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0027",
   "roundness": null,
   "seed": 519707,
   "version": 1,
   "versionNonce": 527626,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "整帧扫描 = 1 秒",
   "rawText": "整帧扫描 = 1 秒",
   "originalText": "整帧扫描 = 1 秒",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "line_28",
   "type": "line",
   "x": 333.0,
   "y": 226.0,
   "width": 31.52,
   "height": 184.0,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 3.0,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0028",
   "roundness": {
    "type": 2
   },
   "seed": 535545,
   "version": 1,
   "versionNonce": 543464,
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
     10.28,
     5.11
    ],
    [
     15.76,
     10.22
    ],
    [
     13.86,
     15.33
    ],
    [
     5.47,
     20.44
    ],
    [
     -5.47,
     25.56
    ],
    [
     -13.86,
     30.67
    ],
    [
     -15.76,
     35.78
    ],
    [
     -10.28,
     40.89
    ],
    [
     0.0,
     46.0
    ],
    [
     10.28,
     51.11
    ],
    [
     15.76,
     56.22
    ],
    [
     13.86,
     61.33
    ],
    [
     5.47,
     66.44
    ],
    [
     -5.47,
     71.56
    ],
    [
     -13.86,
     76.67
    ],
    [
     -15.76,
     81.78
    ],
    [
     -10.28,
     86.89
    ],
    [
     0.0,
     92.0
    ],
    [
     10.28,
     97.11
    ],
    [
     15.76,
     102.22
    ],
    [
     13.86,
     107.33
    ],
    [
     5.47,
     112.44
    ],
    [
     -5.47,
     117.56
    ],
    [
     -13.86,
     122.67
    ],
    [
     -15.76,
     127.78
    ],
    [
     -10.28,
     132.89
    ],
    [
     0.0,
     138.0
    ],
    [
     10.28,
     143.11
    ],
    [
     15.76,
     148.22
    ],
    [
     13.86,
     153.33
    ],
    [
     5.47,
     158.44
    ],
    [
     -5.47,
     163.56
    ],
    [
     -13.86,
     168.67
    ],
    [
     -15.76,
     173.78
    ],
    [
     -10.28,
     178.89
    ],
    [
     0.0,
     184.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "text_29",
   "type": "text",
   "x": 285.12,
   "y": 434,
   "width": 95.76,
   "height": 30.0,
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
   "index": "a0029",
   "roundness": null,
   "seed": 551383,
   "version": 1,
   "versionNonce": 559302,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "1 秒经历 50 周期\n竖边数出 50 个齿",
   "rawText": "1 秒经历 50 周期\n竖边数出 50 个齿",
   "originalText": "1 秒经历 50 周期\n竖边数出 50 个齿",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_30",
   "type": "rectangle",
   "x": 436,
   "y": 186,
   "width": 174,
   "height": 240,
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
   "index": "a0030",
   "roundness": {
    "type": 3
   },
   "seed": 567221,
   "version": 1,
   "versionNonce": 575140,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "text_31",
   "type": "text",
   "x": 477.31,
   "y": 196,
   "width": 91.38,
   "height": 15.62,
   "angle": 0,
   "strokeColor": "#F5C553",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0031",
   "roundness": null,
   "seed": 583059,
   "version": 1,
   "versionNonce": 590978,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "整帧扫描 = 2 秒",
   "rawText": "整帧扫描 = 2 秒",
   "originalText": "整帧扫描 = 2 秒",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "line_32",
   "type": "line",
   "x": 523.0,
   "y": 226.0,
   "width": 31.52,
   "height": 184.0,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.6,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0032",
   "roundness": {
    "type": 2
   },
   "seed": 598897,
   "version": 1,
   "versionNonce": 606816,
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
     10.28,
     2.56
    ],
    [
     15.76,
     5.11
    ],
    [
     13.86,
     7.67
    ],
    [
     5.47,
     10.22
    ],
    [
     -5.47,
     12.78
    ],
    [
     -13.86,
     15.33
    ],
    [
     -15.76,
     17.89
    ],
    [
     -10.28,
     20.44
    ],
    [
     0.0,
     23.0
    ],
    [
     10.28,
     25.56
    ],
    [
     15.76,
     28.11
    ],
    [
     13.86,
     30.67
    ],
    [
     5.47,
     33.22
    ],
    [
     -5.47,
     35.78
    ],
    [
     -13.86,
     38.33
    ],
    [
     -15.76,
     40.89
    ],
    [
     -10.28,
     43.44
    ],
    [
     0.0,
     46.0
    ],
    [
     10.28,
     48.56
    ],
    [
     15.76,
     51.11
    ],
    [
     13.86,
     53.67
    ],
    [
     5.47,
     56.22
    ],
    [
     -5.47,
     58.78
    ],
    [
     -13.86,
     61.33
    ],
    [
     -15.76,
     63.89
    ],
    [
     -10.28,
     66.44
    ],
    [
     0.0,
     69.0
    ],
    [
     10.28,
     71.56
    ],
    [
     15.76,
     74.11
    ],
    [
     13.86,
     76.67
    ],
    [
     5.47,
     79.22
    ],
    [
     -5.47,
     81.78
    ],
    [
     -13.86,
     84.33
    ],
    [
     -15.76,
     86.89
    ],
    [
     -10.28,
     89.44
    ],
    [
     0.0,
     92.0
    ],
    [
     10.28,
     94.56
    ],
    [
     15.76,
     97.11
    ],
    [
     13.86,
     99.67
    ],
    [
     5.47,
     102.22
    ],
    [
     -5.47,
     104.78
    ],
    [
     -13.86,
     107.33
    ],
    [
     -15.76,
     109.89
    ],
    [
     -10.28,
     112.44
    ],
    [
     0.0,
     115.0
    ],
    [
     10.28,
     117.56
    ],
    [
     15.76,
     120.11
    ],
    [
     13.86,
     122.67
    ],
    [
     5.47,
     125.22
    ],
    [
     -5.47,
     127.78
    ],
    [
     -13.86,
     130.33
    ],
    [
     -15.76,
     132.89
    ],
    [
     -10.28,
     135.44
    ],
    [
     0.0,
     138.0
    ],
    [
     10.28,
     140.56
    ],
    [
     15.76,
     143.11
    ],
    [
     13.86,
     145.67
    ],
    [
     5.47,
     148.22
    ],
    [
     -5.47,
     150.78
    ],
    [
     -13.86,
     153.33
    ],
    [
     -15.76,
     155.89
    ],
    [
     -10.28,
     158.44
    ],
    [
     0.0,
     161.0
    ],
    [
     10.28,
     163.56
    ],
    [
     15.76,
     166.11
    ],
    [
     13.86,
     168.67
    ],
    [
     5.47,
     171.22
    ],
    [
     -5.47,
     173.78
    ],
    [
     -13.86,
     176.33
    ],
    [
     -15.76,
     178.89
    ],
    [
     -10.28,
     181.44
    ],
    [
     0.0,
     184.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "text_33",
   "type": "text",
   "x": 467.92,
   "y": 434,
   "width": 110.16,
   "height": 30.0,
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
   "index": "a0033",
   "roundness": null,
   "seed": 614735,
   "version": 1,
   "versionNonce": 622654,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "2 秒经历 100 周期\n齿数严丝合缝翻倍！",
   "rawText": "2 秒经历 100 周期\n齿数严丝合缝翻倍！",
   "originalText": "2 秒经历 100 周期\n齿数严丝合缝翻倍！",
   "textAlign": "center",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "hz_law_box",
   "type": "rectangle",
   "x": 64,
   "y": 488,
   "width": 546,
   "height": 78,
   "angle": 0,
   "strokeColor": "#1A6FA8",
   "backgroundColor": "#E4F2FB",
   "fillStyle": "solid",
   "strokeWidth": 1.4,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0034",
   "roundness": {
    "type": 3
   },
   "seed": 630573,
   "version": 1,
   "versionNonce": 638492,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "hz_law_t",
   "type": "text",
   "x": 78,
   "y": 504.5,
   "width": 481.2,
   "height": 45.0,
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
   "index": "a0035",
   "roundness": null,
   "seed": 646411,
   "version": 1,
   "versionNonce": 654330,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "实操秒级验证法：把扫描速度放慢 2 倍（单帧时间 ×2）\n• 齿数严格变 2 倍 → 100% 是 50/60 Hz 工频杂散磁场（查配电柜、变压器、接地环路）\n• 齿数不按比例变 → 多为机械振动或声波干扰（查气浮台、空调风、真空泵）",
   "rawText": "实操秒级验证法：把扫描速度放慢 2 倍（单帧时间 ×2）\n• 齿数严格变 2 倍 → 100% 是 50/60 Hz 工频杂散磁场（查配电柜、变压器、接地环路）\n• 齿数不按比例变 → 多为机械振动或声波干扰（查气浮台、空调风、真空泵）",
   "originalText": "实操秒级验证法：把扫描速度放慢 2 倍（单帧时间 ×2）\n• 齿数严格变 2 倍 → 100% 是 50/60 Hz 工频杂散磁场（查配电柜、变压器、接地环路）\n• 齿数不按比例变 → 多为机械振动或声波干扰（查气浮台、空调风、真空泵）",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 12,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_card",
   "type": "rectangle",
   "x": 650,
   "y": 104,
   "width": 428,
   "height": 480,
   "angle": 0,
   "strokeColor": "#D46A1A",
   "backgroundColor": "#FFFFFF",
   "fillStyle": "solid",
   "strokeWidth": 1.6,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0036",
   "roundness": {
    "type": 3
   },
   "seed": 662249,
   "version": 1,
   "versionNonce": 670168,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "r_b",
   "type": "ellipse",
   "x": 666,
   "y": 120,
   "width": 28,
   "height": 28,
   "angle": 0,
   "strokeColor": "#D46A1A",
   "backgroundColor": "#D46A1A",
   "fillStyle": "solid",
   "strokeWidth": 1,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0037",
   "roundness": null,
   "seed": 678087,
   "version": 1,
   "versionNonce": 686006,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "r_bt",
   "type": "text",
   "x": 675.07,
   "y": 123,
   "width": 9.86,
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
   "index": "a0038",
   "roundness": null,
   "seed": 693925,
   "version": 1,
   "versionNonce": 701844,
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
   "x": 704,
   "y": 121,
   "width": 294.84,
   "height": 24.38,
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
   "index": "a0039",
   "roundness": null,
   "seed": 709763,
   "version": 1,
   "versionNonce": 717682,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "一秒区分：电磁干扰 vs 机械振动",
   "rawText": "一秒区分：电磁干扰 vs 机械振动",
   "originalText": "一秒区分：电磁干扰 vs 机械振动",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 19.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "r_s",
   "type": "text",
   "x": 704,
   "y": 150,
   "width": 291.72,
   "height": 16.25,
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
   "index": "a0040",
   "roundness": null,
   "seed": 725601,
   "version": 1,
   "versionNonce": 733520,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "看波浪的「整齐程度」与「是否随市电周期锁相」",
   "rawText": "看波浪的「整齐程度」与「是否随市电周期锁相」",
   "originalText": "看波浪的「整齐程度」与「是否随市电周期锁相」",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 13,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_41",
   "type": "rectangle",
   "x": 672,
   "y": 186,
   "width": 384,
   "height": 176,
   "angle": 0,
   "strokeColor": "#C4452B",
   "backgroundColor": "#FCE6E0",
   "fillStyle": "solid",
   "strokeWidth": 1.4,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0041",
   "roundness": {
    "type": 3
   },
   "seed": 741439,
   "version": 1,
   "versionNonce": 749358,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "text_42",
   "type": "text",
   "x": 688,
   "y": 196,
   "width": 198.8,
   "height": 17.5,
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
   "index": "a0042",
   "roundness": null,
   "seed": 757277,
   "version": 1,
   "versionNonce": 765196,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "① 工频杂散磁场（50 / 60 Hz）",
   "rawText": "① 工频杂散磁场（50 / 60 Hz）",
   "originalText": "① 工频杂散磁场（50 / 60 Hz）",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 14,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_43",
   "type": "rectangle",
   "x": 688,
   "y": 226,
   "width": 98,
   "height": 120,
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
   "index": "a0043",
   "roundness": {
    "type": 3
   },
   "seed": 773115,
   "version": 1,
   "versionNonce": 781034,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "line_44",
   "type": "line",
   "x": 737.0,
   "y": 238.0,
   "width": 24.0,
   "height": 96.0,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.6,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0044",
   "roundness": {
    "type": 2
   },
   "seed": 788953,
   "version": 1,
   "versionNonce": 796872,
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
     9.19,
     2.67
    ],
    [
     11.82,
     5.33
    ],
    [
     6.0,
     8.0
    ],
    [
     -4.1,
     10.67
    ],
    [
     -11.28,
     13.33
    ],
    [
     -10.39,
     16.0
    ],
    [
     -2.08,
     18.67
    ],
    [
     7.71,
     21.33
    ],
    [
     12.0,
     24.0
    ],
    [
     7.71,
     26.67
    ],
    [
     -2.08,
     29.33
    ],
    [
     -10.39,
     32.0
    ],
    [
     -11.28,
     34.67
    ],
    [
     -4.1,
     37.33
    ],
    [
     6.0,
     40.0
    ],
    [
     11.82,
     42.67
    ],
    [
     9.19,
     45.33
    ],
    [
     0.0,
     48.0
    ],
    [
     -9.19,
     50.67
    ],
    [
     -11.82,
     53.33
    ],
    [
     -6.0,
     56.0
    ],
    [
     4.1,
     58.67
    ],
    [
     11.28,
     61.33
    ],
    [
     10.39,
     64.0
    ],
    [
     2.08,
     66.67
    ],
    [
     -7.71,
     69.33
    ],
    [
     -12.0,
     72.0
    ],
    [
     -7.71,
     74.67
    ],
    [
     2.08,
     77.33
    ],
    [
     10.39,
     80.0
    ],
    [
     11.28,
     82.67
    ],
    [
     4.1,
     85.33
    ],
    [
     -6.0,
     88.0
    ],
    [
     -11.82,
     90.67
    ],
    [
     -9.19,
     93.33
    ],
    [
     0.0,
     96.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "text_45",
   "type": "text",
   "x": 800,
   "y": 228,
   "width": 128.0,
   "height": 86.25,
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
   "index": "a0045",
   "roundness": null,
   "seed": 804791,
   "version": 1,
   "versionNonce": 812710,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "• 锯齿极其整齐等距\n• 频率死锁 50/60 Hz\n• 来源：配电箱、电梯、\n  大电流电缆\n• 对策：主动消磁器、\n  远离强电、改快扫平均",
   "rawText": "• 锯齿极其整齐等距\n• 频率死锁 50/60 Hz\n• 来源：配电箱、电梯、\n  大电流电缆\n• 对策：主动消磁器、\n  远离强电、改快扫平均",
   "originalText": "• 锯齿极其整齐等距\n• 频率死锁 50/60 Hz\n• 来源：配电箱、电梯、\n  大电流电缆\n• 对策：主动消磁器、\n  远离强电、改快扫平均",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_46",
   "type": "rectangle",
   "x": 672,
   "y": 380,
   "width": 384,
   "height": 184,
   "angle": 0,
   "strokeColor": "#0B786F",
   "backgroundColor": "#E8F5F1",
   "fillStyle": "solid",
   "strokeWidth": 1.4,
   "strokeStyle": "solid",
   "roughness": 0.25,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0046",
   "roundness": {
    "type": 3
   },
   "seed": 820629,
   "version": 1,
   "versionNonce": 828548,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "text_47",
   "type": "text",
   "x": 688,
   "y": 390,
   "width": 145.18,
   "height": 17.5,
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
   "index": "a0047",
   "roundness": null,
   "seed": 836467,
   "version": 1,
   "versionNonce": 844386,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "② 机械振动 / 声波干扰",
   "rawText": "② 机械振动 / 声波干扰",
   "originalText": "② 机械振动 / 声波干扰",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 14,
   "lineHeight": 1.25,
   "autoResize": true,
   "containerId": null
  },
  {
   "id": "rectangle_48",
   "type": "rectangle",
   "x": 688,
   "y": 420,
   "width": 98,
   "height": 126,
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
   "index": "a0048",
   "roundness": {
    "type": 3
   },
   "seed": 852305,
   "version": 1,
   "versionNonce": 860224,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false
  },
  {
   "id": "line_49",
   "type": "line",
   "x": 737,
   "y": 432.0,
   "width": 26,
   "height": 104.0,
   "angle": 0,
   "strokeColor": "#FFFFFF",
   "backgroundColor": "transparent",
   "fillStyle": "solid",
   "strokeWidth": 2.6,
   "strokeStyle": "solid",
   "roughness": 0.2,
   "opacity": 100,
   "groupIds": [],
   "frameId": null,
   "index": "a0049",
   "roundness": null,
   "seed": 868143,
   "version": 1,
   "versionNonce": 876062,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "points": [
    [
     0,
     0.0
    ],
    [
     8,
     6.5
    ],
    [
     -4,
     13.0
    ],
    [
     14,
     19.5
    ],
    [
     2,
     26.0
    ],
    [
     -11,
     32.5
    ],
    [
     5,
     39.0
    ],
    [
     1,
     45.5
    ],
    [
     -6,
     52.0
    ],
    [
     13,
     58.5
    ],
    [
     -9,
     65.0
    ],
    [
     3,
     71.5
    ],
    [
     -2,
     78.0
    ],
    [
     7,
     84.5
    ],
    [
     -12,
     91.0
    ],
    [
     4,
     97.5
    ],
    [
     0,
     104.0
    ]
   ],
   "startBinding": null,
   "endBinding": null,
   "startArrowhead": null,
   "endArrowhead": null,
   "lastCommittedPoint": null
  },
  {
   "id": "text_50",
   "type": "text",
   "x": 800,
   "y": 422,
   "width": 128.0,
   "height": 86.25,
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
   "index": "a0050",
   "roundness": null,
   "seed": 883981,
   "version": 1,
   "versionNonce": 891900,
   "isDeleted": false,
   "boundElements": null,
   "updated": 1798120000000,
   "link": null,
   "locked": false,
   "text": "• 波纹粗细疏密杂乱\n• 偶发剧烈晃动，不锁相\n• 来源：脚步、地铁、\n  空调轰鸣、机械泵\n• 对策：查气浮防震台、\n  关强风空调、加防声罩",
   "rawText": "• 波纹粗细疏密杂乱\n• 偶发剧烈晃动，不锁相\n• 来源：脚步、地铁、\n  空调轰鸣、机械泵\n• 对策：查气浮防震台、\n  关强风空调、加防声罩",
   "originalText": "• 波纹粗细疏密杂乱\n• 偶发剧烈晃动，不锁相\n• 来源：脚步、地铁、\n  空调轰鸣、机械泵\n• 对策：查气浮防震台、\n  关强风空调、加防声罩",
   "textAlign": "left",
   "verticalAlign": "top",
   "fontFamily": 2,
   "fontSize": 11.5,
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
