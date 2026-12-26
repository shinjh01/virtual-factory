var e=`{
  "version": 15,
  "robots": [
    {
      "id": "ra",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 13,
      "row": 3,
      "rot": 2,
      "tool": {
        "kind": "suction",
        "do": 0
      },
      "program": {
        "name": "blanker-robot.js",
        "source": "// 블랭킹 라인 데모 로봇 스크립트 (11-5, PLC 연동용)\\n// 신호(6단계 기본 매핑): DI0 = START_REQ (PLC 출력 P00040), DO0 = BUSY, DO1 = DONE, DO2 = FAULT (PLC 입력 P00000~P00002)\\n// 배치: 블랭킹 라인 BLANK-L1 (col 0, row 3, +x 방향 10칸) 바로 뒤에 로봇 (col 10, row 3, 180° 회전 = 쌓기 테이블 쪽을 봄), 끝단 = 흡착기(DO0).\\n// 옆 컨베이어 CONV-1 (col 10, row 6, +x 방향)은 PLC가 돌린다 (다음 공정 = 12단계 프레스 쪽으로).\\n// 블랭크 = 480 × 340 × 4mm (2026-11-27 키움: 폭 = 컨베이어 3칸). 놓는 자리 = 밴드 시작 쪽 가운데 줄.\\n// 받침대 더미가 가득 차면(FULL) PLC가 START_REQ를 켠다 → 맨 위 블랭크를 흡착해 컨베이어 시작 쪽에 내려놓는다.\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 블랭크 윗면.\\n\\nvar speed = 150;\\nvar accel = 300;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;        // 테이블·쌓기 테이블·밴드 윗면 (베이스보다 1.8mm 아래)\\nvar BLANK_T = 4;           // 블랭크 두께\\nvar STACK = 5;             // 블랭킹 라인 쌓기 개수 (가득 찼을 때 맨 위 = 5장째). 선택 카드에서 쌓기 개수를 바꾸면 이 값도 같이 바꿀 것\\n\\nvar PICK = { x: 448, y: 0, z: TABLE_Z + BLANK_T * STACK, rx: -180, ry: 0, rz: 0 };\\nvar PLACE = { x: -76.2, y: 384, z: TABLE_Z + BLANK_T + 0.5, rx: -180, ry: 0, rz: 0 };\\n\\nvar CARRY = 220;           // 들고 옮기는 높이 (mm, 놓을 자리 위)\\n\\nfunction above(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: p.rx, ry: p.ry, rz: p.rz }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nfunction pickPlace(place)\\n{\\n    moveL(above(PICK, 80));\\n    moveL(PICK);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(PICK, CARRY));              // 블랭크가 길어(480mm) 로봇 몸통 위로 높이 들고 옮긴다\\n    moveL(above(place, CARRY));\\n    moveL(above(place, 80));\\n    moveL(place);\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveL(above(place, 80));\\n}\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(0, 0);\\nsetGeneralDigitalOutput(1, 0);\\nsetGeneralDigitalOutput(2, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기 (더미가 가득 차면 PLC가 켬)\\n\\n    setGeneralDigitalOutput(0, 1);                   // BUSY\\n    pickPlace(PLACE);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(0, 0);\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    },
    {
      "id": "rb",
      "name": "ROBOT-2",
      "model": "HCR-3A",
      "col": 27,
      "row": 10,
      "rot": 0,
      "tool": {
        "kind": "suction",
        "do": 0
      },
      "program": {
        "name": "hangon-loader.js",
        "source": "// 행온 데모 부품 싣기 로봇 스크립트 (EV9 다듬기, PLC 연동용) — ROBOT-2, 끝단 = 흡착기(툴 DO0)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00004)\\n// 프레스(금형 = 행온 순서)가 후드 → 테일게이트 순서로 (2026-11-28: 문은 조립에서) 찍어 CONV-1 끝에 보낸다.\\n// PLC가 START_REQ를 켜면(부품이 CONV-1 끝에 있고 용접 차체를 실은 대차가 HANG-1에 있을 때) 그 부품을 집어 차체 위에 내려놓는다.\\n// 지그가 제자리에 걸므로 모두 같은 자리(차체 지붕 위)에 내려놓으면 된다. 2장이 다 걸리면 PLC가 CLAMP → 체결(MOUNTED).\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 부품 윗면.\\n\\nvar speed = 200;\\nvar accel = 400;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;                // 밴드 윗면\\nvar HEIGHTS = [8, 6];              // 후드 · 테일게이트 두께 (도착 순서)\\nvar PICK_XY = { x: 174.1, y: 512 }; // CONV-1 끝 멈춤판 (x) · 부품 가운데 줄 (y)\\nvar LENS = [150, 108]; // 부품 길이 (흐름 방향) — 앞끝이 멈춤판에 닿으니 가운데 = 멈춤판 − 길이/2\\nvar JIG_TOP = { x: 256, y: -384, z: 22.2 };  // HANG-1 에 선 대차 윗면 가운데 (용접 데모 STN-1 자리)\\nvar CARRY_Z = 225;                 // 들고 옮기는 높이 (베이스 기준 mm) — 차체 지붕(대차 위 176mm)을 넘고, 멀리 뻗은 채 너무 높으면 특이점\\nvar DROP_GAP = 196;                 // 차체(높이 176mm) 지붕 위 20mm 에서 놓는다\\nvar VIA = { x: 380, y: 0 };         // 끝 → 대차로 갈 때 들르는 곳 (베이스 옆을 직선으로 지나면 특이점)\\n\\nvar n = 0;                          // 지금까지 실은 부품 수\\n\\nfunction pose(x, y, z, rz) { return { x: x, y: y, z: z, rx: -180, ry: 0, rz: rz || 0 }; }\\nvar GRABS = [80, 80]; // 판 가운데에서 로봇 쪽으로 이만큼 옮겨 잡는다 (후드·테일게이트 폭 190mm)\\n// 들고 도는 동안 손목을 돌려 판이 늘 바깥쪽을 향하게: 집을 때 0°, 앞(VIA)에서 −90°, 대차 위에서 −180°\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var h = HEIGHTS[n % 2];\\n    var GRAB = GRABS[n % 2];\\n    var pick = pose(PICK_XY.x - LENS[n % 2] / 2, PICK_XY.y - GRAB, TABLE_Z + h);\\n    var drop = pose(JIG_TOP.x, JIG_TOP.y + GRAB, JIG_TOP.z + DROP_GAP + h, -180);\\n    moveL(pose(pick.x, pick.y, pick.z + 80));\\n    moveL(pick);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(pose(pick.x, pick.y, CARRY_Z));          // 차체 위로 넘어가게 높이 들고 옮긴다\\n    moveL(pose(VIA.x, VIA.y, CARRY_Z, -90));\\n    moveL(pose(drop.x, drop.y, CARRY_Z, -180));\\n    moveL(drop);\\n    setToolDigitalOutput(SUCTION_DO, 0);           // 놓으면 지그가 제자리에 건다 (후드·테일게이트)\\n    moveL(pose(drop.x, drop.y, CARRY_Z, -180));\\n    moveL(pose(VIA.x, VIA.y, CARRY_Z, -90));\\n    n = n + 1;\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    }
  ],
  "boards": [
    {
      "id": "bstack1",
      "name": "BOARD-1",
      "col": 10,
      "row": 3
    }
  ],
  "items": [
    {
      "id": "j1",
      "name": "JIG-1",
      "kind": "jig",
      "x": -0.75,
      "z": -0.75,
      "body": "welded"
    }
  ],
  "plcs": [
    {
      "id": "p1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 16,
      "row": 4,
      "program": {
        "name": "hangon.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP00007\\n3\\t\\tRST\\tM00000\\n4\\t\\tLOAD\\tP00007\\n5\\t\\tRST\\tC0001\\n6\\t\\tLOAD\\tM00000\\n7\\t\\tAND\\tP00011\\n8\\t\\tAND NOT\\tP00010\\n9\\t\\tAND NOT\\tM00010\\n10\\t\\tAND NOT\\tM00001\\n11\\t\\tSET\\tM00001\\n12\\t\\tLOAD\\tM00001\\n13\\t\\tAND NOT\\tP00001\\n14\\t\\tOUT\\tP00040\\n15\\t\\tLOAD\\tM00001\\n16\\t\\tAND\\tP00001\\n17\\t\\tRST\\tM00001\\n18\\t\\tSET\\tM00010\\n19\\t\\tLOAD\\tM00000\\n20\\t\\tOUT\\tP00046\\n21\\t\\tOUT\\tP00048\\n22\\t\\tLOAD\\tM00000\\n23\\t\\tAND NOT\\tP0000F\\n24\\t\\tOUT\\tP00047\\n25\\t\\tLOAD\\tM00000\\n26\\t\\tAND\\tP00010\\n27\\t\\tAND\\tP0000D\\n28\\t\\tAND NOT\\tC0001\\n29\\t\\tAND NOT\\tM00002\\n30\\t\\tSET\\tM00002\\n31\\t\\tLOAD\\tM00002\\n32\\t\\tAND NOT\\tP00004\\n33\\t\\tOUT\\tP00041\\n34\\t\\tLOAD\\tM00002\\n35\\t\\tAND\\tP00004\\n36\\t\\tRST\\tM00002\\n37\\t\\tLOAD\\tP00004\\n38\\t\\tCTU\\tC0001\\t2\\n39\\t\\tLOAD\\tP0000D\\n40\\t\\tAND\\tC0001\\n41\\t\\tOUT\\tP0004A\\n42\\t\\tLOAD\\tP0000D\\n43\\t\\tAND NOT\\tC0001\\n44\\t\\tOUT\\tM00003\\n45\\t\\tLOAD\\tP0000D\\n46\\t\\tAND\\tC0001\\n47\\t\\tAND NOT\\tP0000C\\n48\\t\\tOUT\\tM00004\\n49\\t\\tLOAD\\tM00000\\n50\\t\\tAND NOT\\tM00003\\n51\\t\\tAND NOT\\tM00004\\n52\\t\\tOUT\\tP00049\\n53\\t\\tLOAD\\tP00002\\n54\\t\\tRST\\tM00000\\n55\\t\\tLOAD\\tP00002\\n56\\t\\tRST\\tM00001\\n57\\t\\tLOAD\\tP00004\\n58\\t\\tRST\\tM00010\\n59\\t\\tEND\\n"
      }
    }
  ],
  "links": [
    {
      "id": "a1",
      "robotId": "ra",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00040"
    },
    {
      "id": "a2",
      "robotId": "ra",
      "signal": "BUSY",
      "index": 0,
      "address": "P00000"
    },
    {
      "id": "a3",
      "robotId": "ra",
      "signal": "DONE",
      "index": 1,
      "address": "P00001"
    },
    {
      "id": "a4",
      "robotId": "ra",
      "signal": "FAULT",
      "index": 2,
      "address": "P00002"
    },
    {
      "id": "k1-run",
      "robotId": "k1",
      "signal": "RUN",
      "index": 0,
      "address": "P00046"
    },
    {
      "id": "k1-full",
      "robotId": "k1",
      "signal": "FULL",
      "index": 0,
      "address": "P00011"
    },
    {
      "id": "cv1-run",
      "robotId": "cv1",
      "signal": "RUN",
      "index": 0,
      "address": "P00047"
    },
    {
      "id": "cv1-end",
      "robotId": "cv1",
      "signal": "END",
      "index": 0,
      "address": "P00010"
    },
    {
      "id": "s1-run",
      "robotId": "s1",
      "signal": "RUN",
      "index": 0,
      "address": "P00048"
    },
    {
      "id": "s1-inpos",
      "robotId": "s1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000F"
    },
    {
      "id": "s1-formed",
      "robotId": "s1",
      "signal": "FORMED",
      "index": 0,
      "address": "P0000E"
    },
    {
      "id": "b1",
      "robotId": "rb",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00041"
    },
    {
      "id": "b3",
      "robotId": "rb",
      "signal": "DONE",
      "index": 1,
      "address": "P00004"
    },
    {
      "id": "cv2-run",
      "robotId": "cv2",
      "signal": "RUN",
      "index": 0,
      "address": "P00049"
    },
    {
      "id": "h1-clamp",
      "robotId": "h1",
      "signal": "CLAMP",
      "index": 0,
      "address": "P0004A"
    },
    {
      "id": "h1-inpos",
      "robotId": "h1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "h1-mounted",
      "robotId": "h1",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P0000C"
    }
  ],
  "conveyors": [
    {
      "id": "cv1",
      "name": "CONV-1",
      "col": 13,
      "row": 6,
      "dir": 0,
      "length": 17,
      "width": 3,
      "speed": 100
    },
    {
      "id": "cv2",
      "name": "CONV-2",
      "col": 19,
      "row": 13,
      "dir": 0,
      "length": 29,
      "width": 3,
      "speed": 100
    }
  ],
  "blankers": [
    {
      "id": "k1",
      "name": "BLANK-L1",
      "col": 0,
      "row": 2,
      "dir": 0,
      "stack": 5
    }
  ],
  "presses": [
    {
      "id": "s1",
      "name": "PRESS-1",
      "col": 18,
      "row": 5,
      "dir": 0,
      "die": "hang"
    }
  ],
  "stations": [
    {
      "id": "h1",
      "name": "HANG-1",
      "kind": "hang",
      "col": 30,
      "row": 14,
      "dir": 0
    }
  ]
}
`;export{e as default};