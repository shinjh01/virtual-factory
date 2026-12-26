var e=`{
  "version": 22,
  "robots": [
    {
      "id": "a1",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 4,
      "row": 26,
      "rot": 1,
      "program": {
        "name": "blank-loader.js",
        "source": "// make-factory-demo.mjs 가 blanker-robot.js 에서 만든 파일 (끝(DONE)을 PLC 가 읽을 때까지 켜 둠) — 고치려면 blanker-robot.js 나 생성 스크립트를 고칠 것\\n// 블랭킹 라인 데모 로봇 스크립트 (11-5, PLC 연동용)\\n// 신호(6단계 기본 매핑): DI0 = START_REQ (PLC 출력 P00040), DO0 = BUSY, DO1 = DONE, DO2 = FAULT (PLC 입력 P00000~P00002)\\n// 배치: 블랭킹 라인 BLANK-L1 (col 0, row 3, +x 방향 10칸) 바로 뒤에 로봇 (col 10, row 3, 180° 회전 = 쌓기 테이블 쪽을 봄), 끝단 = 흡착기(DO0).\\n// 옆 컨베이어 CONV-1 (col 10, row 6, +x 방향)은 PLC가 돌린다 (다음 공정 = 12단계 프레스 쪽으로).\\n// 블랭크 = 480 × 340 × 4mm (2026-11-27 키움: 폭 = 컨베이어 3칸). 놓는 자리 = 밴드 시작 쪽 가운데 줄.\\n// 받침대 더미가 가득 차면(FULL) PLC가 START_REQ를 켠다 → 맨 위 블랭크를 흡착해 컨베이어 시작 쪽에 내려놓는다.\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 블랭크 윗면.\\n\\nvar speed = 150;\\nvar accel = 300;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;        // 테이블·쌓기 테이블·밴드 윗면 (베이스보다 1.8mm 아래)\\nvar BLANK_T = 4;           // 블랭크 두께\\nvar STACK = 5;             // 블랭킹 라인 쌓기 개수 (가득 찼을 때 맨 위 = 5장째). 선택 카드에서 쌓기 개수를 바꾸면 이 값도 같이 바꿀 것\\n\\nvar PICK = { x: 448, y: 0, z: TABLE_Z + BLANK_T * STACK, rx: -180, ry: 0, rz: 0 };\\nvar PLACE = { x: -76.2, y: 384, z: TABLE_Z + BLANK_T + 0.5, rx: -180, ry: 0, rz: 0 };\\n\\nvar CARRY = 220;           // 들고 옮기는 높이 (mm, 놓을 자리 위)\\n\\nfunction above(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: p.rx, ry: p.ry, rz: p.rz }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nfunction pickPlace(place)\\n{\\n    moveL(above(PICK, 80));\\n    moveL(PICK);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(PICK, CARRY));              // 블랭크가 길어(480mm) 로봇 몸통 위로 높이 들고 옮긴다\\n    moveL(above(place, CARRY));\\n    moveL(above(place, 80));\\n    moveL(place);\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveL(above(place, 80));\\n}\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(0, 0);\\nsetGeneralDigitalOutput(1, 0);\\nsetGeneralDigitalOutput(2, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기 (더미가 가득 차면 PLC가 켬)\\n\\n    setGeneralDigitalOutput(0, 1);                   // BUSY\\n    pickPlace(PLACE);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(0, 0);\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "a2",
      "name": "ROBOT-2",
      "model": "HCR-3A",
      "col": 11,
      "row": 6,
      "rot": 3,
      "program": {
        "name": "press-stacker.js",
        "source": "// 데모 레이아웃 라인 A 쌓기 로봇 (D-4, PLC 연동용) — ROBOT-2, 끝단 = 흡착기(툴 DO0)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00003)\\n// 프레스(금형 = 쌓는 순서)가 지붕 → 옆판 → 옆판 → 바닥 순서로 찍어 컨베이어 끝에 보낸다 — 더미는 위에서부터 집으니 먼저 쓸 바닥이 맨 위로 가게.\\n// PLC가 START_REQ를 켜면(부품이 끝 멈춤판에 있을 때) 그 부품을 집어 로봇 상류 쪽 받침대(BOARD-2) 위에 차례로 쌓는다.\\n// 4장(차 한 대분)이 쌓이면 AGV-4 가 받침대 밑으로 들어가 더미째 라인 B 부품 선반(RACK-1)으로 옮기고, 빈 받침대에 지붕부터 다시 쌓는다. 로봇과 컨베이어 끝의 자리는 용접 데모 싣기 로봇과 같다.\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 부품 윗면.\\n\\nvar speed = 200;\\nvar accel = 400;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;                // 밴드·받침대 윗면\\nvar HEIGHTS = [8, 6, 6, 24];       // 지붕 · 옆판 · 옆판 · 바닥 높이 (도착 순서)\\nvar GRABS = [85, 80, 80, 85];      // 판 가운데에서 로봇 쪽으로 이만큼 옮겨 잡는다 (높이 들 때 팔이 닿게)\\nvar LENGTHS = [260, 494, 494, 490]; // 흐름 방향 길이 — 앞 끝이 멈춤판에 닿아 서니 짧은 지붕은 가운데가 더 앞에 있다\\nvar STOP = { x: 174.1, y: 512 };   // 컨베이어 끝 멈춤판 (부품 앞 끝이 서는 곳)\\nvar STAND = { x: -384, y: 0 };      // 받침대 가운데 (로봇 상류 쪽 3칸)\\nvar CARRY_Z = 260;                 // 들고 옮기는 높이\\nvar DROP_GAP = 10;                 // 더미 위 이만큼 띄워 놓는다\\n\\nvar n = 0;                          // 지금까지 쌓은 부품 수\\nvar stack = 0;                      // 더미 높이 (mm)\\n\\nfunction pose(x, y, z, rz) { return { x: x, y: y, z: z, rx: -180, ry: 0, rz: rz || 0 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    if (n % 4 == 0) { stack = 0; }                 // 한 대분을 실어 낸 빈 받침대부터\\n    var h = HEIGHTS[n % 4];\\n    var g = GRABS[n % 4];\\n    var pick = pose(STOP.x - LENGTHS[n % 4] / 2, STOP.y - g, TABLE_Z + h);\\n    // 받침대 쪽(−X)을 보면서도 판이 팔과 직각이 되게 손목을 +90° 돌린다 (판이 팔 방향이면 위팔에 닿음) → 판은 라인을 가로질러 쌓인다.\\n    // 잡은 자리가 판 가운데에서 g 만큼 떨어져 있어 돌리면 TCP 는 받침대 가운데에서 로봇 쪽으로 g\\n    var drop = pose(STAND.x + g, STAND.y, TABLE_Z + stack + h + DROP_GAP, 90);\\n    moveL(pose(pick.x, pick.y, pick.z + 80));\\n    moveL(pick);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(pose(pick.x, pick.y, CARRY_Z));\\n    moveL(pose(drop.x, drop.y, CARRY_Z, 90));\\n    moveL(drop);\\n    setToolDigitalOutput(SUCTION_DO, 0);           // 놓으면 더미 위로 떨어진다\\n    moveL(pose(drop.x, drop.y, CARRY_Z, 90));\\n    stack = stack + h;\\n    n = n + 1;\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "b1",
      "name": "ROBOT-3",
      "model": "HCR-3A",
      "col": 27,
      "row": 11,
      "rot": 1,
      "program": {
        "name": "mixed-b1.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 B 부품 싣기 로봇 ROBOT-3, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00120), DO1 = DONE (PLC 입력 P00080), DI1 = JOB (PLC 출력 P00042): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"바닥\\", up: [110, -54.8, -102.1, -113.1, 90, -70], pick: [40, 324, 42.2, 180, 0, 90], lift: 110,\\n      via: [87, -36, -86, -128, 82, -61], ready: [-34, -71.4, -97.3, -101.3, 90, -34],\\n      place: [215.1, -324, 63.3, 180, 0, -90], first: [], out: [] },\\n    { name: \\"오른쪽 옆판 (먼 쪽)\\", up: [130.3, -57.7, -99.2, -113.2, 90, -139.7], pick: [-80, 324, 18.2, 180, 0, 180], lift: 140,\\n      via: [], ready: [127.6, -51.4, 48.1, 22, 126.1, 11.3],\\n      place: [336.8, -481.9, 70.7, 105, 0, 0], first: [], out: [] },\\n    { name: \\"왼쪽 옆판\\", up: [130.3, -57, -100.9, -112.1, 90, -139.7], pick: [-80, 324, 12.2, 180, 0, 180], lift: 140,\\n      via: [48, -62, -101, -128, 23, -52], ready: [26.2, -74.5, -112.4, -141.9, 29.9, -27.7],\\n      place: [336.8, -287.9, 70.7, 105, 0, 0], first: [], out: [] },\\n    { name: \\"지붕\\", up: [117.3, -61.3, -85.9, -122.7, 90, -62.7], pick: [0, 324, 6.2, 180, 0, 90], lift: 200,\\n      via: [], ready: [-36.7, -85.8, -52.4, -131.8, 90, -36.7],\\n      place: [186.2, -324, 205.6, 180, 0, -90], first: [], out: [] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"바닥\\", up: [110, -54.8, -102.1, -113.1, 90, -70], pick: [40, 324, 42.2, 180, 0, 90], lift: 110,\\n      via: [87, -36, -86, -128, 82, -61], ready: [-34, -71.4, -97.3, -101.3, 90, -34],\\n      place: [215.1, -324, 63.3, 180, 0, -90], first: [], out: [] },\\n    { name: \\"오른쪽 옆판 (먼 쪽)\\", up: [130.3, -57.7, -99.2, -113.2, 90, -139.7], pick: [-80, 324, 18.2, 180, 0, 180], lift: 140,\\n      via: [], ready: [127.3, -51.4, 48.5, 21.6, 125.8, 11.2],\\n      place: [336, -483.8, 68.6, 105, 0, 0], first: [], out: [] },\\n    { name: \\"왼쪽 옆판\\", up: [130.3, -57, -100.9, -112.1, 90, -139.7], pick: [-80, 324, 12.2, 180, 0, 180], lift: 140,\\n      via: [60, -60, -104, -144, 44, -62], ready: [25.9, -74.2, -113.1, -141.2, 29.7, -28],\\n      place: [336, -289.8, 68.6, 105, 0, 0], first: [], out: [] },\\n    { name: \\"지붕\\", up: [117.3, -61.3, -85.9, -122.7, 90, -62.7], pick: [0, 324, 6.2, 180, 0, 90], lift: 200,\\n      via: [], ready: [-37.5, -87.4, -48, -134.6, 90, -37.5],\\n      place: [178, -324, 216.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "b2",
      "name": "ROBOT-4",
      "model": "HCR-3A",
      "col": 28,
      "row": 21,
      "rot": 1,
      "program": {
        "name": "weld-sill-left.js",
        "source": "// make-factory-demo.mjs 가 weld-left.js 에서 만든 파일 (용접점만 문턱 2점 (SILL_L)) — 고치려면 weld-left.js 나 생성 스크립트를 고칠 것\\n// 용접 데모 왼쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-3, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00042), DO1 = DONE (PLC 입력 P00003)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 왼쪽 용접점 4개(SILL_L · ROOF_L)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: -338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SPOTS = [\\n    { x: 90, y: -415, z: 68.2 },\\n    { x: -90, y: -415, z: 68.2 }\\n];\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "spotgun",
        "do": 0
      }
    },
    {
      "id": "b3",
      "name": "ROBOT-5",
      "model": "HCR-3A",
      "col": 20,
      "row": 21,
      "rot": 1,
      "program": {
        "name": "weld-sill-right.js",
        "source": "// make-factory-demo.mjs 가 weld-right.js 에서 만든 파일 (용접점만 문턱 2점 (SILL_R)) — 고치려면 weld-right.js 나 생성 스크립트를 고칠 것\\n// 용접 데모 오른쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-4, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00043), DO1 = DONE (PLC 입력 P00005)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 오른쪽 용접점 4개(SILL_R · ROOF_R)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: 338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SPOTS = [\\n    { x: 90, y: 415, z: 68.2 },\\n    { x: -90, y: 415, z: 68.2 }\\n];\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "spotgun",
        "do": 0
      }
    },
    {
      "id": "b4",
      "name": "ROBOT-6",
      "model": "HCR-3A",
      "col": 28,
      "row": 28,
      "rot": 1,
      "program": {
        "name": "mixed-b4.js",
        "source": "// make-example-demos.mjs 가 weld-roof-left.js 에서 만든 스크립트 — JOB(DI1, PLC 출력 P00043)이 켜져 있으면 PBV 지붕 점을 찍는다\\n// make-factory-demo.mjs 가 weld-left.js 에서 만든 파일 (용접점만 지붕 2점 (ROOF_L, 문턱 점 위는 지나가기만)) — 고치려면 weld-left.js 나 생성 스크립트를 고칠 것\\n// 용접 데모 왼쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-3, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00042), DO1 = DONE (PLC 입력 P00003)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 왼쪽 용접점 4개(SILL_L · ROOF_L)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: -338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SUV = [\\n    { x: 90, y: -415, z: 68.2 },\\n    { x: -90, y: -415, z: 68.2 },\\n    { x: -180, y: -442, z: 187.2 },\\n    { x: 20, y: -442, z: 190.2 }\\n];\\nvar PBV = [\\n    { x: 90, y: -415, z: 68.2 },\\n    { x: -90, y: -415, z: 68.2 },\\n    { x: -100, y: -442, z: 207.2 },\\n    { x: 40, y: -442, z: 207.2 }\\n];\\nvar SPOTS = SUV;\\nvar FIRST = 2;                      // 이 번호부터 찍는다 (0·1 = 문턱 점은 STN-2 로봇이 찍음 — 위를 지나가기만)\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n    if (getGeneralDigitalInput(1) == 1) { SPOTS = PBV; LIFT = 22; } else { SPOTS = SUV; LIFT = 30; }   // PBV 지붕은 높아서 30 을 들면 팔이 다 펴진다\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        if (i < FIRST) continue;                    // 문턱 점은 지나가기만\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "spotgun",
        "do": 0
      }
    },
    {
      "id": "b5",
      "name": "ROBOT-7",
      "model": "HCR-3A",
      "col": 20,
      "row": 28,
      "rot": 1,
      "program": {
        "name": "mixed-b5.js",
        "source": "// make-example-demos.mjs 가 weld-roof-right.js 에서 만든 스크립트 — JOB(DI1, PLC 출력 P00044)이 켜져 있으면 PBV 지붕 점을 찍는다\\n// make-factory-demo.mjs 가 weld-right.js 에서 만든 파일 (용접점만 지붕 2점 (ROOF_R, 문턱 점 위는 지나가기만)) — 고치려면 weld-right.js 나 생성 스크립트를 고칠 것\\n// 용접 데모 오른쪽 용접 로봇 스크립트 (13-6, PLC 연동용) — ROBOT-4, 끝단 = 용접건(툴 DO0: 켜는 순간 한 번 찍기)\\n// 신호: DI0 = START_REQ (PLC 출력 P00043), DO1 = DONE (PLC 입력 P00005)\\n// 지그 대차가 STN-2 에 멈추면 PLC가 START_REQ를 켠다 → 오른쪽 용접점 4개(SILL_R · ROOF_R)를 위에서 내려와 하나씩 찍는다.\\n// 반대쪽 로봇과 동시에 일한다. 좌표 = 대차를 클릭하면 나오는 '용접점' 카드 값 (STN-2 가운데 기준, 베이스 기준 mm).\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar LIFT = 30;                     // EV9: 차체가 좁아 점이 로봇에서 멀다 — 조금만 들어 올린다 (팔이 다 펴지면 특이점)\\nvar ENTRY = {x: 150, y: 338, z: 146}; // 처음 들어가는 자리 (집에서 바로 용접점 쪽으로 직선이면 특이점)\\nvar SAFE = 120;                     // 처음·마지막엔 높이 올라가서 (스테이션 기둥 위로) 오간다\\n\\n// 문턱 2점 → 지붕 2점 (EV9: 앞 → 뒤 문턱, 뒤 → 앞 지붕 — 반대 순서면 팔이 다 펴져 특이점)\\nvar SUV = [\\n    { x: 90, y: 415, z: 68.2 },\\n    { x: -90, y: 415, z: 68.2 },\\n    { x: -180, y: 442, z: 187.2 },\\n    { x: 20, y: 442, z: 190.2 }\\n];\\nvar PBV = [\\n    { x: 90, y: 415, z: 68.2 },\\n    { x: -90, y: 415, z: 68.2 },\\n    { x: -100, y: 442, z: 207.2 },\\n    { x: 40, y: 442, z: 207.2 }\\n];\\nvar SPOTS = SUV;\\nvar FIRST = 2;                      // 이 번호부터 찍는다 (0·1 = 문턱 점은 STN-2 로봇이 찍음 — 위를 지나가기만)\\n\\nfunction pose(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: -180, ry: 0, rz: -90 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n    if (getGeneralDigitalInput(1) == 1) { SPOTS = PBV; LIFT = 22; } else { SPOTS = SUV; LIFT = 30; }   // PBV 지붕은 높아서 30 을 들면 팔이 다 펴진다\\n\\n    moveL(pose(ENTRY, 0));\\n    moveL(pose(SPOTS[0], SAFE));\\n    for (var i = 0; i < SPOTS.length; i++)\\n    {\\n        moveL(pose(SPOTS[i], LIFT));\\n        if (i < FIRST) continue;                    // 문턱 점은 지나가기만\\n        moveL(pose(SPOTS[i], 0));\\n        setToolDigitalOutput(GUN_DO, 1);            // 찍기 (번쩍)\\n        moveL(pose(SPOTS[i], LIFT));                 // 올라가는 동안 전극을 연다\\n        setToolDigitalOutput(GUN_DO, 0);\\n    }\\n    moveL(pose(ENTRY, 0));                           // 들어온 자리로 빠진다 (위로 곧게 올리면 팔이 다 펴져 특이점)\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "spotgun",
        "do": 0
      }
    },
    {
      "id": "b6",
      "name": "ROBOT-8",
      "model": "HCR-3A",
      "col": 27,
      "row": 33,
      "rot": 1,
      "program": {
        "name": "mixed-b6.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 B 행온 로봇 ROBOT-8, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00125), DO1 = DONE (PLC 입력 P00085), DI1 = JOB (PLC 출력 P00045): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"후드\\", up: [111.7, -95.8, -61.6, -112.7, 90, 111.7], pick: [-20, 452, 6.2, 180, 0, -90], lift: 180,\\n      via: [], ready: [-19.2, -115.8, -32.2, -122, 90, -19.2],\\n      place: [410.8, -316, 167.6, 180, 0, -90], first: [], out: [] },\\n    { name: \\"테일게이트\\", up: [108.2, -75.5, -81.1, -113.4, 90, 18.2], pick: [30, 384, 4.2, 180, 0, 0], lift: 180,\\n      via: [], ready: [38.5, -52.1, 10.3, 1, -58.9, 114],\\n      place: [21.6, -384, 191.5, 180, -56, 0], first: [], out: [] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"후드\\", up: [112.3, -99.8, -57.1, -113.1, 90, 112.3], pick: [-30, 464, 6.2, 180, 0, -90], lift: 180,\\n      via: [], ready: [-19.1, -125.1, -22.4, -122.5, 90, -19.1],\\n      place: [416.4, -304, 153.3, 180, 0, -90], first: [], out: [] },\\n    { name: \\"테일게이트\\", up: [106.4, -87.1, -70.8, -112.1, 90, 16.4], pick: [30, 424, 4.2, 180, 0, 0], lift: 180,\\n      via: [], ready: [30.3, -46.5, 33.3, 7.1, -59.9, 93],\\n      place: [16.2, -344, 174.1, 180, -84.8, 0], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "c1",
      "name": "ROBOT-9",
      "model": "HCR-3A",
      "col": 37,
      "row": 21,
      "rot": 1,
      "program": {
        "name": "paint-rear-left.js",
        "source": "// make-factory-demo.mjs 가 paint-right.js 에서 만든 파일 (차 뒤 절반, 로봇이 부스 가운데에서 뒤로 2칸·180° 돌려 세움) — 고치려면 생성 스크립트를 고칠 것\\n// 도장 데모 오른쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-2, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00004)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 오른쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 왼쪽 스크립트와 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = 1;                          // 차가 있는 쪽 (오른쪽 로봇 = y +)\\nvar XS = [-31, -91, -151];  // 호를 긋는 앞뒤 자리 = 차 기준 -225 · -165 · -105mm (부스 가운데에서 2칸 떨어진 로봇)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(0, ENTRY, speed);                     // 집 자세에서 곧장 가면 베이스 축 근처(특이점)를 지나서 옆으로 먼저\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveL(0, ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "paintgun",
        "do": 0
      }
    },
    {
      "id": "c2",
      "name": "ROBOT-10",
      "model": "HCR-3A",
      "col": 37,
      "row": 17,
      "rot": 3,
      "program": {
        "name": "paint-front-left.js",
        "source": "// make-factory-demo.mjs 가 paint-left.js 에서 만든 파일 (차 앞 절반, 로봇이 부스 가운데에서 앞으로 2칸) — 고치려면 생성 스크립트를 고칠 것\\n// 도장 데모 왼쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-1, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00040), DO1 = DONE (PLC 입력 P00001)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 왼쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 오른쪽 스크립트는 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = -1;                         // 차가 있는 쪽 (왼쪽 로봇 = y −)\\nvar XS = [-151, -91, -31];  // 호를 긋는 앞뒤 자리 = 차 기준 105 · 165 · 225mm (부스 가운데에서 2칸 떨어진 로봇)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(0, ENTRY, speed);                     // 집 자세에서 곧장 가면 베이스 축 근처(특이점)를 지나서 옆으로 먼저\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveL(0, ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "paintgun",
        "do": 0
      }
    },
    {
      "id": "c3",
      "name": "ROBOT-11",
      "model": "HCR-3A",
      "col": 45,
      "row": 21,
      "rot": 1,
      "program": {
        "name": "paint-rear-right.js",
        "source": "// make-factory-demo.mjs 가 paint-left.js 에서 만든 파일 (차 뒤 절반, 로봇이 부스 가운데에서 뒤로 2칸·180° 돌려 세움) — 고치려면 생성 스크립트를 고칠 것\\n// 도장 데모 왼쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-1, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00040), DO1 = DONE (PLC 입력 P00001)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 왼쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 오른쪽 스크립트는 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = -1;                         // 차가 있는 쪽 (왼쪽 로봇 = y −)\\nvar XS = [-31, -91, -151];  // 호를 긋는 앞뒤 자리 = 차 기준 -225 · -165 · -105mm (부스 가운데에서 2칸 떨어진 로봇)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(0, ENTRY, speed);                     // 집 자세에서 곧장 가면 베이스 축 근처(특이점)를 지나서 옆으로 먼저\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveL(0, ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "paintgun",
        "do": 0
      }
    },
    {
      "id": "c4",
      "name": "ROBOT-12",
      "model": "HCR-3A",
      "col": 45,
      "row": 17,
      "rot": 3,
      "program": {
        "name": "paint-front-right.js",
        "source": "// make-factory-demo.mjs 가 paint-right.js 에서 만든 파일 (차 앞 절반, 로봇이 부스 가운데에서 앞으로 2칸) — 고치려면 생성 스크립트를 고칠 것\\n// 도장 데모 오른쪽 도색 로봇 스크립트 (13-11, PLC 연동용) — ROBOT-2, 끝단 = 도색 건(툴 DO0: 켜진 동안 분무)\\n// 신호: DI0 = START_REQ (PLC 출력 P00041), DO1 = DONE (PLC 입력 P00004)\\n// 대차가 BOOTH-1 가운데에 멈추면 PLC가 START_REQ를 켠다 → 차체 오른쪽 반을 지그재그로 칠한다:\\n// 차 단면을 따라 볼록한 호(옆면 아래 → 어깨 → 지붕 가운데)로 위아래 왕복하며 앞(x −)에서 뒤(x +)로 한 칸씩 옮긴다.\\n// 건은 늘 표면 쪽으로 기울인다 (옆면 25° → 지붕 0°, 호를 따라 서서히). 분무는 처음부터 끝까지 켠 채.\\n// 노즐이 표면에서 200mm 안이면 분무 원(반지름 100mm) 안의 칸이 부스 색으로 칠해진다. 반대쪽 로봇과 동시에 일한다.\\n// 좌표 = BOOTH-1 가운데 기준 (베이스 기준 mm). 왼쪽 스크립트와 y 와 ry 부호만 반대.\\n\\nvar speed = 250;\\nvar accel = 500;\\nvar paintSpeed = 180;               // 뿌리는 동안\\nvar GUN_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar S = 1;                          // 차가 있는 쪽 (오른쪽 로봇 = y +)\\nvar XS = [-151, -91, -31];  // 호를 긋는 앞뒤 자리 = 차 기준 105 · 165 · 225mm (부스 가운데에서 2칸 떨어진 로봇)\\n\\nvar ENTRY = { y: 338, z: 146 };     // 처음 들어가는 자리 (용접 데모와 같은 자세)\\nvar LOW = { y: 349, z: 40, tilt: 25 };    // 옆면 아래 바깥 60mm, 건을 차 쪽으로 25° (더 기울이면 관절 한계)\\nvar MID = { y: 360, z: 170 };            // 어깨 (경유점: 호가 바깥으로 볼록)\\nvar TOP = { y: 409, z: 238, tilt: 0 };   // 지붕 가장자리 위 40mm (더 안쪽·높이는 특이점), 분무 원이 가운데까지 덮는다\\n\\nfunction pose(x, p) { return { x: x, y: S * p.y, z: p.z, rx: -180, ry: S * (p.tilt || 0), rz: -90 }; }\\nfunction moveL(x, p, v) { moveLinear(\\"tcp\\", pose(x, p), v, accel, OPT, function() {}); }\\nfunction arc(x, via, to) { moveArc(\\"tcp\\", pose(x, via), pose(x, to), paintSpeed, accel, OPT, function() {}); }\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GUN_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    moveL(0, ENTRY, speed);                     // 집 자세에서 곧장 가면 베이스 축 근처(특이점)를 지나서 옆으로 먼저\\n    moveL(XS[0], ENTRY, speed);\\n    moveL(XS[0], LOW, speed);\\n    setToolDigitalOutput(GUN_DO, 1);                // 분무 시작\\n    for (var i = 0; i < XS.length; i++) {\\n        if (i % 2 == 0) {\\n            arc(XS[i], MID, TOP);                   // 옆면 아래 → 어깨 → 지붕\\n            if (i + 1 < XS.length) moveL(XS[i + 1], TOP, paintSpeed);\\n        } else {\\n            arc(XS[i], MID, LOW);                   // 지붕 → 어깨 → 옆면 아래\\n            if (i + 1 < XS.length) moveL(XS[i + 1], LOW, paintSpeed);\\n        }\\n    }\\n    setToolDigitalOutput(GUN_DO, 0);\\n\\n    moveL(XS[XS.length - 1], ENTRY, speed);\\n    moveL(0, ENTRY, speed);\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "paintgun",
        "do": 0
      }
    },
    {
      "id": "d1",
      "name": "ROBOT-13",
      "model": "HCR-3A",
      "col": 62,
      "row": 15,
      "rot": 1,
      "program": {
        "name": "mixed-d1.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 D 조립 로봇 (앞유리 → 헤드램프) ROBOT-13, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00130), DO1 = DONE (PLC 입력 P00096), DI1 = JOB (PLC 출력 P00049): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"앞유리\\", up: [26.5, -95.5, -46.4, -128.1, 90, 26.5], pick: [414, 40, 61.2, 180, 0, -90], lift: 190,\\n      via: [], ready: [-65.5, -102.1, -38.6, -129.4, 90, -65.5],\\n      place: [33.9, -472, 202.8, 180, 0, -90], first: [], out: [] },\\n    { name: \\"헤드램프\\", up: [32.1, -75.3, -79, -115.7, 90, 32.1], pick: [375.6, 60, 44.2, 180, 0, -90], lift: 150,\\n      via: [], ready: [-42.8, -115.5, -48.6, -105.9, 90, -42.8],\\n      place: [209.6, -452, 136, 180, 0, -90], first: [], out: [] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"앞유리\\", up: [26.5, -95.5, -46.4, -128.1, 90, 26.5], pick: [414, 40, 61.2, 180, 0, -90], lift: 190,\\n      via: [], ready: [-64.2, -106.4, -29.9, -133.6, 90, -64.2],\\n      place: [44, -472, 214.7, 180, 0, -90], first: [], out: [] },\\n    { name: \\"헤드램프\\", up: [32.1, -75.3, -79, -115.7, 90, 32.1], pick: [375.6, 60, 44.2, 180, 0, -90], lift: 150,\\n      via: [], ready: [-42.3, -116, -49.4, -104.6, 90, -42.3],\\n      place: [215.6, -452, 129.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "d2",
      "name": "ROBOT-14",
      "model": "HCR-3A",
      "col": 54,
      "row": 15,
      "rot": 3,
      "program": {
        "name": "mixed-d2.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 D 조립 로봇 (뒤 유리 → 리어램프) ROBOT-14, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00131), DO1 = DONE (PLC 입력 P00097), DI1 = JOB (PLC 출력 P0004A): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"뒤 유리\\", up: [28.2, -91.8, -60.7, -117.4, 90, 28.2], pick: [426, 60, 38.2, 180, 0, -90], lift: 170,\\n      via: [], ready: [-40.8, -108.9, -38.8, -122.3, 90, -40.8],\\n      place: [244.1, -452, 191.6, 180, 0, -90], first: [], out: [] },\\n    { name: \\"리어램프\\", up: [31.7, -84.8, -58.5, -126.8, 90, 31.7], pick: [379.9, 60, 106.2, 180, 0, -90], lift: 140,\\n      via: [], ready: [-42, -127.4, -21.4, -121.1, 90, -42],\\n      place: [220.3, -452, 182.7, 180, 0, -90], first: [], out: [] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"뒤 유리\\", up: [28.2, -91.8, -60.7, -117.4, 90, 28.2], pick: [426, 60, 38.2, 180, 0, -90], lift: 170,\\n      via: [], ready: [-40.1, -120.7, -18.5, -130.8, 90, -40.1],\\n      place: [244, -452, 184.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"리어램프\\", up: [31.7, -84.8, -58.5, -126.8, 90, 31.7], pick: [379.9, 60, 106.2, 180, 0, -90], lift: 140,\\n      via: [], ready: [-41.4, -138.1, -2.6, -129.3, 90, -41.4],\\n      place: [227.9, -452, 190.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "d3",
      "name": "ROBOT-15",
      "model": "HCR-3A",
      "col": 63,
      "row": 29,
      "rot": 1,
      "program": {
        "name": "mixed-d3.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 D 조립 로봇 (왼쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-15, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00132), DO1 = DONE (PLC 입력 P00098), DI1 = JOB (PLC 출력 P0004B): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"왼쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-93, -43, -124, -157, 214, 92], ready: [-90.1, -79.3, -127.6, -153, 269.9, 90],\\n      place: [-148.9, -535.5, 62, 90, -90, 0], first: [], out: [-49, -42, -100, -104, 147, 51] },\\n    { name: \\"왼쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-19, -82.8, -124.6, -152.6, -19, 90],\\n      place: [164.2, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 앞문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-31.4, -59.4, -134.4, -166.1, -31.4, 90],\\n      place: [68.7, -537.9, 97.7, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 뒷문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-32, -8, -115, -97, 20, 41], ready: [-70.8, -61.7, -133.1, -165.2, -70.8, 90],\\n      place: [-82.2, -537.9, 97, 90, -90, 0], first: [], out: [-79, -56, -131, -135, -37, 59] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"왼쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-93, -43, -124, -157, 214, 92], ready: [-90.1, -79.3, -127.6, -153, 269.9, 90],\\n      place: [-148.9, -535.5, 62, 90, -90, 0], first: [], out: [-49, -42, -100, -104, 147, 51] },\\n    { name: \\"왼쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-19, -82.8, -124.6, -152.6, -19, 90],\\n      place: [164.2, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 앞문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-30.2, -60.8, -133.9, -165.3, -30.2, 90],\\n      place: [76, -538, 96.2, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 뒷문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-66, -61, -95, -157, -21, 92], ready: [-67.4, -60, -134.4, -165.6, -67.4, 90],\\n      place: [-71, -538, 96.2, 90, -90, 0], first: [], out: [-79, -44, -132, -141, -46, 80] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "d4",
      "name": "ROBOT-16",
      "model": "HCR-3A",
      "col": 53,
      "row": 29,
      "rot": 3,
      "program": {
        "name": "mixed-d4.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — 혼류생산 데모 라인 D 조립 로봇 (오른쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-16, 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00133), DO1 = DONE (PLC 입력 P00099), DI1 = JOB (PLC 출력 P0013E): 꺼짐 = SUV, 켜짐 = PBV 프로그램\\n// 차종이 섞여 온다: PLC가 스테이션의 차종 센서(MODEL)를 보고 JOB 으로 알려 준다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"오른쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-102, -42, -74, -167, 216, 89], ready: [-94.1, -82.8, -124.6, -152.6, 265.9, 90],\\n      place: [-164.2, -535.5, 62, 90, -90, 0], first: [], out: [-25, -68, -62, -115, 130, 13] },\\n    { name: \\"오른쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-20.3, -79.3, -127.6, -153, -20.3, 90],\\n      place: [148.9, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"오른쪽 앞문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-73, -26, -112, -143, -32, 67], ready: [-66.7, -59.4, -134.4, -166.1, -66.7, 90],\\n      place: [-68.7, -537.9, 97.7, 90, -90, 0], first: [], out: [-51, -32, -132, -153, -7, 60] },\\n    { name: \\"오른쪽 뒷문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-29.1, -61.7, -133.1, -165.2, -29.1, 90],\\n      place: [82.2, -537.9, 97, 90, -90, 0], first: [], out: [] }\\n];\\n// 같은 부품이라도 PBV 는 지붕이 높고 앞뒤가 서 있어 붙는 자리와 자세가 다르다\\nvar PBV = [\\n    { name: \\"오른쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-102, -42, -74, -167, 216, 89], ready: [-94.1, -82.8, -124.6, -152.6, 265.9, 90],\\n      place: [-164.2, -535.5, 62, 90, -90, 0], first: [], out: [-25, -68, -62, -115, 130, 13] },\\n    { name: \\"오른쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-20.3, -79.3, -127.6, -153, -20.3, 90],\\n      place: [148.9, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"오른쪽 앞문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-43, -33, -115, -163, 6, 43], ready: [-68.9, -60.8, -133.9, -165.3, -68.9, 90],\\n      place: [-76, -538, 96.2, 90, -90, 0], first: [], out: [-53, -36, -104, -119, -22, 70] },\\n    { name: \\"오른쪽 뒷문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-31, -60, -134.4, -165.6, -31, 90],\\n      place: [71, -538, 96.2, 90, -90, 0], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    if (getGeneralDigitalInput(1) == 1) { p = PBV[n % PBV.length]; }   // JOB: 이번 차는 PBV\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    }
  ],
  "boards": [
    {
      "id": "a-tbl",
      "name": "BOARD-1",
      "col": 4,
      "row": 29
    },
    {
      "id": "a-stand",
      "name": "BOARD-2",
      "col": 11,
      "row": 9
    },
    {
      "id": "rk-weld",
      "name": "RACK-1",
      "col": 30,
      "row": 11,
      "rack": true,
      "parts": [
        "floor",
        "side",
        "side",
        "roof"
      ],
      "dir": 3
    },
    {
      "id": "rk-hang",
      "name": "RACK-2",
      "col": 30,
      "row": 33,
      "rack": true,
      "parts": [
        "panel",
        "tailgate"
      ],
      "dir": 1
    },
    {
      "id": "rk-d1",
      "name": "RACK-3",
      "col": 62,
      "row": 18,
      "rack": true,
      "parts": [
        "glassF",
        "lightF"
      ],
      "dir": 1
    },
    {
      "id": "rk-d2",
      "name": "RACK-4",
      "col": 54,
      "row": 12,
      "rack": true,
      "parts": [
        "glassR",
        "lightR"
      ],
      "dir": 1
    },
    {
      "id": "rk-d3",
      "name": "RACK-5",
      "col": 63,
      "row": 32,
      "rack": true,
      "parts": [
        "wheel",
        "wheel",
        "doorF",
        "doorR"
      ],
      "dir": 1,
      "lay": true
    },
    {
      "id": "rk-d4",
      "name": "RACK-6",
      "col": 53,
      "row": 26,
      "rack": true,
      "parts": [
        "wheel",
        "wheel",
        "doorF",
        "doorR"
      ],
      "dir": 1,
      "lay": true
    }
  ],
  "items": [
    {
      "id": "jb",
      "name": "JIG-1",
      "kind": "jig",
      "x": -4.25,
      "z": -7.75,
      "rot": -90
    },
    {
      "id": "jc",
      "name": "JIG-2",
      "kind": "jig",
      "x": 4.25,
      "z": 7.85,
      "rot": 90,
      "body": "white"
    },
    {
      "id": "jd",
      "name": "JIG-3",
      "kind": "jig",
      "x": 12.75,
      "z": -7.75,
      "rot": -90,
      "body": "painted"
    }
  ],
  "plcs": [
    {
      "id": "plc1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 33,
      "row": 42,
      "program": {
        "name": "mixed.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tSET\\tM0000F\\n3\\t\\tLOADP\\tP00006\\n5\\t\\tOUT\\tM00006\\n6\\t\\tLOAD\\tP00007\\n7\\t\\tRST\\tM00000\\n8\\t\\tLOAD\\tP00004\\n9\\t\\tAND NOT\\tK00504\\n10\\t\\tMOV\\t0 K0902\\n12\\t\\tSET\\tK00004\\n13\\t\\tLOAD\\tP00004\\n14\\t\\tOUT\\tK00504\\n15\\t\\tTON\\tT0000 80\\n17\\t\\tLOAD\\tT0000\\n18\\t\\tOR NOT\\tP00004\\n19\\t\\tAND\\tK00004\\n20\\t\\tMOV\\t0 K0901\\n22\\t\\tRST\\tK00004\\n23\\t\\tLOAD\\tP0000F\\n24\\t\\tOR\\tP0000E\\n25\\t\\tAND NOT\\tK0050F\\n26\\t\\tOUT\\tM0000E\\n27\\t\\tLOAD\\tP0000F\\n28\\t\\tOR\\tP0000E\\n29\\t\\tOUT\\tK0050F\\n30\\t\\tLOAD\\tM00000\\n31\\t\\tAND\\tP00011\\n32\\t\\tAND NOT\\tP00010\\n33\\t\\tAND<\\tK0902 4\\n35\\t\\tAND NOT\\tP00002\\n36\\t\\tAND NOT\\tK00010\\n37\\t\\tAND NOT\\tK00011\\n38\\t\\tAND NOT\\tK00001\\n39\\t\\tAND NOT\\tP00001\\n40\\t\\tAND NOT\\tK00501\\n41\\t\\tSET\\tK00001\\n42\\t\\tLOAD\\tM0000E\\n43\\t\\tAND\\tK00001\\n44\\t\\tSET\\tK00011\\n45\\t\\tINC\\tK0902\\n47\\t\\tLOAD\\tP00001\\n48\\t\\tAND NOT\\tK00501\\n49\\t\\tAND NOT\\tK00011\\n50\\t\\tSET\\tK00010\\n51\\t\\tINC\\tK0902\\n53\\t\\tLOAD\\tP00001\\n54\\t\\tAND NOT\\tK00501\\n55\\t\\tRST\\tK00001\\n56\\t\\tRST\\tK00011\\n57\\t\\tLOAD\\tP00001\\n58\\t\\tOUT\\tK00501\\n59\\t\\tLOAD\\tK00001\\n60\\t\\tAND\\tM0000F\\n61\\t\\tAND NOT\\tM00006\\n62\\t\\tOR\\tP00001\\n63\\t\\tOUT\\tP00040\\n64\\t\\tLOAD\\tM00000\\n65\\t\\tOUT\\tP00046\\n66\\t\\tOUT\\tP00048\\n67\\t\\tLOAD\\tM00000\\n68\\t\\tAND NOT\\tP0000F\\n69\\t\\tAND<\\tK0901 4\\n71\\t\\tAND NOT\\tP0000D\\n72\\t\\tAND NOT\\tP00010\\n73\\t\\tOUT\\tP00047\\n74\\t\\tLOAD\\tM0000E\\n75\\t\\tRST\\tK00010\\n76\\t\\tLOAD\\tM00000\\n77\\t\\tAND\\tP00010\\n78\\t\\tAND<\\tK0901 4\\n80\\t\\tAND NOT\\tK00002\\n81\\t\\tAND NOT\\tP00003\\n82\\t\\tAND NOT\\tK00503\\n83\\t\\tSET\\tK00002\\n84\\t\\tLOAD\\tP00003\\n85\\t\\tAND NOT\\tK00503\\n86\\t\\tRST\\tK00002\\n87\\t\\tINC\\tK0901\\n89\\t\\tLOAD\\tP00003\\n90\\t\\tOUT\\tK00503\\n91\\t\\tLOAD\\tK00002\\n92\\t\\tAND\\tM0000F\\n93\\t\\tOR\\tP00003\\n94\\t\\tOUT\\tP00041\\n95\\t\\tLOAD>=\\tK0901 4\\n97\\t\\tOUT\\tM0000A\\n98\\t\\tLOAD\\tP00006\\n99\\t\\tSET\\tM00100\\n100\\t\\tSET\\tM0010F\\n101\\t\\tLOAD\\tP00007\\n102\\t\\tRST\\tM00100\\n103\\t\\tLOAD\\tP0000C\\n104\\t\\tAND NOT\\tK0050C\\n105\\t\\tOUT\\tM0011F\\n106\\t\\tLOAD\\tP0000C\\n107\\t\\tOUT\\tK0050C\\n108\\t\\tLOAD\\tM0011F\\n109\\t\\tSET\\tK0011C\\n110\\t\\tLOAD\\tK0011B\\n111\\t\\tOR NOT\\tK0011D\\n112\\t\\tOR\\tP00087\\n113\\t\\tAND\\tK0011C\\n114\\t\\tAND NOT\\tP00086\\n115\\t\\tRST\\tK0011B\\n116\\t\\tMOV\\t0 K0910\\n118\\t\\tMOV\\t0 K0911\\n120\\t\\tRST\\tK0011C\\n121\\t\\tRST\\tK0011D\\n122\\t\\tLOAD\\tP0008B\\n123\\t\\tSET\\tK0011D\\n124\\t\\tLOAD\\tP00005\\n125\\t\\tTON\\tT0012 40\\n127\\t\\tLOAD\\tM00100\\n128\\t\\tAND\\tP00087\\n129\\t\\tAND\\tT0012\\n130\\t\\tAND<\\tK0910 4\\n132\\t\\tAND NOT\\tK00101\\n133\\t\\tAND NOT\\tP00080\\n134\\t\\tAND NOT\\tK00580\\n135\\t\\tSET\\tK00101\\n136\\t\\tLOAD\\tP00080\\n137\\t\\tAND NOT\\tK00580\\n138\\t\\tRST\\tK00101\\n139\\t\\tINC\\tK0910\\n141\\t\\tLOAD\\tP00080\\n142\\t\\tOUT\\tK00580\\n143\\t\\tLOAD\\tK00101\\n144\\t\\tAND\\tM0010F\\n145\\t\\tOR\\tP00080\\n146\\t\\tOUT\\tP00120\\n147\\t\\tLOAD\\tP00087\\n148\\t\\tAND>=\\tK0910 4\\n150\\t\\tOUT\\tP00127\\n151\\t\\tLOAD\\tP00087\\n152\\t\\tAND<\\tK0910 4\\n154\\t\\tOUT\\tM00102\\n155\\t\\tLOAD\\tM00100\\n156\\t\\tAND\\tP00088\\n157\\t\\tAND NOT\\tK00105\\n158\\t\\tAND NOT\\tK00103\\n159\\t\\tAND NOT\\tP00081\\n160\\t\\tAND NOT\\tK00581\\n161\\t\\tSET\\tK00103\\n162\\t\\tLOAD\\tP00081\\n163\\t\\tAND NOT\\tK00581\\n164\\t\\tRST\\tK00103\\n165\\t\\tSET\\tK00105\\n166\\t\\tLOAD\\tP00081\\n167\\t\\tOUT\\tK00581\\n168\\t\\tLOAD\\tK00103\\n169\\t\\tAND\\tM0010F\\n170\\t\\tOR\\tP00081\\n171\\t\\tOUT\\tP00121\\n172\\t\\tLOAD\\tM00100\\n173\\t\\tAND\\tP00088\\n174\\t\\tAND NOT\\tK00106\\n175\\t\\tAND NOT\\tK00104\\n176\\t\\tAND NOT\\tP00082\\n177\\t\\tAND NOT\\tK00582\\n178\\t\\tSET\\tK00104\\n179\\t\\tLOAD\\tP00082\\n180\\t\\tAND NOT\\tK00582\\n181\\t\\tRST\\tK00104\\n182\\t\\tSET\\tK00106\\n183\\t\\tLOAD\\tP00082\\n184\\t\\tOUT\\tK00582\\n185\\t\\tLOAD\\tK00104\\n186\\t\\tAND\\tM0010F\\n187\\t\\tOR\\tP00082\\n188\\t\\tOUT\\tP00122\\n189\\t\\tLOAD NOT\\tP00088\\n190\\t\\tRST\\tK00105\\n191\\t\\tRST\\tK00106\\n192\\t\\tLOAD\\tK00105\\n193\\t\\tAND\\tK00106\\n194\\t\\tOUT\\tM00107\\n195\\t\\tLOAD\\tP00088\\n196\\t\\tAND NOT\\tM00107\\n197\\t\\tOUT\\tM00108\\n198\\t\\tLOAD\\tM00100\\n199\\t\\tAND\\tP00089\\n200\\t\\tAND NOT\\tK0010B\\n201\\t\\tAND NOT\\tK00109\\n202\\t\\tAND NOT\\tP00083\\n203\\t\\tAND NOT\\tK00583\\n204\\t\\tSET\\tK00109\\n205\\t\\tLOAD\\tP00083\\n206\\t\\tAND NOT\\tK00583\\n207\\t\\tRST\\tK00109\\n208\\t\\tSET\\tK0010B\\n209\\t\\tLOAD\\tP00083\\n210\\t\\tOUT\\tK00583\\n211\\t\\tLOAD\\tK00109\\n212\\t\\tAND\\tM0010F\\n213\\t\\tOR\\tP00083\\n214\\t\\tOUT\\tP00123\\n215\\t\\tLOAD\\tM00100\\n216\\t\\tAND\\tP00089\\n217\\t\\tAND NOT\\tK0010C\\n218\\t\\tAND NOT\\tK0010A\\n219\\t\\tAND NOT\\tP00084\\n220\\t\\tAND NOT\\tK00584\\n221\\t\\tSET\\tK0010A\\n222\\t\\tLOAD\\tP00084\\n223\\t\\tAND NOT\\tK00584\\n224\\t\\tRST\\tK0010A\\n225\\t\\tSET\\tK0010C\\n226\\t\\tLOAD\\tP00084\\n227\\t\\tOUT\\tK00584\\n228\\t\\tLOAD\\tK0010A\\n229\\t\\tAND\\tM0010F\\n230\\t\\tOR\\tP00084\\n231\\t\\tOUT\\tP00124\\n232\\t\\tLOAD NOT\\tP00089\\n233\\t\\tRST\\tK0010B\\n234\\t\\tRST\\tK0010C\\n235\\t\\tLOAD\\tK0010B\\n236\\t\\tAND\\tK0010C\\n237\\t\\tOUT\\tM0010D\\n238\\t\\tLOAD\\tP00089\\n239\\t\\tAND\\tM0010D\\n240\\t\\tTON\\tT0010 10\\n242\\t\\tLOAD\\tP00089\\n243\\t\\tAND\\tM0010D\\n244\\t\\tAND NOT\\tT0010\\n245\\t\\tOUT\\tP00128\\n246\\t\\tLOAD\\tP00089\\n247\\t\\tAND NOT\\tT0010\\n248\\t\\tOUT\\tM0010E\\n249\\t\\tLOAD\\tM00100\\n250\\t\\tAND\\tP0008B\\n251\\t\\tAND<\\tK0911 2\\n253\\t\\tAND NOT\\tK00110\\n254\\t\\tAND NOT\\tP00085\\n255\\t\\tAND NOT\\tK00585\\n256\\t\\tSET\\tK00110\\n257\\t\\tLOAD\\tP00085\\n258\\t\\tAND NOT\\tK00585\\n259\\t\\tRST\\tK00110\\n260\\t\\tINC\\tK0911\\n262\\t\\tLOAD\\tP00085\\n263\\t\\tOUT\\tK00585\\n264\\t\\tLOAD\\tK00110\\n265\\t\\tAND\\tM0010F\\n266\\t\\tOR\\tP00085\\n267\\t\\tOUT\\tP00125\\n268\\t\\tLOAD\\tP0008B\\n269\\t\\tAND>=\\tK0911 2\\n271\\t\\tOUT\\tP00129\\n272\\t\\tLOAD\\tP0008B\\n273\\t\\tAND NOT\\tP0008C\\n274\\t\\tOUT\\tM00111\\n275\\t\\tLOAD\\tM00100\\n276\\t\\tAND NOT\\tM00102\\n277\\t\\tAND NOT\\tM00108\\n278\\t\\tAND NOT\\tM0010E\\n279\\t\\tAND NOT\\tM00111\\n280\\t\\tAND NOT\\tM0011A\\n281\\t\\tAND NOT\\tK0011B\\n282\\t\\tOUT\\tP00126\\n283\\t\\tLOAD\\tP00086\\n284\\t\\tAND>=\\tK0911 2\\n286\\t\\tOUT\\tM0011A\\n287\\t\\tLOAD\\tM0011A\\n288\\t\\tSET\\tK0011B\\n289\\t\\tLOAD\\tP00006\\n290\\t\\tSET\\tM00200\\n291\\t\\tLOAD\\tP00007\\n292\\t\\tRST\\tM00200\\n293\\t\\tLOAD\\tP0009E\\n294\\t\\tAND NOT\\tK0059E\\n295\\t\\tSET\\tK0021C\\n296\\t\\tLOAD\\tP0009E\\n297\\t\\tOUT\\tK0059E\\n298\\t\\tLOAD\\tK0021C\\n299\\t\\tAND NOT\\tP00091\\n300\\t\\tRST\\tK0021B\\n301\\t\\tRST\\tK0021C\\n302\\t\\tLOAD\\tP00092\\n303\\t\\tAND\\tP00093\\n304\\t\\tSET\\tM00201\\n305\\t\\tLOAD NOT\\tP00092\\n306\\t\\tRST\\tM00201\\n307\\t\\tLOAD\\tM00200\\n308\\t\\tAND\\tP00092\\n309\\t\\tAND NOT\\tM00201\\n310\\t\\tOUT\\tP0012F\\n311\\t\\tLOAD\\tP0008D\\n312\\t\\tAND NOT\\tK0058D\\n313\\t\\tSET\\tK00203\\n314\\t\\tLOAD\\tP0008D\\n315\\t\\tOUT\\tK0058D\\n316\\t\\tLOAD\\tP0008E\\n317\\t\\tAND NOT\\tK0058E\\n318\\t\\tSET\\tK00204\\n319\\t\\tLOAD\\tP0008E\\n320\\t\\tOUT\\tK0058E\\n321\\t\\tLOAD\\tP0008F\\n322\\t\\tAND NOT\\tK0058F\\n323\\t\\tSET\\tK00205\\n324\\t\\tLOAD\\tP0008F\\n325\\t\\tOUT\\tK0058F\\n326\\t\\tLOAD\\tP00090\\n327\\t\\tAND NOT\\tK00590\\n328\\t\\tSET\\tK00206\\n329\\t\\tLOAD\\tP00090\\n330\\t\\tOUT\\tK00590\\n331\\t\\tLOAD\\tK00203\\n332\\t\\tAND\\tK00204\\n333\\t\\tAND\\tK00205\\n334\\t\\tAND\\tK00206\\n335\\t\\tSET\\tK00202\\n336\\t\\tLOAD\\tK00202\\n337\\t\\tRST\\tK00203\\n338\\t\\tRST\\tK00204\\n339\\t\\tRST\\tK00205\\n340\\t\\tRST\\tK00206\\n341\\t\\tLOAD NOT\\tP00094\\n342\\t\\tRST\\tK00202\\n343\\t\\tLOAD\\tM00200\\n344\\t\\tAND\\tP00094\\n345\\t\\tAND NOT\\tK00202\\n346\\t\\tAND NOT\\tK00203\\n347\\t\\tOR\\tP0008D\\n348\\t\\tOUT\\tP0012A\\n349\\t\\tLOAD\\tM00200\\n350\\t\\tAND\\tP00094\\n351\\t\\tAND NOT\\tK00202\\n352\\t\\tAND NOT\\tK00204\\n353\\t\\tOR\\tP0008E\\n354\\t\\tOUT\\tP0012B\\n355\\t\\tLOAD\\tM00200\\n356\\t\\tAND\\tP00094\\n357\\t\\tAND NOT\\tK00202\\n358\\t\\tAND NOT\\tK00205\\n359\\t\\tOR\\tP0008F\\n360\\t\\tOUT\\tP0012C\\n361\\t\\tLOAD\\tM00200\\n362\\t\\tAND\\tP00094\\n363\\t\\tAND NOT\\tK00202\\n364\\t\\tAND NOT\\tK00206\\n365\\t\\tOR\\tP00090\\n366\\t\\tOUT\\tP0012D\\n367\\t\\tLOAD\\tP00092\\n368\\t\\tAND NOT\\tM00201\\n369\\t\\tOUT\\tM00207\\n370\\t\\tLOAD\\tP00094\\n371\\t\\tAND NOT\\tK00202\\n372\\t\\tOUT\\tM00208\\n373\\t\\tLOAD\\tM00200\\n374\\t\\tAND NOT\\tM00207\\n375\\t\\tAND NOT\\tM00208\\n376\\t\\tAND NOT\\tM0021A\\n377\\t\\tAND NOT\\tK0021B\\n378\\t\\tOUT\\tP0012E\\n379\\t\\tLOAD\\tP00091\\n380\\t\\tOUT\\tM0021A\\n381\\t\\tLOAD\\tM0021A\\n382\\t\\tSET\\tK0021B\\n383\\t\\tLOAD\\tP00006\\n384\\t\\tSET\\tM00300\\n385\\t\\tSET\\tM0030F\\n386\\t\\tLOAD\\tP00007\\n387\\t\\tRST\\tM00300\\n388\\t\\tLOAD\\tP0009F\\n389\\t\\tAND NOT\\tK0059F\\n390\\t\\tSET\\tK0031C\\n391\\t\\tLOAD\\tP0009F\\n392\\t\\tOUT\\tK0059F\\n393\\t\\tLOAD\\tK0031C\\n394\\t\\tAND NOT\\tP0009A\\n395\\t\\tRST\\tK0031B\\n396\\t\\tMOV\\t0 K0930\\n398\\t\\tMOV\\t0 K0931\\n400\\t\\tRST\\tK0031C\\n401\\t\\tLOAD\\tM00300\\n402\\t\\tAND\\tP0009B\\n403\\t\\tAND<\\tK0930 2\\n405\\t\\tAND NOT\\tK00303\\n406\\t\\tAND NOT\\tK00301\\n407\\t\\tAND NOT\\tP00096\\n408\\t\\tAND NOT\\tK00596\\n409\\t\\tSET\\tK00301\\n410\\t\\tLOAD\\tP00096\\n411\\t\\tAND NOT\\tK00596\\n412\\t\\tRST\\tK00301\\n413\\t\\tSET\\tK00303\\n414\\t\\tLOAD\\tP00096\\n415\\t\\tOUT\\tK00596\\n416\\t\\tLOAD\\tK00301\\n417\\t\\tAND\\tM0030F\\n418\\t\\tOR\\tP00096\\n419\\t\\tOUT\\tP00130\\n420\\t\\tLOAD\\tM00300\\n421\\t\\tAND\\tP0009B\\n422\\t\\tAND<\\tK0930 2\\n424\\t\\tAND NOT\\tK00304\\n425\\t\\tAND NOT\\tK00302\\n426\\t\\tAND NOT\\tP00097\\n427\\t\\tAND NOT\\tK00597\\n428\\t\\tSET\\tK00302\\n429\\t\\tLOAD\\tP00097\\n430\\t\\tAND NOT\\tK00597\\n431\\t\\tRST\\tK00302\\n432\\t\\tSET\\tK00304\\n433\\t\\tLOAD\\tP00097\\n434\\t\\tOUT\\tK00597\\n435\\t\\tLOAD\\tK00302\\n436\\t\\tAND\\tM0030F\\n437\\t\\tOR\\tP00097\\n438\\t\\tOUT\\tP00131\\n439\\t\\tLOAD\\tK00303\\n440\\t\\tAND\\tK00304\\n441\\t\\tINC\\tK0930\\n443\\t\\tRST\\tK00303\\n444\\t\\tRST\\tK00304\\n445\\t\\tLOAD\\tP0009B\\n446\\t\\tAND<\\tK0930 2\\n448\\t\\tOUT\\tM00306\\n449\\t\\tLOAD\\tM00300\\n450\\t\\tAND\\tP0009C\\n451\\t\\tAND<\\tK0931 4\\n453\\t\\tAND NOT\\tK00313\\n454\\t\\tAND NOT\\tK00311\\n455\\t\\tAND NOT\\tP00098\\n456\\t\\tAND NOT\\tK00598\\n457\\t\\tSET\\tK00311\\n458\\t\\tLOAD\\tP00098\\n459\\t\\tAND NOT\\tK00598\\n460\\t\\tRST\\tK00311\\n461\\t\\tSET\\tK00313\\n462\\t\\tLOAD\\tP00098\\n463\\t\\tOUT\\tK00598\\n464\\t\\tLOAD\\tK00311\\n465\\t\\tAND\\tM0030F\\n466\\t\\tOR\\tP00098\\n467\\t\\tOUT\\tP00132\\n468\\t\\tLOAD\\tM00300\\n469\\t\\tAND\\tP0009C\\n470\\t\\tAND<\\tK0931 4\\n472\\t\\tAND NOT\\tK00314\\n473\\t\\tAND NOT\\tK00312\\n474\\t\\tAND NOT\\tP00099\\n475\\t\\tAND NOT\\tK00599\\n476\\t\\tSET\\tK00312\\n477\\t\\tLOAD\\tP00099\\n478\\t\\tAND NOT\\tK00599\\n479\\t\\tRST\\tK00312\\n480\\t\\tSET\\tK00314\\n481\\t\\tLOAD\\tP00099\\n482\\t\\tOUT\\tK00599\\n483\\t\\tLOAD\\tK00312\\n484\\t\\tAND\\tM0030F\\n485\\t\\tOR\\tP00099\\n486\\t\\tOUT\\tP00133\\n487\\t\\tLOAD\\tK00313\\n488\\t\\tAND\\tK00314\\n489\\t\\tINC\\tK0931\\n491\\t\\tRST\\tK00313\\n492\\t\\tRST\\tK00314\\n493\\t\\tLOAD\\tP0009C\\n494\\t\\tAND>=\\tK0931 4\\n496\\t\\tOUT\\tP00135\\n497\\t\\tLOAD\\tP0009C\\n498\\t\\tAND NOT\\tP0009D\\n499\\t\\tOUT\\tM00316\\n500\\t\\tLOAD\\tM00300\\n501\\t\\tAND NOT\\tM00306\\n502\\t\\tAND NOT\\tM00316\\n503\\t\\tAND NOT\\tM0031A\\n504\\t\\tAND NOT\\tK0031B\\n505\\t\\tOUT\\tP00134\\n506\\t\\tLOAD\\tP0009A\\n507\\t\\tAND>=\\tK0931 4\\n509\\t\\tOUT\\tM0031A\\n510\\t\\tLOAD\\tM0031A\\n511\\t\\tSET\\tK0031B\\n512\\t\\tLOAD\\tM00100\\n513\\t\\tAND\\tK0011B\\n514\\t\\tAND\\tP00086\\n515\\t\\tOUT\\tP00136\\n516\\t\\tLOAD\\tM00200\\n517\\t\\tAND\\tK0021B\\n518\\t\\tOUT\\tP00139\\n519\\t\\tLOAD\\tM00200\\n520\\t\\tAND\\tK0021B\\n521\\t\\tAND\\tP00091\\n522\\t\\tOUT\\tP00137\\n523\\t\\tLOAD\\tM00300\\n524\\t\\tAND\\tK0031B\\n525\\t\\tOUT\\tP0013A\\n526\\t\\tLOAD\\tM00300\\n527\\t\\tAND\\tK0031B\\n528\\t\\tAND\\tP0009A\\n529\\t\\tOUT\\tP00138\\n530\\t\\tLOAD\\tM00000\\n531\\t\\tAND\\tM0000A\\n532\\t\\tAND NOT\\tP00004\\n533\\t\\tAND NOT\\tP00005\\n534\\t\\tOUT\\tM0000B\\n535\\t\\tLOAD\\tM00100\\n536\\t\\tAND\\tK0011D\\n537\\t\\tAND NOT\\tK0011C\\n538\\t\\tLOAD\\tK0011E\\n539\\t\\tOR NOT\\tM0000B\\n540\\t\\tAND LOAD\\n541\\t\\tOUT\\tP0013B\\n542\\t\\tLOAD\\tP0013B\\n543\\t\\tSET\\tK0011E\\n544\\t\\tLOAD\\tM0011F\\n545\\t\\tRST\\tK0011E\\n546\\t\\tLOAD\\tM00000\\n547\\t\\tAND\\tM0000A\\n548\\t\\tOUT\\tP0013C\\n549\\t\\tLOAD\\tM0010F\\n550\\t\\tAND NOT\\tP00005\\n551\\t\\tOUT\\tP0013D\\n552\\t\\tLOAD\\tM0000A\\n553\\t\\tOUT\\tP0013F\\n554\\t\\tLOAD\\tP00008\\n555\\t\\tOUT\\tP00042\\n556\\t\\tLOAD\\tP00009\\n557\\t\\tOUT\\tP00043\\n558\\t\\tOUT\\tP00044\\n559\\t\\tLOAD\\tP0000A\\n560\\t\\tOUT\\tP00045\\n561\\t\\tLOAD\\tP0000B\\n562\\t\\tOUT\\tP00049\\n563\\t\\tOUT\\tP0004A\\n564\\t\\tLOAD\\tP0009B\\n565\\t\\tAND\\tP0000B\\n566\\t\\tSET\\tK0031D\\n567\\t\\tLOAD\\tP0009B\\n568\\t\\tAND NOT\\tP0000B\\n569\\t\\tRST\\tK0031D\\n570\\t\\tLOAD\\tK0031D\\n571\\t\\tOUT\\tP0004B\\n572\\t\\tOUT\\tP0013E\\n573\\t\\tEND\\n",
        "comments": {
          "name": "mixed.vars.csv",
          "source": "Type,Scope,Variable,Address,DataType,Property,Comment\\nTag,VariableComment,시작_버튼,P00006,BIT,,네 라인을 한 번에 시작\\nTag,VariableComment,정지_버튼,P00007,BIT,,네 라인 모두 정지\\nTag,VariableComment,패널_다참,P0013F,BIT,,램프: 라인 A 받침대에 한 대분을 다 쌓음 (AGV-4 를 기다림)\\n"
        }
      }
    }
  ],
  "links": [
    {
      "id": "a1-startreq",
      "robotId": "a1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00040"
    },
    {
      "id": "a1-done",
      "robotId": "a1",
      "signal": "DONE",
      "index": 1,
      "address": "P00001"
    },
    {
      "id": "a1-busy",
      "robotId": "a1",
      "signal": "BUSY",
      "index": 0,
      "address": "P00000"
    },
    {
      "id": "a1-fault2",
      "robotId": "a1",
      "signal": "FAULT",
      "index": 2,
      "address": "P00002"
    },
    {
      "id": "a2-startreq",
      "robotId": "a2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00041"
    },
    {
      "id": "a2-done",
      "robotId": "a2",
      "signal": "DONE",
      "index": 1,
      "address": "P00003"
    },
    {
      "id": "a2-fault2",
      "robotId": "a2",
      "signal": "FAULT",
      "index": 2,
      "address": "P0000D"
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
      "id": "cva-run",
      "robotId": "cva",
      "signal": "RUN",
      "index": 0,
      "address": "P00047"
    },
    {
      "id": "cva-end",
      "robotId": "cva",
      "signal": "END",
      "index": 0,
      "address": "P00010"
    },
    {
      "id": "pr1-run",
      "robotId": "pr1",
      "signal": "RUN",
      "index": 0,
      "address": "P00048"
    },
    {
      "id": "pr1-inpos",
      "robotId": "pr1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000F"
    },
    {
      "id": "pr1-formed",
      "robotId": "pr1",
      "signal": "FORMED",
      "index": 0,
      "address": "P0000E"
    },
    {
      "id": "rk-weld-stock",
      "robotId": "rk-weld",
      "signal": "STOCK",
      "index": 0,
      "address": "P00005"
    },
    {
      "id": "b1-startreq",
      "robotId": "b1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00120"
    },
    {
      "id": "b1-done",
      "robotId": "b1",
      "signal": "DONE",
      "index": 1,
      "address": "P00080"
    },
    {
      "id": "b2-startreq",
      "robotId": "b2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00121"
    },
    {
      "id": "b2-done",
      "robotId": "b2",
      "signal": "DONE",
      "index": 1,
      "address": "P00081"
    },
    {
      "id": "b3-startreq",
      "robotId": "b3",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00122"
    },
    {
      "id": "b3-done",
      "robotId": "b3",
      "signal": "DONE",
      "index": 1,
      "address": "P00082"
    },
    {
      "id": "b4-startreq",
      "robotId": "b4",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00123"
    },
    {
      "id": "b4-done",
      "robotId": "b4",
      "signal": "DONE",
      "index": 1,
      "address": "P00083"
    },
    {
      "id": "b5-startreq",
      "robotId": "b5",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00124"
    },
    {
      "id": "b5-done",
      "robotId": "b5",
      "signal": "DONE",
      "index": 1,
      "address": "P00084"
    },
    {
      "id": "b6-startreq",
      "robotId": "b6",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00125"
    },
    {
      "id": "b6-done",
      "robotId": "b6",
      "signal": "DONE",
      "index": 1,
      "address": "P00085"
    },
    {
      "id": "cvb-run",
      "robotId": "cvb",
      "signal": "RUN",
      "index": 0,
      "address": "P00126"
    },
    {
      "id": "cvb-end",
      "robotId": "cvb",
      "signal": "END",
      "index": 0,
      "address": "P00086"
    },
    {
      "id": "stn1-clamp",
      "robotId": "stn1",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00127"
    },
    {
      "id": "stn1-inpos",
      "robotId": "stn1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00087"
    },
    {
      "id": "stn2-inpos",
      "robotId": "stn2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00088"
    },
    {
      "id": "stn3-clamp",
      "robotId": "stn3",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00128"
    },
    {
      "id": "stn3-inpos",
      "robotId": "stn3",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00089"
    },
    {
      "id": "stn3-welded",
      "robotId": "stn3",
      "signal": "WELDED",
      "index": 0,
      "address": "P0008A"
    },
    {
      "id": "hang1-clamp",
      "robotId": "hang1",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00129"
    },
    {
      "id": "hang1-inpos",
      "robotId": "hang1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0008B"
    },
    {
      "id": "hang1-mounted",
      "robotId": "hang1",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P0008C"
    },
    {
      "id": "c1-startreq",
      "robotId": "c1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0012A"
    },
    {
      "id": "c1-done",
      "robotId": "c1",
      "signal": "DONE",
      "index": 1,
      "address": "P0008D"
    },
    {
      "id": "c2-startreq",
      "robotId": "c2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0012B"
    },
    {
      "id": "c2-done",
      "robotId": "c2",
      "signal": "DONE",
      "index": 1,
      "address": "P0008E"
    },
    {
      "id": "c3-startreq",
      "robotId": "c3",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0012C"
    },
    {
      "id": "c3-done",
      "robotId": "c3",
      "signal": "DONE",
      "index": 1,
      "address": "P0008F"
    },
    {
      "id": "c4-startreq",
      "robotId": "c4",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0012D"
    },
    {
      "id": "c4-done",
      "robotId": "c4",
      "signal": "DONE",
      "index": 1,
      "address": "P00090"
    },
    {
      "id": "cvc-run",
      "robotId": "cvc",
      "signal": "RUN",
      "index": 0,
      "address": "P0012E"
    },
    {
      "id": "cvc-end",
      "robotId": "cvc",
      "signal": "END",
      "index": 0,
      "address": "P00091"
    },
    {
      "id": "ed1-dip",
      "robotId": "ed1",
      "signal": "DIP",
      "index": 0,
      "address": "P0012F"
    },
    {
      "id": "ed1-inpos",
      "robotId": "ed1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00092"
    },
    {
      "id": "ed1-dipped",
      "robotId": "ed1",
      "signal": "DIPPED",
      "index": 0,
      "address": "P00093"
    },
    {
      "id": "booth1-inpos",
      "robotId": "booth1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00094"
    },
    {
      "id": "oven1-dry",
      "robotId": "oven1",
      "signal": "DRY",
      "index": 0,
      "address": "P00095"
    },
    {
      "id": "d1-startreq",
      "robotId": "d1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00130"
    },
    {
      "id": "d1-done",
      "robotId": "d1",
      "signal": "DONE",
      "index": 1,
      "address": "P00096"
    },
    {
      "id": "d2-startreq",
      "robotId": "d2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00131"
    },
    {
      "id": "d2-done",
      "robotId": "d2",
      "signal": "DONE",
      "index": 1,
      "address": "P00097"
    },
    {
      "id": "d3-startreq",
      "robotId": "d3",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00132"
    },
    {
      "id": "d3-done",
      "robotId": "d3",
      "signal": "DONE",
      "index": 1,
      "address": "P00098"
    },
    {
      "id": "d4-startreq",
      "robotId": "d4",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00133"
    },
    {
      "id": "d4-done",
      "robotId": "d4",
      "signal": "DONE",
      "index": 1,
      "address": "P00099"
    },
    {
      "id": "cvd-run",
      "robotId": "cvd",
      "signal": "RUN",
      "index": 0,
      "address": "P00134"
    },
    {
      "id": "cvd-end",
      "robotId": "cvd",
      "signal": "END",
      "index": 0,
      "address": "P0009A"
    },
    {
      "id": "assy1-inpos",
      "robotId": "assy1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0009B"
    },
    {
      "id": "assy2-clamp",
      "robotId": "assy2",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00135"
    },
    {
      "id": "assy2-inpos",
      "robotId": "assy2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0009C"
    },
    {
      "id": "assy2-mounted",
      "robotId": "assy2",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P0009D"
    },
    {
      "id": "agv1-go",
      "robotId": "agv1",
      "signal": "GO",
      "index": 0,
      "address": "P00136"
    },
    {
      "id": "agv1-drop",
      "robotId": "agv1",
      "signal": "DROP",
      "index": 0,
      "address": "P00139"
    },
    {
      "id": "agv1-placed",
      "robotId": "agv1",
      "signal": "PLACED",
      "index": 0,
      "address": "P0009E"
    },
    {
      "id": "agv2-go",
      "robotId": "agv2",
      "signal": "GO",
      "index": 0,
      "address": "P00137"
    },
    {
      "id": "agv2-drop",
      "robotId": "agv2",
      "signal": "DROP",
      "index": 0,
      "address": "P0013A"
    },
    {
      "id": "agv2-placed",
      "robotId": "agv2",
      "signal": "PLACED",
      "index": 0,
      "address": "P0009F"
    },
    {
      "id": "agv3-go",
      "robotId": "agv3",
      "signal": "GO",
      "index": 0,
      "address": "P00138"
    },
    {
      "id": "agv3-drop",
      "robotId": "agv3",
      "signal": "DROP",
      "index": 0,
      "address": "P0013B"
    },
    {
      "id": "agv3-placed",
      "robotId": "agv3",
      "signal": "PLACED",
      "index": 0,
      "address": "P0000C"
    },
    {
      "id": "agv4-go",
      "robotId": "agv4",
      "signal": "GO",
      "index": 0,
      "address": "P0013C"
    },
    {
      "id": "agv4-drop",
      "robotId": "agv4",
      "signal": "DROP",
      "index": 0,
      "address": "P0013D"
    },
    {
      "id": "agv4-loaded",
      "robotId": "agv4",
      "signal": "LOADED",
      "index": 0,
      "address": "P00004"
    },
    {
      "id": "b1-job",
      "robotId": "b1",
      "signal": "JOB",
      "index": 1,
      "address": "P00042"
    },
    {
      "id": "b4-job",
      "robotId": "b4",
      "signal": "JOB",
      "index": 1,
      "address": "P00043"
    },
    {
      "id": "b5-job",
      "robotId": "b5",
      "signal": "JOB",
      "index": 1,
      "address": "P00044"
    },
    {
      "id": "b6-job",
      "robotId": "b6",
      "signal": "JOB",
      "index": 1,
      "address": "P00045"
    },
    {
      "id": "d1-job",
      "robotId": "d1",
      "signal": "JOB",
      "index": 1,
      "address": "P00049"
    },
    {
      "id": "d2-job",
      "robotId": "d2",
      "signal": "JOB",
      "index": 1,
      "address": "P0004A"
    },
    {
      "id": "d3-job",
      "robotId": "d3",
      "signal": "JOB",
      "index": 1,
      "address": "P0004B"
    },
    {
      "id": "d4-job",
      "robotId": "d4",
      "signal": "JOB",
      "index": 1,
      "address": "P0013E"
    },
    {
      "id": "stn1-model",
      "robotId": "stn1",
      "signal": "MODEL",
      "index": 0,
      "address": "P00008"
    },
    {
      "id": "stn3-model",
      "robotId": "stn3",
      "signal": "MODEL",
      "index": 0,
      "address": "P00009"
    },
    {
      "id": "hang1-model",
      "robotId": "hang1",
      "signal": "MODEL",
      "index": 0,
      "address": "P0000A"
    },
    {
      "id": "assy1-model",
      "robotId": "assy1",
      "signal": "MODEL",
      "index": 0,
      "address": "P0000B"
    }
  ],
  "conveyors": [
    {
      "id": "cva",
      "name": "CONV-1",
      "col": 7,
      "row": 6,
      "dir": 3,
      "length": 23,
      "width": 3,
      "speed": 100
    },
    {
      "id": "cvb",
      "name": "CONV-2",
      "col": 24,
      "row": 6,
      "dir": 1,
      "length": 36,
      "width": 3,
      "speed": 100
    },
    {
      "id": "cvc",
      "name": "CONV-3",
      "col": 41,
      "row": 6,
      "dir": 3,
      "length": 36,
      "width": 3,
      "speed": 100
    },
    {
      "id": "cvd",
      "name": "CONV-4",
      "col": 58,
      "row": 6,
      "dir": 1,
      "length": 36,
      "width": 3,
      "speed": 100
    }
  ],
  "blankers": [
    {
      "id": "k1",
      "name": "BLANK-L1",
      "col": 3,
      "row": 33,
      "dir": 3,
      "stack": 5
    }
  ],
  "presses": [
    {
      "id": "pr1",
      "name": "PRESS-1",
      "col": 6,
      "row": 19,
      "dir": 3,
      "die": "stack"
    }
  ],
  "stations": [
    {
      "id": "stn1",
      "name": "STN-1",
      "col": 25,
      "row": 14,
      "dir": 1
    },
    {
      "id": "stn2",
      "name": "STN-2",
      "col": 25,
      "row": 22,
      "dir": 1
    },
    {
      "id": "stn3",
      "name": "STN-3",
      "col": 25,
      "row": 29,
      "dir": 1
    },
    {
      "id": "hang1",
      "name": "HANG-1",
      "kind": "hang",
      "col": 25,
      "row": 36,
      "dir": 1
    },
    {
      "id": "ed1",
      "name": "ED-1",
      "kind": "dip",
      "col": 42,
      "row": 30,
      "dir": 3
    },
    {
      "id": "booth1",
      "name": "BOOTH-1",
      "kind": "booth",
      "color": "white",
      "col": 42,
      "row": 20,
      "dir": 3
    },
    {
      "id": "oven1",
      "name": "OVEN-1",
      "kind": "oven",
      "col": 42,
      "row": 11,
      "dir": 3
    },
    {
      "id": "assy1",
      "name": "ASSY-1",
      "kind": "assy",
      "col": 59,
      "row": 16,
      "dir": 1
    },
    {
      "id": "assy2",
      "name": "ASSY-2",
      "kind": "assy",
      "col": 59,
      "row": 30,
      "dir": 1
    }
  ],
  "agvs": [
    {
      "id": "agv1",
      "name": "AGV-1",
      "col": 29,
      "row": 39,
      "dir": 0,
      "from": "cvb",
      "to": "cvc"
    },
    {
      "id": "agv2",
      "name": "AGV-2",
      "col": 49,
      "row": 7,
      "dir": 0,
      "from": "cvc",
      "to": "cvd"
    },
    {
      "id": "agv3",
      "name": "AGV-3",
      "col": 52,
      "row": 39,
      "dir": 0,
      "from": "cvd",
      "to": "cvb"
    },
    {
      "id": "agv4",
      "name": "AGV-4",
      "col": 18,
      "row": 14,
      "dir": 0,
      "from": "a-stand",
      "to": "rk-weld"
    }
  ],
  "orders": [
    {
      "model": "ev9",
      "color": "white"
    },
    {
      "model": "pbv",
      "color": "blue"
    },
    {
      "model": "ev9",
      "color": "black"
    },
    {
      "model": "pbv",
      "color": "white"
    },
    {
      "model": "ev9",
      "color": "red"
    },
    {
      "model": "pbv",
      "color": "silver"
    }
  ]
}
`;export{e as default};