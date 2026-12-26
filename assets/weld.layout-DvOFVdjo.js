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
        "name": "weld-loader.js",
        "source": "// 용접 데모 부품 싣기 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-2, 끝단 = 흡착기(툴 DO0)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00004)\\n// 프레스(금형 = 순서)가 바닥 → 측면 → 측면 → 지붕 순서로 찍어 CONV-1 끝에 보낸다.\\n// PLC가 START_REQ를 켜면(부품이 CONV-1 끝에 있고 지그 대차가 STN-1에 있을 때) 그 부품을 집어 대차 위에 내려놓는다.\\n// 지그가 제자리·자세로 맞추므로 측면 두 장도 같은 자리(대차 가운데)에 내려놓으면 된다 (왼쪽 → 오른쪽 순서로 붙음).\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 부품 윗면.\\n\\nvar speed = 200;\\nvar accel = 400;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;                // 밴드 윗면\\nvar HEIGHTS = [24, 6, 6, 8];       // 바닥 · 측면 · 측면 · 지붕 높이 (도착 순서) (EV9 패널)\\nvar PICK_XY = { x: -75.9, y: 512 }; // CONV-1 끝 멈춤판 앞 부품 가운데 (EV9: 블랭크 500mm)\\nvar JIG_TOP = { x: 256, y: -384, z: 22.2 };  // STN-1 에 선 대차 윗면 가운데\\nvar CARRY_Z = 260;                 // 들고 옮기는 높이 (베이스 기준 mm)\\nvar DROP_GAP = 20;                  // 대차 위 이만큼 띄워 놓는다\\nvar VIA = { x: 380, y: 0 };         // 끝 → 대차로 갈 때 들르는 곳 (베이스 옆을 직선으로 지나면 특이점)\\n\\nvar n = 0;                          // 지금까지 실은 부품 수\\n\\nfunction pose(x, y, z, rz) { return { x: x, y: y, z: z, rx: -180, ry: 0, rz: rz || 0 }; }\\nvar GRABS = [85, 80, 80, 85];       // 판 가운데에서 로봇 쪽으로 이만큼 옮겨 잡는다 (EV9: 폭 172~198mm — 가장자리 쪽을 잡아야 높이 들 때 팔이 닿는다)\\n// 들고 도는 동안 손목을 돌려 판이 늘 바깥쪽을 향하게: 집을 때 0°, 앞(VIA)에서 −90°, 대차 위에서 −180°\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var h = HEIGHTS[n % 4];\\n    var GRAB = GRABS[n % 4];\\n    var pick = pose(PICK_XY.x, PICK_XY.y - GRAB, TABLE_Z + h);\\n    var drop = pose(JIG_TOP.x, JIG_TOP.y + GRAB, JIG_TOP.z + DROP_GAP + h, -180);\\n    moveL(pose(pick.x, pick.y, pick.z + 80));\\n    moveL(pick);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(pose(pick.x, pick.y, CARRY_Z));          // 부품이 커서(480mm) 어깨 위로 높이 들고 옮긴다\\n    moveL(pose(VIA.x, VIA.y, CARRY_Z, -90));\\n    moveL(pose(drop.x, drop.y, CARRY_Z, -180));\\n    moveL(drop);\\n    setToolDigitalOutput(SUCTION_DO, 0);           // 놓으면 지그가 제자리·방향에 맞춘다\\n    moveL(pose(drop.x, drop.y, CARRY_Z, -180));\\n    moveL(pose(VIA.x, VIA.y, CARRY_Z, -90));\\n    n = n + 1;\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    },
    {
      "id": "rc",
      "name": "ROBOT-3",
      "model": "HCR-3A",
      "col": 36,
      "row": 9,
      "rot": 0,
      "tool": {
        "kind": "spotgun",
        "do": 0
      },
      "program": {
        "name": "weld-left.js",
        "source": "// 용접 데모 왼쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-3, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00042), DO1 = DONE (PLC 입력 P00003)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 왼쪽 용접점 4개(SILL_L · ROOF_L)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: -338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SPOTS = [\\n    { x: 90, y: -415, z: 68.2 },\\n    { x: -90, y: -415, z: 68.2 },\\n    { x: -180, y: -442, z: 187.2 },\\n    { x: 20, y: -442, z: 190.2 }\\n];\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    },
    {
      "id": "rd",
      "name": "ROBOT-4",
      "model": "HCR-3A",
      "col": 36,
      "row": 17,
      "rot": 0,
      "tool": {
        "kind": "spotgun",
        "do": 0
      },
      "program": {
        "name": "weld-right.js",
        "source": "// 용접 데모 오른쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-4, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00043), DO1 = DONE (PLC 입력 P00005)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 오른쪽 용접점 4개(SILL_R · ROOF_R)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: 338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SPOTS = [\\n    { x: 90, y: 415, z: 68.2 },\\n    { x: -90, y: 415, z: 68.2 },\\n    { x: -180, y: 442, z: 187.2 },\\n    { x: 20, y: 442, z: 190.2 }\\n];\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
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
      "z": -0.75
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
        "name": "weld.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP00007\\n3\\t\\tRST\\tM00000\\n4\\t\\tLOAD\\tP00007\\n5\\t\\tRST\\tC0001\\n6\\t\\tLOAD\\tM00000\\n7\\t\\tAND\\tP00011\\n8\\t\\tAND NOT\\tP00010\\n9\\t\\tAND NOT\\tM00010\\n10\\t\\tAND NOT\\tM00001\\n11\\t\\tSET\\tM00001\\n12\\t\\tLOAD\\tM00001\\n13\\t\\tAND NOT\\tP00001\\n14\\t\\tOUT\\tP00040\\n15\\t\\tLOAD\\tM00001\\n16\\t\\tAND\\tP00001\\n17\\t\\tRST\\tM00001\\n18\\t\\tSET\\tM00010\\n19\\t\\tLOAD\\tM00000\\n20\\t\\tOUT\\tP00046\\n21\\t\\tOUT\\tP00048\\n22\\t\\tLOAD\\tM00000\\n23\\t\\tAND NOT\\tP0000F\\n24\\t\\tOUT\\tP00047\\n25\\t\\tLOAD\\tM00000\\n26\\t\\tAND\\tP00010\\n27\\t\\tAND\\tP0000D\\n28\\t\\tAND NOT\\tC0001\\n29\\t\\tAND NOT\\tM00002\\n30\\t\\tSET\\tM00002\\n31\\t\\tLOAD\\tM00002\\n32\\t\\tAND NOT\\tP00004\\n33\\t\\tOUT\\tP00041\\n34\\t\\tLOAD\\tM00002\\n35\\t\\tAND\\tP00004\\n36\\t\\tRST\\tM00002\\n37\\t\\tLOAD\\tP00004\\n38\\t\\tCTU\\tC0001\\t4\\n39\\t\\tLOAD\\tP0000D\\n40\\t\\tAND\\tC0001\\n41\\t\\tOUT\\tP0004A\\n42\\t\\tLOAD\\tP0000D\\n43\\t\\tAND NOT\\tC0001\\n44\\t\\tOUT\\tM00003\\n45\\t\\tLOAD\\tP0000C\\n46\\t\\tAND NOT\\tP0000B\\n47\\t\\tOUT\\tM00004\\n48\\t\\tLOAD\\tM00000\\n49\\t\\tAND NOT\\tM00003\\n50\\t\\tAND NOT\\tM00004\\n51\\t\\tAND NOT\\tP00009\\n52\\t\\tOUT\\tP00049\\n53\\t\\tLOAD\\tP0000C\\n54\\t\\tOUT\\tP00044\\n55\\t\\tLOAD\\tM00000\\n56\\t\\tAND\\tP0000C\\n57\\t\\tAND NOT\\tM00008\\n58\\t\\tAND NOT\\tM00006\\n59\\t\\tSET\\tM00006\\n60\\t\\tLOAD\\tM00006\\n61\\t\\tAND NOT\\tP00003\\n62\\t\\tOUT\\tP00042\\n63\\t\\tLOAD\\tM00006\\n64\\t\\tAND\\tP00003\\n65\\t\\tSET\\tM00008\\n66\\t\\tRST\\tM00006\\n67\\t\\tLOAD\\tM00000\\n68\\t\\tAND\\tP0000C\\n69\\t\\tAND NOT\\tM00009\\n70\\t\\tAND NOT\\tM00007\\n71\\t\\tSET\\tM00007\\n72\\t\\tLOAD\\tM00007\\n73\\t\\tAND NOT\\tP00005\\n74\\t\\tOUT\\tP00043\\n75\\t\\tLOAD\\tM00007\\n76\\t\\tAND\\tP00005\\n77\\t\\tSET\\tM00009\\n78\\t\\tRST\\tM00007\\n79\\t\\tLOAD NOT\\tP0000C\\n80\\t\\tRST\\tM00008\\n81\\t\\tRST\\tM00009\\n82\\t\\tLOAD\\tP00009\\n83\\t\\tTON\\tT0001\\t10\\n84\\t\\tLOAD\\tP00009\\n85\\t\\tAND NOT\\tT0001\\n86\\t\\tOUT\\tP00045\\n87\\t\\tLOAD\\tP00002\\n88\\t\\tRST\\tM00000\\n89\\t\\tLOAD\\tP00002\\n90\\t\\tRST\\tM00001\\n91\\t\\tLOAD\\tP00004\\n92\\t\\tRST\\tM00010\\n93\\t\\tEND\\n"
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
      "id": "c1",
      "robotId": "rc",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00042"
    },
    {
      "id": "c3",
      "robotId": "rc",
      "signal": "DONE",
      "index": 1,
      "address": "P00003"
    },
    {
      "id": "d1",
      "robotId": "rd",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00043"
    },
    {
      "id": "d3",
      "robotId": "rd",
      "signal": "DONE",
      "index": 1,
      "address": "P00005"
    },
    {
      "id": "cv2-run",
      "robotId": "cv2",
      "signal": "RUN",
      "index": 0,
      "address": "P00049"
    },
    {
      "id": "w1-clamp",
      "robotId": "w1",
      "signal": "CLAMP",
      "index": 0,
      "address": "P0004A"
    },
    {
      "id": "w1-inpos",
      "robotId": "w1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "w2-clamp",
      "robotId": "w2",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00044"
    },
    {
      "id": "w2-inpos",
      "robotId": "w2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000C"
    },
    {
      "id": "w2-welded",
      "robotId": "w2",
      "signal": "WELDED",
      "index": 0,
      "address": "P0000B"
    },
    {
      "id": "w3-clamp",
      "robotId": "w3",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00045"
    },
    {
      "id": "w3-inpos",
      "robotId": "w3",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00009"
    },
    {
      "id": "w3-welded",
      "robotId": "w3",
      "signal": "WELDED",
      "index": 0,
      "address": "P00008"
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
      "die": "cycle"
    }
  ],
  "stations": [
    {
      "id": "w1",
      "name": "STN-1",
      "col": 30,
      "row": 14,
      "dir": 0
    },
    {
      "id": "w2",
      "name": "STN-2",
      "col": 37,
      "row": 14,
      "dir": 0
    },
    {
      "id": "w3",
      "name": "STN-3",
      "col": 44,
      "row": 14,
      "dir": 0
    }
  ]
}
`;export{e as default};