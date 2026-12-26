var e=`{
  "version": 15,
  "robots": [
    {
      "id": "rp1",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 25,
      "row": 6,
      "rot": 0,
      "tool": {
        "kind": "paintgun",
        "do": 0
      },
      "program": {
        "name": "paint-left.js",
        "source": "// 도장 데모 왼쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-1, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00040), DO1 = DONE (PLC 입력 P00001)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 왼쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 오른쪽 스크립트는 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = -1;                         // 차가 있는 쪽 (왼쪽 로봇 = y −)\\nvar XS = [-150, -90, -30, 30, 90, 150];  // 호를 긋는 앞뒤 자리 (차체 501mm, 분무 폭이 나머지를 덮는다)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                  // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    },
    {
      "id": "rp2",
      "name": "ROBOT-2",
      "model": "HCR-3A",
      "col": 25,
      "row": 14,
      "rot": 0,
      "tool": {
        "kind": "paintgun",
        "do": 0
      },
      "program": {
        "name": "paint-right.js",
        "source": "// 도장 데모 오른쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-2, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00004)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 오른쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 왼쪽 스크립트와 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = 1;                          // 차가 있는 쪽 (오른쪽 로봇 = y +)\\nvar XS = [-150, -90, -30, 30, 90, 150];  // 호를 긋는 앞뒤 자리 (차체 501mm, 분무 폭이 나머지를 덮는다)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                  // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    }
  ],
  "boards": [],
  "items": [
    {
      "id": "j1",
      "name": "JIG-1",
      "kind": "jig",
      "x": -10,
      "z": -2.25,
      "body": "white"
    }
  ],
  "plcs": [
    {
      "id": "plc1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 4,
      "row": 3,
      "program": {
        "name": "paint.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP0000F\\n3\\t\\tAND\\tP0000E\\n4\\t\\tSET\\tM00001\\n5\\t\\tLOAD NOT\\tP0000F\\n6\\t\\tRST\\tM00001\\n7\\t\\tLOAD\\tM00000\\n8\\t\\tAND\\tP0000F\\n9\\t\\tAND NOT\\tM00001\\n10\\t\\tOUT\\tP00047\\n11\\t\\tLOAD\\tP00001\\n12\\t\\tSET\\tM00003\\n13\\t\\tLOAD\\tP00004\\n14\\t\\tSET\\tM00004\\n15\\t\\tLOAD\\tM00003\\n16\\t\\tAND\\tM00004\\n17\\t\\tSET\\tM00002\\n18\\t\\tLOAD\\tM00002\\n19\\t\\tRST\\tM00003\\n20\\t\\tRST\\tM00004\\n21\\t\\tLOAD NOT\\tP0000D\\n22\\t\\tRST\\tM00002\\n23\\t\\tLOAD\\tM00000\\n24\\t\\tAND\\tP0000D\\n25\\t\\tAND NOT\\tM00002\\n26\\t\\tAND NOT\\tM00003\\n27\\t\\tOUT\\tP00040\\n28\\t\\tLOAD\\tM00000\\n29\\t\\tAND\\tP0000D\\n30\\t\\tAND NOT\\tM00002\\n31\\t\\tAND NOT\\tM00004\\n32\\t\\tOUT\\tP00041\\n33\\t\\tLOAD\\tP0000F\\n34\\t\\tAND NOT\\tM00001\\n35\\t\\tOUT\\tM00005\\n36\\t\\tLOAD\\tP0000D\\n37\\t\\tAND NOT\\tM00002\\n38\\t\\tOUT\\tM00006\\n39\\t\\tLOAD\\tM00000\\n40\\t\\tAND NOT\\tM00005\\n41\\t\\tAND NOT\\tM00006\\n42\\t\\tOUT\\tP00046\\n43\\t\\tLOAD\\tP00007\\n44\\t\\tRST\\tM00000\\n45\\t\\tEND\\n"
      }
    }
  ],
  "links": [
    {
      "id": "a1",
      "robotId": "rp1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00040"
    },
    {
      "id": "a3",
      "robotId": "rp1",
      "signal": "DONE",
      "index": 1,
      "address": "P00001"
    },
    {
      "id": "a4",
      "robotId": "rp1",
      "signal": "FAULT",
      "index": 2,
      "address": "P00002"
    },
    {
      "id": "b1",
      "robotId": "rp2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00041"
    },
    {
      "id": "b3",
      "robotId": "rp2",
      "signal": "DONE",
      "index": 1,
      "address": "P00004"
    },
    {
      "id": "b4",
      "robotId": "rp2",
      "signal": "FAULT",
      "index": 2,
      "address": "P00005"
    },
    {
      "id": "cv1-run",
      "robotId": "cv1",
      "signal": "RUN",
      "index": 0,
      "address": "P00046"
    },
    {
      "id": "cv1-end",
      "robotId": "cv1",
      "signal": "END",
      "index": 0,
      "address": "P00010"
    },
    {
      "id": "e1-dip",
      "robotId": "e1",
      "signal": "DIP",
      "index": 0,
      "address": "P00047"
    },
    {
      "id": "e1-inpos",
      "robotId": "e1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000F"
    },
    {
      "id": "e1-dipped",
      "robotId": "e1",
      "signal": "DIPPED",
      "index": 0,
      "address": "P0000E"
    },
    {
      "id": "p1-inpos",
      "robotId": "p1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "o1-dry",
      "robotId": "o1",
      "signal": "DRY",
      "index": 0,
      "address": "P0000C"
    }
  ],
  "conveyors": [
    {
      "id": "cv1",
      "name": "CONV-1",
      "col": 1,
      "row": 10,
      "dir": 0,
      "length": 40,
      "width": 3,
      "speed": 100
    }
  ],
  "blankers": [],
  "presses": [],
  "stations": [
    {
      "id": "e1",
      "name": "ED-1",
      "kind": "dip",
      "col": 15,
      "row": 11,
      "dir": 0
    },
    {
      "id": "p1",
      "name": "BOOTH-1",
      "kind": "booth",
      "color": "white",
      "col": 26,
      "row": 11,
      "dir": 0
    },
    {
      "id": "o1",
      "name": "OVEN-1",
      "kind": "oven",
      "col": 34,
      "row": 11,
      "dir": 0
    }
  ]
}
`;export{e as default};