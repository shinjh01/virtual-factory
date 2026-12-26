var e=`{
  "version": 22,
  "robots": [
    {
      "id": "r1",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 4,
      "row": 35,
      "rot": 3,
      "program": {
        "name": "ev-r1.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 플랫폼 싣기 로봇 ROBOT-1 (PACK-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00044), DO1 = DONE (PLC 입력 P00005)\\n// 로봇 뒤 선반의 플랫폼 프레임을 빈 대차에 싣는다. 이때 생산 순서표의 다음 차가 정해진다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"플랫폼 프레임\\", up: [110, -52.7, -107.7, -109.7, 90, -70], pick: [40, 324, 22.2, 180, 0, 90], lift: 110,\\n      via: [92, -71, -89, -122, 73, -87], ready: [-33.9, -70.9, -100.4, -98.7, 90, -33.9],\\n      place: [216, -324, 50.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r2",
      "name": "ROBOT-2",
      "model": "HCR-3A",
      "col": 3,
      "row": 23,
      "rot": 3,
      "program": {
        "name": "ev-r2.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 배터리 모듈 로봇 (왼쪽 줄, 뒤에서 앞으로) ROBOT-2 (PACK-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00045), DO1 = DONE (PLC 입력 P00009)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 플랫폼 배터리 칸 왼쪽 줄 4칸을 뒤에서 앞으로 채운다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"배터리 모듈 1\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-80.3, -92.6, -80.9, -96.5, 90, -80.3],\\n      place: [-73, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 2\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-73.3, -90.9, -82.6, -96.5, 90, -73.3],\\n      place: [-19, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 3\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-66.6, -91.2, -82.3, -96.5, 90, -66.6],\\n      place: [35, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 4\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-60.2, -93.4, -80.1, -96.5, 90, -60.2],\\n      place: [89, -455, 50.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r3",
      "name": "ROBOT-3",
      "model": "HCR-3A",
      "col": 11,
      "row": 23,
      "rot": 1,
      "program": {
        "name": "ev-r3.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 배터리 모듈 로봇 (오른쪽 줄, 뒤에서 앞으로) ROBOT-3 (PACK-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00046), DO1 = DONE (PLC 입력 P0000A)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 오른쪽 줄 4칸을 뒤에서 앞으로 채운다 — 왼쪽 로봇과 같은 칸을 나란히 하면 드나드는 길이 엇갈리지 않는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"배터리 모듈 5\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-62.1, -92.6, -80.9, -96.5, 90, -62.1],\\n      place: [73, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 6\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-68.6, -90.9, -82.6, -96.5, 90, -68.6],\\n      place: [19, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 7\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-75.4, -91.2, -82.3, -96.5, 90, -75.4],\\n      place: [-35, -455, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 모듈 8\\", up: [26, -69.3, -102, -98.7, 90, 26], pick: [384, 22, 18.2, 180, 0, -90], lift: 90,\\n      via: [], ready: [-82.4, -93.4, -80.1, -96.5, 90, -82.4],\\n      place: [-89, -455, 50.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r4",
      "name": "ROBOT-4",
      "model": "HCR-3A",
      "col": 4,
      "row": 14,
      "rot": 3,
      "program": {
        "name": "ev-r4.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 배터리 커버 로봇 ROBOT-4 (PACK-3), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00047), DO1 = DONE (PLC 입력 P0000C)\\n// 로봇 뒤 선반의 커버로 모듈 8개를 덮는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"배터리 커버\\", up: [112.8, -69.4, -100.7, -99.9, 90, 112.8], pick: [0, 384, 4.2, 180, 0, -90], lift: 110,\\n      via: [], ready: [-36.9, -94.4, -77.8, -97.8, 90, -36.9],\\n      place: [264, -384, 56.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r5",
      "name": "ROBOT-5",
      "model": "HCR-3A",
      "col": 28,
      "row": 13,
      "rot": 1,
      "program": {
        "name": "ev-r5.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 앞 모터 로봇 ROBOT-5 (PACK-4), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00048), DO1 = DONE (PLC 입력 P0000E)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 앞 축에 모터를 내려놓는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"앞 모터\\", up: [22.8, -72, -90.8, -107.3, 90, 22.8], pick: [384, 0, 42.2, 180, 0, -90], lift: 110,\\n      via: [], ready: [-56.2, -120.1, -42.4, -107.5, 90, -56.2],\\n      place: [164, -512, 76.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r6",
      "name": "ROBOT-6",
      "model": "HCR-3A",
      "col": 20,
      "row": 13,
      "rot": 3,
      "program": {
        "name": "ev-r6.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 뒤 모터 로봇 ROBOT-6 (PACK-4), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00049), DO1 = DONE (PLC 입력 P0000F)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 뒤 축에 모터를 내려놓는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"뒤 모터\\", up: [22.8, -72, -90.8, -107.3, 90, 22.8], pick: [384, 0, 42.2, 180, 0, -90], lift: 110,\\n      via: [], ready: [-57.6, -118.3, -44.9, -106.8, 90, -57.6],\\n      place: [149, -512, 76.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r7",
      "name": "ROBOT-7",
      "model": "HCR-3A",
      "col": 37,
      "row": 21,
      "rot": 3,
      "program": {
        "name": "ev-r7.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 조립 로봇 (앞유리 → 헤드램프) ROBOT-7 (ASSY-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P0004B), DO1 = DONE (PLC 입력 P00081)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 유리는 위에서, 헤드램프는 운반 틀을 잡고 차 앞에서 뒤로 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"앞유리\\", up: [26.5, -95.5, -46.4, -128.1, 90, 26.5], pick: [414, 40, 61.2, 180, 0, -90], lift: 190,\\n      via: [], ready: [-65.5, -102.1, -38.6, -129.4, 90, -65.5],\\n      place: [33.9, -472, 202.8, 180, 0, -90], first: [], out: [] },\\n    { name: \\"헤드램프\\", up: [32.1, -75.3, -79, -115.7, 90, 32.1], pick: [375.6, 60, 44.2, 180, 0, -90], lift: 150,\\n      via: [], ready: [-42.8, -115.5, -48.6, -105.9, 90, -42.8],\\n      place: [209.6, -452, 136, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r8",
      "name": "ROBOT-8",
      "model": "HCR-3A",
      "col": 45,
      "row": 21,
      "rot": 1,
      "program": {
        "name": "ev-r8.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 조립 로봇 (뒤 유리 → 리어램프) ROBOT-8 (ASSY-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00120), DO1 = DONE (PLC 입력 P00082)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 뒤 유리는 조금 뒤에서 놓으면 앞으로 밀려 들어간다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"뒤 유리\\", up: [28.2, -91.8, -60.7, -117.4, 90, 28.2], pick: [426, 60, 38.2, 180, 0, -90], lift: 170,\\n      via: [], ready: [-40.8, -108.9, -38.8, -122.3, 90, -40.8],\\n      place: [244.1, -452, 191.6, 180, 0, -90], first: [], out: [] },\\n    { name: \\"리어램프\\", up: [31.7, -84.8, -58.5, -126.8, 90, 31.7], pick: [379.9, 60, 106.2, 180, 0, -90], lift: 140,\\n      via: [], ready: [-42, -127.4, -21.4, -121.1, 90, -42],\\n      place: [220.3, -452, 182.7, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r9",
      "name": "ROBOT-9",
      "model": "HCR-3A",
      "col": 63,
      "row": 20,
      "rot": 1,
      "program": {
        "name": "ev-r9.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 조립 로봇 (왼쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-9 (ASSY-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00122), DO1 = DONE (PLC 입력 P00085)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 바퀴·문은 눕혀 놓인 것을 바깥 면으로 집어, 세워서 차 옆에서 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"왼쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-93, -43, -124, -157, 214, 92], ready: [-90.1, -79.3, -127.6, -153, 269.9, 90],\\n      place: [-148.9, -535.5, 62, 90, -90, 0], first: [], out: [-49, -42, -100, -104, 147, 51] },\\n    { name: \\"왼쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-19, -82.8, -124.6, -152.6, -19, 90],\\n      place: [164.2, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 앞문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-31.4, -59.4, -134.4, -166.1, -31.4, 90],\\n      place: [68.7, -537.9, 97.7, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 뒷문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-32, -8, -115, -97, 20, 41], ready: [-70.8, -61.7, -133.1, -165.2, -70.8, 90],\\n      place: [-82.2, -537.9, 97, 90, -90, 0], first: [], out: [-79, -56, -131, -135, -37, 59] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "suction",
        "do": 0
      }
    },
    {
      "id": "r10",
      "name": "ROBOT-10",
      "model": "HCR-3A",
      "col": 53,
      "row": 20,
      "rot": 3,
      "program": {
        "name": "ev-r10.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — ev 데모 조립 로봇 (오른쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-10 (ASSY-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00123), DO1 = DONE (PLC 입력 P00086)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 바퀴·문은 눕혀 놓인 것을 바깥 면으로 집어, 세워서 차 옆에서 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"오른쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-102, -42, -74, -167, 216, 89], ready: [-94.1, -82.8, -124.6, -152.6, 265.9, 90],\\n      place: [-164.2, -535.5, 62, 90, -90, 0], first: [], out: [-25, -68, -62, -115, 130, 13] },\\n    { name: \\"오른쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-20.3, -79.3, -127.6, -153, -20.3, 90],\\n      place: [148.9, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"오른쪽 앞문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-73, -26, -112, -143, -32, 67], ready: [-66.7, -59.4, -134.4, -166.1, -66.7, 90],\\n      place: [-68.7, -537.9, 97.7, 90, -90, 0], first: [], out: [-51, -32, -132, -153, -7, 60] },\\n    { name: \\"오른쪽 뒷문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-29.1, -61.7, -133.1, -165.2, -29.1, 90],\\n      place: [82.2, -537.9, 97, 90, -90, 0], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "id": "rk1",
      "name": "RACK-1",
      "col": 1,
      "row": 35,
      "rack": true,
      "parts": [
        "frame"
      ],
      "dir": 1
    },
    {
      "id": "rk2",
      "name": "RACK-2",
      "col": 3,
      "row": 20,
      "rack": true,
      "parts": [
        "module",
        "module",
        "module",
        "module"
      ],
      "dir": 3
    },
    {
      "id": "rk3",
      "name": "RACK-3",
      "col": 11,
      "row": 26,
      "rack": true,
      "parts": [
        "module",
        "module",
        "module",
        "module"
      ],
      "dir": 3
    },
    {
      "id": "rk4",
      "name": "RACK-4",
      "col": 1,
      "row": 14,
      "rack": true,
      "parts": [
        "cover"
      ],
      "dir": 3
    },
    {
      "id": "rk5",
      "name": "RACK-5",
      "col": 28,
      "row": 16,
      "rack": true,
      "parts": [
        "motor"
      ],
      "dir": 1
    },
    {
      "id": "rk6",
      "name": "RACK-6",
      "col": 20,
      "row": 10,
      "rack": true,
      "parts": [
        "motor"
      ],
      "dir": 1
    },
    {
      "id": "rk7",
      "name": "RACK-7",
      "col": 37,
      "row": 18,
      "rack": true,
      "parts": [
        "glassF",
        "lightF"
      ],
      "dir": 3
    },
    {
      "id": "rk8",
      "name": "RACK-8",
      "col": 45,
      "row": 24,
      "rack": true,
      "parts": [
        "glassR",
        "lightR"
      ],
      "dir": 3
    },
    {
      "id": "rk9",
      "name": "RACK-9",
      "col": 63,
      "row": 23,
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
      "id": "rk10",
      "name": "RACK-10",
      "col": 53,
      "row": 17,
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
      "id": "jig1",
      "name": "JIG-1",
      "kind": "jig",
      "x": -12.75,
      "z": 7.75,
      "rot": 90
    },
    {
      "id": "jig2",
      "name": "JIG-2",
      "kind": "jig",
      "x": -4.25,
      "z": -2.25,
      "rot": -90,
      "body": "platform"
    },
    {
      "id": "jig3",
      "name": "JIG-3",
      "kind": "jig",
      "x": 4.25,
      "z": 4.75,
      "rot": 90,
      "body": "married"
    },
    {
      "id": "jig4",
      "name": "JIG-4",
      "kind": "jig",
      "x": 12.75,
      "z": 7,
      "rot": -90
    }
  ],
  "plcs": [
    {
      "id": "plc1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 33,
      "row": 22,
      "program": {
        "name": "ev.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tSET\\tM0000F\\n3\\t\\tLOAD\\tP00007\\n4\\t\\tRST\\tM00000\\n5\\t\\tLOAD\\tP0008A\\n6\\t\\tAND NOT\\tK0003D\\n7\\t\\tSET\\tK0003C\\n8\\t\\tLOAD\\tP0008A\\n9\\t\\tOUT\\tK0003D\\n10\\t\\tLOAD\\tK0003C\\n11\\t\\tAND NOT\\tP00000\\n12\\t\\tRST\\tK0003B\\n13\\t\\tMOV\\t0 K0900\\n15\\t\\tMOV\\t0 K0901\\n17\\t\\tMOV\\t0 K0902\\n19\\t\\tRST\\tK0003C\\n20\\t\\tLOAD\\tM00000\\n21\\t\\tAND\\tP00004\\n22\\t\\tAND<\\tK0900 1\\n24\\t\\tAND NOT\\tK00010\\n25\\t\\tAND NOT\\tK00000\\n26\\t\\tAND NOT\\tP00005\\n27\\t\\tAND NOT\\tK00020\\n28\\t\\tSET\\tK00000\\n29\\t\\tLOAD\\tP00005\\n30\\t\\tAND NOT\\tK00020\\n31\\t\\tRST\\tK00000\\n32\\t\\tSET\\tK00010\\n33\\t\\tLOAD\\tP00005\\n34\\t\\tOUT\\tK00020\\n35\\t\\tLOAD\\tK00000\\n36\\t\\tAND\\tM0000F\\n37\\t\\tOR\\tP00005\\n38\\t\\tOUT\\tP00044\\n39\\t\\tLOAD\\tK00010\\n40\\t\\tINC\\tK0900\\n42\\t\\tRST\\tK00010\\n43\\t\\tLOAD\\tP00004\\n44\\t\\tAND<\\tK0900 1\\n46\\t\\tOUT\\tM00010\\n47\\t\\tLOAD\\tM00000\\n48\\t\\tAND\\tP00008\\n49\\t\\tAND<\\tK0901 4\\n51\\t\\tAND NOT\\tK00011\\n52\\t\\tAND NOT\\tK00001\\n53\\t\\tAND NOT\\tP00009\\n54\\t\\tAND NOT\\tK00021\\n55\\t\\tSET\\tK00001\\n56\\t\\tLOAD\\tP00009\\n57\\t\\tAND NOT\\tK00021\\n58\\t\\tRST\\tK00001\\n59\\t\\tSET\\tK00011\\n60\\t\\tLOAD\\tP00009\\n61\\t\\tOUT\\tK00021\\n62\\t\\tLOAD\\tK00001\\n63\\t\\tAND\\tM0000F\\n64\\t\\tOR\\tP00009\\n65\\t\\tOUT\\tP00045\\n66\\t\\tLOAD\\tM00000\\n67\\t\\tAND\\tP00008\\n68\\t\\tAND<\\tK0901 4\\n70\\t\\tAND NOT\\tK00012\\n71\\t\\tAND NOT\\tK00002\\n72\\t\\tAND NOT\\tP0000A\\n73\\t\\tAND NOT\\tK00022\\n74\\t\\tSET\\tK00002\\n75\\t\\tLOAD\\tP0000A\\n76\\t\\tAND NOT\\tK00022\\n77\\t\\tRST\\tK00002\\n78\\t\\tSET\\tK00012\\n79\\t\\tLOAD\\tP0000A\\n80\\t\\tOUT\\tK00022\\n81\\t\\tLOAD\\tK00002\\n82\\t\\tAND\\tM0000F\\n83\\t\\tOR\\tP0000A\\n84\\t\\tOUT\\tP00046\\n85\\t\\tLOAD\\tK00011\\n86\\t\\tAND\\tK00012\\n87\\t\\tINC\\tK0901\\n89\\t\\tRST\\tK00011\\n90\\t\\tRST\\tK00012\\n91\\t\\tLOAD\\tP00008\\n92\\t\\tAND<\\tK0901 4\\n94\\t\\tOUT\\tM00011\\n95\\t\\tLOAD\\tM00000\\n96\\t\\tAND\\tP0000B\\n97\\t\\tAND<\\tK0902 1\\n99\\t\\tAND NOT\\tK00013\\n100\\t\\tAND NOT\\tK00003\\n101\\t\\tAND NOT\\tP0000C\\n102\\t\\tAND NOT\\tK00023\\n103\\t\\tSET\\tK00003\\n104\\t\\tLOAD\\tP0000C\\n105\\t\\tAND NOT\\tK00023\\n106\\t\\tRST\\tK00003\\n107\\t\\tSET\\tK00013\\n108\\t\\tLOAD\\tP0000C\\n109\\t\\tOUT\\tK00023\\n110\\t\\tLOAD\\tK00003\\n111\\t\\tAND\\tM0000F\\n112\\t\\tOR\\tP0000C\\n113\\t\\tOUT\\tP00047\\n114\\t\\tLOAD\\tK00013\\n115\\t\\tINC\\tK0902\\n117\\t\\tRST\\tK00013\\n118\\t\\tLOAD\\tP0000B\\n119\\t\\tAND<\\tK0902 1\\n121\\t\\tOUT\\tM00012\\n122\\t\\tLOAD\\tM00000\\n123\\t\\tAND NOT\\tM00010\\n124\\t\\tAND NOT\\tM00011\\n125\\t\\tAND NOT\\tM00012\\n126\\t\\tAND NOT\\tM0001A\\n127\\t\\tAND NOT\\tK0003B\\n128\\t\\tOUT\\tP00040\\n129\\t\\tLOAD\\tP00000\\n130\\t\\tOUT\\tM0001A\\n131\\t\\tLOAD\\tM0001A\\n132\\t\\tSET\\tK0003B\\n133\\t\\tLOAD\\tM00000\\n134\\t\\tAND\\tK0003B\\n135\\t\\tAND\\tP00000\\n136\\t\\tOUT\\tP00124\\n137\\t\\tLOAD\\tM00000\\n138\\t\\tAND\\tK0003B\\n139\\t\\tOUT\\tP0012B\\n140\\t\\tLOAD\\tP00006\\n141\\t\\tSET\\tM00100\\n142\\t\\tSET\\tM0010F\\n143\\t\\tLOAD\\tP00007\\n144\\t\\tRST\\tM00100\\n145\\t\\tLOAD\\tP00087\\n146\\t\\tAND NOT\\tK0013D\\n147\\t\\tSET\\tK0013C\\n148\\t\\tLOAD\\tP00087\\n149\\t\\tOUT\\tK0013D\\n150\\t\\tLOAD\\tK0013C\\n151\\t\\tAND NOT\\tP00001\\n152\\t\\tRST\\tK0013B\\n153\\t\\tMOV\\t0 K0910\\n155\\t\\tRST\\tK0013C\\n156\\t\\tLOAD\\tM00100\\n157\\t\\tAND\\tP0000D\\n158\\t\\tAND<\\tK0910 1\\n160\\t\\tAND NOT\\tK00110\\n161\\t\\tAND NOT\\tK00100\\n162\\t\\tAND NOT\\tP0000E\\n163\\t\\tAND NOT\\tK00120\\n164\\t\\tSET\\tK00100\\n165\\t\\tLOAD\\tP0000E\\n166\\t\\tAND NOT\\tK00120\\n167\\t\\tRST\\tK00100\\n168\\t\\tSET\\tK00110\\n169\\t\\tLOAD\\tP0000E\\n170\\t\\tOUT\\tK00120\\n171\\t\\tLOAD\\tK00100\\n172\\t\\tAND\\tM0010F\\n173\\t\\tOR\\tP0000E\\n174\\t\\tOUT\\tP00048\\n175\\t\\tLOAD\\tM00100\\n176\\t\\tAND\\tP0000D\\n177\\t\\tAND<\\tK0910 1\\n179\\t\\tAND NOT\\tK00111\\n180\\t\\tAND NOT\\tK00101\\n181\\t\\tAND NOT\\tP0000F\\n182\\t\\tAND NOT\\tK00121\\n183\\t\\tSET\\tK00101\\n184\\t\\tLOAD\\tP0000F\\n185\\t\\tAND NOT\\tK00121\\n186\\t\\tRST\\tK00101\\n187\\t\\tSET\\tK00111\\n188\\t\\tLOAD\\tP0000F\\n189\\t\\tOUT\\tK00121\\n190\\t\\tLOAD\\tK00101\\n191\\t\\tAND\\tM0010F\\n192\\t\\tOR\\tP0000F\\n193\\t\\tOUT\\tP00049\\n194\\t\\tLOAD\\tK00110\\n195\\t\\tAND\\tK00111\\n196\\t\\tINC\\tK0910\\n198\\t\\tRST\\tK00110\\n199\\t\\tRST\\tK00111\\n200\\t\\tLOAD\\tP0000D\\n201\\t\\tAND<\\tK0910 1\\n203\\t\\tOUT\\tM00110\\n204\\t\\tLOAD\\tM00100\\n205\\t\\tAND\\tP00010\\n206\\t\\tAND NOT\\tP00011\\n207\\t\\tOUT\\tP0004A\\n208\\t\\tLOAD\\tP00010\\n209\\t\\tAND NOT\\tP00011\\n210\\t\\tOUT\\tM00111\\n211\\t\\tLOAD\\tM00100\\n212\\t\\tAND NOT\\tM00110\\n213\\t\\tAND NOT\\tM00111\\n214\\t\\tAND NOT\\tM0011A\\n215\\t\\tAND NOT\\tK0013B\\n216\\t\\tOUT\\tP00041\\n217\\t\\tLOAD\\tP00001\\n218\\t\\tOUT\\tM0011A\\n219\\t\\tLOAD\\tM0011A\\n220\\t\\tSET\\tK0013B\\n221\\t\\tLOAD\\tM00100\\n222\\t\\tAND\\tK0013B\\n223\\t\\tAND\\tP00001\\n224\\t\\tOUT\\tP00126\\n225\\t\\tLOAD\\tM00100\\n226\\t\\tAND\\tK0013B\\n227\\t\\tOUT\\tP00125\\n228\\t\\tLOAD\\tP00006\\n229\\t\\tSET\\tM00200\\n230\\t\\tSET\\tM0020F\\n231\\t\\tLOAD\\tP00007\\n232\\t\\tRST\\tM00200\\n233\\t\\tLOAD\\tP00088\\n234\\t\\tAND NOT\\tK0023D\\n235\\t\\tSET\\tK0023C\\n236\\t\\tLOAD\\tP00088\\n237\\t\\tOUT\\tK0023D\\n238\\t\\tLOAD\\tK0023C\\n239\\t\\tAND NOT\\tP00002\\n240\\t\\tRST\\tK0023B\\n241\\t\\tMOV\\t0 K0920\\n243\\t\\tRST\\tK0023C\\n244\\t\\tLOAD\\tM00200\\n245\\t\\tAND\\tP00080\\n246\\t\\tAND<\\tK0920 2\\n248\\t\\tAND NOT\\tK00210\\n249\\t\\tAND NOT\\tK00200\\n250\\t\\tAND NOT\\tP00081\\n251\\t\\tAND NOT\\tK00220\\n252\\t\\tSET\\tK00200\\n253\\t\\tLOAD\\tP00081\\n254\\t\\tAND NOT\\tK00220\\n255\\t\\tRST\\tK00200\\n256\\t\\tSET\\tK00210\\n257\\t\\tLOAD\\tP00081\\n258\\t\\tOUT\\tK00220\\n259\\t\\tLOAD\\tK00200\\n260\\t\\tAND\\tM0020F\\n261\\t\\tOR\\tP00081\\n262\\t\\tOUT\\tP0004B\\n263\\t\\tLOAD\\tM00200\\n264\\t\\tAND\\tP00080\\n265\\t\\tAND<\\tK0920 2\\n267\\t\\tAND NOT\\tK00211\\n268\\t\\tAND NOT\\tK00201\\n269\\t\\tAND NOT\\tP00082\\n270\\t\\tAND NOT\\tK00221\\n271\\t\\tSET\\tK00201\\n272\\t\\tLOAD\\tP00082\\n273\\t\\tAND NOT\\tK00221\\n274\\t\\tRST\\tK00201\\n275\\t\\tSET\\tK00211\\n276\\t\\tLOAD\\tP00082\\n277\\t\\tOUT\\tK00221\\n278\\t\\tLOAD\\tK00201\\n279\\t\\tAND\\tM0020F\\n280\\t\\tOR\\tP00082\\n281\\t\\tOUT\\tP00120\\n282\\t\\tLOAD\\tK00210\\n283\\t\\tAND\\tK00211\\n284\\t\\tINC\\tK0920\\n286\\t\\tRST\\tK00210\\n287\\t\\tRST\\tK00211\\n288\\t\\tLOAD\\tP00080\\n289\\t\\tAND<\\tK0920 2\\n291\\t\\tOUT\\tM00210\\n292\\t\\tLOAD\\tM00200\\n293\\t\\tAND NOT\\tM00210\\n294\\t\\tAND NOT\\tM0021A\\n295\\t\\tAND NOT\\tK0023B\\n296\\t\\tOUT\\tP00042\\n297\\t\\tLOAD\\tP00002\\n298\\t\\tOUT\\tM0021A\\n299\\t\\tLOAD\\tM0021A\\n300\\t\\tSET\\tK0023B\\n301\\t\\tLOAD\\tM00200\\n302\\t\\tAND\\tK0023B\\n303\\t\\tAND\\tP00002\\n304\\t\\tOUT\\tP00128\\n305\\t\\tLOAD\\tM00200\\n306\\t\\tAND\\tK0023B\\n307\\t\\tOUT\\tP00127\\n308\\t\\tLOAD\\tP00006\\n309\\t\\tSET\\tM00300\\n310\\t\\tSET\\tM0030F\\n311\\t\\tLOAD\\tP00007\\n312\\t\\tRST\\tM00300\\n313\\t\\tLOAD\\tP00089\\n314\\t\\tAND NOT\\tK0033D\\n315\\t\\tSET\\tK0033C\\n316\\t\\tLOAD\\tP00089\\n317\\t\\tOUT\\tK0033D\\n318\\t\\tLOAD\\tK0033C\\n319\\t\\tAND NOT\\tP00003\\n320\\t\\tRST\\tK0033B\\n321\\t\\tMOV\\t0 K0930\\n323\\t\\tRST\\tK0033C\\n324\\t\\tLOAD\\tM00300\\n325\\t\\tAND\\tP00083\\n326\\t\\tAND<\\tK0930 4\\n328\\t\\tAND NOT\\tK00310\\n329\\t\\tAND NOT\\tK00300\\n330\\t\\tAND NOT\\tP00085\\n331\\t\\tAND NOT\\tK00320\\n332\\t\\tSET\\tK00300\\n333\\t\\tLOAD\\tP00085\\n334\\t\\tAND NOT\\tK00320\\n335\\t\\tRST\\tK00300\\n336\\t\\tSET\\tK00310\\n337\\t\\tLOAD\\tP00085\\n338\\t\\tOUT\\tK00320\\n339\\t\\tLOAD\\tK00300\\n340\\t\\tAND\\tM0030F\\n341\\t\\tOR\\tP00085\\n342\\t\\tOUT\\tP00122\\n343\\t\\tLOAD\\tM00300\\n344\\t\\tAND\\tP00083\\n345\\t\\tAND<\\tK0930 4\\n347\\t\\tAND NOT\\tK00311\\n348\\t\\tAND NOT\\tK00301\\n349\\t\\tAND NOT\\tP00086\\n350\\t\\tAND NOT\\tK00321\\n351\\t\\tSET\\tK00301\\n352\\t\\tLOAD\\tP00086\\n353\\t\\tAND NOT\\tK00321\\n354\\t\\tRST\\tK00301\\n355\\t\\tSET\\tK00311\\n356\\t\\tLOAD\\tP00086\\n357\\t\\tOUT\\tK00321\\n358\\t\\tLOAD\\tK00301\\n359\\t\\tAND\\tM0030F\\n360\\t\\tOR\\tP00086\\n361\\t\\tOUT\\tP00123\\n362\\t\\tLOAD\\tK00310\\n363\\t\\tAND\\tK00311\\n364\\t\\tINC\\tK0930\\n366\\t\\tRST\\tK00310\\n367\\t\\tRST\\tK00311\\n368\\t\\tLOAD\\tP00083\\n369\\t\\tAND>=\\tK0930 4\\n371\\t\\tOUT\\tP00121\\n372\\t\\tLOAD\\tP00083\\n373\\t\\tAND NOT\\tP00084\\n374\\t\\tOUT\\tM00310\\n375\\t\\tLOAD\\tM00300\\n376\\t\\tAND NOT\\tM00310\\n377\\t\\tAND NOT\\tM0031A\\n378\\t\\tAND NOT\\tK0033B\\n379\\t\\tOUT\\tP00043\\n380\\t\\tLOAD\\tP00003\\n381\\t\\tOUT\\tM0031A\\n382\\t\\tLOAD\\tM0031A\\n383\\t\\tSET\\tK0033B\\n384\\t\\tLOAD\\tM00300\\n385\\t\\tAND\\tK0033B\\n386\\t\\tAND\\tP00003\\n387\\t\\tOUT\\tP0012A\\n388\\t\\tLOAD\\tM00300\\n389\\t\\tAND\\tK0033B\\n390\\t\\tOUT\\tP00129\\n391\\t\\tEND\\n",
        "comments": {
          "name": "ev.vars.csv",
          "source": "Type,Scope,Variable,Address,DataType,Property,Comment\\nTag,VariableComment,시작_버튼,P00006,BIT,,모든 라인을 한 번에 시작\\nTag,VariableComment,정지_버튼,P00007,BIT,,모든 라인 정지 (하던 일만 마친다)\\n"
        }
      }
    }
  ],
  "links": [
    {
      "id": "cvA-run",
      "robotId": "cvA",
      "signal": "RUN",
      "index": 0,
      "address": "P00040"
    },
    {
      "id": "cvA-end",
      "robotId": "cvA",
      "signal": "END",
      "index": 0,
      "address": "P00000"
    },
    {
      "id": "cvB-run",
      "robotId": "cvB",
      "signal": "RUN",
      "index": 0,
      "address": "P00041"
    },
    {
      "id": "cvB-end",
      "robotId": "cvB",
      "signal": "END",
      "index": 0,
      "address": "P00001"
    },
    {
      "id": "cvC-run",
      "robotId": "cvC",
      "signal": "RUN",
      "index": 0,
      "address": "P00042"
    },
    {
      "id": "cvC-end",
      "robotId": "cvC",
      "signal": "END",
      "index": 0,
      "address": "P00002"
    },
    {
      "id": "cvD-run",
      "robotId": "cvD",
      "signal": "RUN",
      "index": 0,
      "address": "P00043"
    },
    {
      "id": "cvD-end",
      "robotId": "cvD",
      "signal": "END",
      "index": 0,
      "address": "P00003"
    },
    {
      "id": "pack1-inpos",
      "robotId": "pack1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00004"
    },
    {
      "id": "r1-startreq",
      "robotId": "r1",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00044"
    },
    {
      "id": "r1-done",
      "robotId": "r1",
      "signal": "DONE",
      "index": 1,
      "address": "P00005"
    },
    {
      "id": "pack2-inpos",
      "robotId": "pack2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00008"
    },
    {
      "id": "r2-startreq",
      "robotId": "r2",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00045"
    },
    {
      "id": "r2-done",
      "robotId": "r2",
      "signal": "DONE",
      "index": 1,
      "address": "P00009"
    },
    {
      "id": "r3-startreq",
      "robotId": "r3",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00046"
    },
    {
      "id": "r3-done",
      "robotId": "r3",
      "signal": "DONE",
      "index": 1,
      "address": "P0000A"
    },
    {
      "id": "pack3-inpos",
      "robotId": "pack3",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000B"
    },
    {
      "id": "r4-startreq",
      "robotId": "r4",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00047"
    },
    {
      "id": "r4-done",
      "robotId": "r4",
      "signal": "DONE",
      "index": 1,
      "address": "P0000C"
    },
    {
      "id": "pack4-inpos",
      "robotId": "pack4",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "r5-startreq",
      "robotId": "r5",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00048"
    },
    {
      "id": "r5-done",
      "robotId": "r5",
      "signal": "DONE",
      "index": 1,
      "address": "P0000E"
    },
    {
      "id": "r6-startreq",
      "robotId": "r6",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00049"
    },
    {
      "id": "r6-done",
      "robotId": "r6",
      "signal": "DONE",
      "index": 1,
      "address": "P0000F"
    },
    {
      "id": "marry1-inpos",
      "robotId": "marry1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00010"
    },
    {
      "id": "marry1-lower",
      "robotId": "marry1",
      "signal": "LOWER",
      "index": 0,
      "address": "P0004A"
    },
    {
      "id": "marry1-mounted",
      "robotId": "marry1",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P00011"
    },
    {
      "id": "assy1-inpos",
      "robotId": "assy1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00080"
    },
    {
      "id": "r7-startreq",
      "robotId": "r7",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0004B"
    },
    {
      "id": "r7-done",
      "robotId": "r7",
      "signal": "DONE",
      "index": 1,
      "address": "P00081"
    },
    {
      "id": "r8-startreq",
      "robotId": "r8",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00120"
    },
    {
      "id": "r8-done",
      "robotId": "r8",
      "signal": "DONE",
      "index": 1,
      "address": "P00082"
    },
    {
      "id": "assy2-inpos",
      "robotId": "assy2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00083"
    },
    {
      "id": "assy2-clamp",
      "robotId": "assy2",
      "signal": "CLAMP",
      "index": 0,
      "address": "P00121"
    },
    {
      "id": "assy2-mounted",
      "robotId": "assy2",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P00084"
    },
    {
      "id": "r9-startreq",
      "robotId": "r9",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00122"
    },
    {
      "id": "r9-done",
      "robotId": "r9",
      "signal": "DONE",
      "index": 1,
      "address": "P00085"
    },
    {
      "id": "r10-startreq",
      "robotId": "r10",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00123"
    },
    {
      "id": "r10-done",
      "robotId": "r10",
      "signal": "DONE",
      "index": 1,
      "address": "P00086"
    },
    {
      "id": "agv1-go",
      "robotId": "agv1",
      "signal": "GO",
      "index": 0,
      "address": "P00124"
    },
    {
      "id": "agv1-drop",
      "robotId": "agv1",
      "signal": "DROP",
      "index": 0,
      "address": "P00125"
    },
    {
      "id": "agv1-placed",
      "robotId": "agv1",
      "signal": "PLACED",
      "index": 0,
      "address": "P00087"
    },
    {
      "id": "agv2-go",
      "robotId": "agv2",
      "signal": "GO",
      "index": 0,
      "address": "P00126"
    },
    {
      "id": "agv2-drop",
      "robotId": "agv2",
      "signal": "DROP",
      "index": 0,
      "address": "P00127"
    },
    {
      "id": "agv2-placed",
      "robotId": "agv2",
      "signal": "PLACED",
      "index": 0,
      "address": "P00088"
    },
    {
      "id": "agv3-go",
      "robotId": "agv3",
      "signal": "GO",
      "index": 0,
      "address": "P00128"
    },
    {
      "id": "agv3-drop",
      "robotId": "agv3",
      "signal": "DROP",
      "index": 0,
      "address": "P00129"
    },
    {
      "id": "agv3-placed",
      "robotId": "agv3",
      "signal": "PLACED",
      "index": 0,
      "address": "P00089"
    },
    {
      "id": "agv4-go",
      "robotId": "agv4",
      "signal": "GO",
      "index": 0,
      "address": "P0012A"
    },
    {
      "id": "agv4-drop",
      "robotId": "agv4",
      "signal": "DROP",
      "index": 0,
      "address": "P0012B"
    },
    {
      "id": "agv4-placed",
      "robotId": "agv4",
      "signal": "PLACED",
      "index": 0,
      "address": "P0008A"
    }
  ],
  "conveyors": [
    {
      "id": "cvA",
      "name": "CONV-1",
      "col": 7,
      "row": 6,
      "dir": 3,
      "length": 36,
      "width": 3,
      "speed": 200
    },
    {
      "id": "cvB",
      "name": "CONV-2",
      "col": 24,
      "row": 6,
      "dir": 1,
      "length": 30,
      "width": 3,
      "speed": 200
    },
    {
      "id": "cvC",
      "name": "CONV-3",
      "col": 41,
      "row": 6,
      "dir": 3,
      "length": 30,
      "width": 3,
      "speed": 200
    },
    {
      "id": "cvD",
      "name": "CONV-4",
      "col": 58,
      "row": 6,
      "dir": 1,
      "length": 36,
      "width": 3,
      "speed": 200
    }
  ],
  "blankers": [],
  "presses": [],
  "stations": [
    {
      "id": "pack1",
      "name": "PACK-1",
      "kind": "pack",
      "col": 8,
      "row": 34,
      "dir": 3
    },
    {
      "id": "pack2",
      "name": "PACK-2",
      "kind": "pack",
      "col": 8,
      "row": 24,
      "dir": 3
    },
    {
      "id": "pack3",
      "name": "PACK-3",
      "kind": "pack",
      "col": 8,
      "row": 13,
      "dir": 3
    },
    {
      "id": "pack4",
      "name": "PACK-4",
      "kind": "pack",
      "col": 25,
      "row": 14,
      "dir": 1
    },
    {
      "id": "marry1",
      "name": "MARRY-1",
      "kind": "marry",
      "col": 25,
      "row": 26,
      "dir": 1
    },
    {
      "id": "assy1",
      "name": "ASSY-1",
      "kind": "assy",
      "col": 42,
      "row": 22,
      "dir": 3
    },
    {
      "id": "assy2",
      "name": "ASSY-2",
      "kind": "assy",
      "col": 59,
      "row": 21,
      "dir": 1
    }
  ],
  "agvs": [
    {
      "id": "agv1",
      "name": "AGV-1",
      "col": 15,
      "row": 7,
      "dir": 0,
      "from": "cvA",
      "to": "cvB"
    },
    {
      "id": "agv2",
      "name": "AGV-2",
      "col": 32,
      "row": 32,
      "dir": 0,
      "from": "cvB",
      "to": "cvC"
    },
    {
      "id": "agv3",
      "name": "AGV-3",
      "col": 49,
      "row": 7,
      "dir": 0,
      "from": "cvC",
      "to": "cvD"
    },
    {
      "id": "agv4",
      "name": "AGV-4",
      "col": 50,
      "row": 38,
      "dir": 0,
      "from": "cvD",
      "to": "cvA"
    }
  ],
  "orders": [
    {
      "model": "ev9",
      "color": "blue"
    },
    {
      "model": "ev9",
      "color": "white"
    },
    {
      "model": "ev9",
      "color": "red"
    },
    {
      "model": "ev9",
      "color": "silver"
    },
    {
      "model": "ev9",
      "color": "black"
    }
  ]
}
`;export{e as default};