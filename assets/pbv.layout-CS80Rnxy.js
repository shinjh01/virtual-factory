var e=`{
  "version": 22,
  "robots": [
    {
      "id": "r1",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 4,
      "row": 29,
      "rot": 3,
      "program": {
        "name": "pbv-r1.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 플랫폼 싣기 로봇 (프레임 → 완성 배터리 팩) ROBOT-1 (PACK-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00044), DO1 = DONE (PLC 입력 P00005)\\n// 로봇 뒤 선반의 프레임과 배터리 팩을 차례로 싣는다. 어떤 PBV 든 플랫폼은 같다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"플랫폼 프레임\\", up: [110, -52.7, -107.7, -109.7, 90, -70], pick: [40, 324, 22.2, 180, 0, 90], lift: 110,\\n      via: [92, -71, -89, -122, 73, -87], ready: [-33.9, -70.9, -100.4, -98.7, 90, -33.9],\\n      place: [216, -324, 50.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"배터리 팩\\", up: [105.3, -60, -103, -107.1, 90, -74.7], pick: [60, 344, 24.2, 180, 0, 90], lift: 110,\\n      via: [], ready: [-37.5, -74.4, -96.4, -99.2, 90, -37.5],\\n      place: [204, -344, 56.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 28,
      "row": 16,
      "rot": 1,
      "program": {
        "name": "pbv-r2.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 앞 모터 로봇 ROBOT-2 (PACK-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00045), DO1 = DONE (PLC 입력 P00009)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 앞 축에 모터를 내려놓는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"앞 모터\\", up: [22.8, -72, -90.8, -107.3, 90, 22.8], pick: [384, 0, 42.2, 180, 0, -90], lift: 110,\\n      via: [], ready: [-56.2, -120.1, -42.4, -107.5, 90, -56.2],\\n      place: [164, -512, 76.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 20,
      "row": 16,
      "rot": 3,
      "program": {
        "name": "pbv-r3.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 뒤 모터 로봇 ROBOT-3 (PACK-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00046), DO1 = DONE (PLC 입력 P0000A)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 뒤 축에 모터를 내려놓는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"뒤 모터\\", up: [22.8, -72, -90.8, -107.3, 90, 22.8], pick: [384, 0, 42.2, 180, 0, -90], lift: 110,\\n      via: [], ready: [-57.6, -118.3, -44.9, -106.8, 90, -57.6],\\n      place: [149, -512, 76.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 37,
      "row": 19,
      "rot": 3,
      "program": {
        "name": "pbv-r4.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 조립 로봇 (앞유리 → 헤드램프) ROBOT-4 (ASSY-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00048), DO1 = DONE (PLC 입력 P0000E)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 유리는 위에서, 헤드램프는 운반 틀을 잡고 차 앞에서 뒤로 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"앞유리\\", up: [26.5, -95.5, -46.4, -128.1, 90, 26.5], pick: [414, 40, 61.2, 180, 0, -90], lift: 190,\\n      via: [], ready: [-64.2, -106.4, -29.9, -133.6, 90, -64.2],\\n      place: [44, -472, 214.7, 180, 0, -90], first: [], out: [] },\\n    { name: \\"헤드램프\\", up: [32.1, -75.3, -79, -115.7, 90, 32.1], pick: [375.6, 60, 44.2, 180, 0, -90], lift: 150,\\n      via: [], ready: [-42.3, -116, -49.4, -104.6, 90, -42.3],\\n      place: [215.6, -452, 129.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 45,
      "row": 19,
      "rot": 1,
      "program": {
        "name": "pbv-r5.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 조립 로봇 (뒤 유리 → 리어램프) ROBOT-5 (ASSY-1), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00049), DO1 = DONE (PLC 입력 P0000F)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 뒤 유리는 조금 뒤에서 놓으면 앞으로 밀려 들어간다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"뒤 유리\\", up: [28.2, -91.8, -60.7, -117.4, 90, 28.2], pick: [426, 60, 38.2, 180, 0, -90], lift: 170,\\n      via: [], ready: [-40.1, -120.7, -18.5, -130.8, 90, -40.1],\\n      place: [244, -452, 184.2, 180, 0, -90], first: [], out: [] },\\n    { name: \\"리어램프\\", up: [31.7, -84.8, -58.5, -126.8, 90, 31.7], pick: [379.9, 60, 106.2, 180, 0, -90], lift: 140,\\n      via: [], ready: [-41.4, -138.1, -2.6, -129.3, 90, -41.4],\\n      place: [227.9, -452, 190.2, 180, 0, -90], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 61,
      "row": 18,
      "rot": 1,
      "program": {
        "name": "pbv-r6.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 용도 모듈 로봇 ROBOT-6 (ASSY-2), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P0004A), DO1 = DONE (PLC 입력 P00011)\\n// 주문에 맞는 지붕 모듈(승객형 = 택시 표시등, 화물형 = 냉동기, 캠핑형 = 루프 박스)을 얹는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"지붕 용도 모듈\\", up: [111, -91.2, -55.2, -123.6, 90, 111], pick: [0, 414, 34.2, 180, 0, -90], lift: 200,\\n      via: [], ready: [-41.3, -102, -27.3, -140.7, 90, -41.3],\\n      place: [178, -354, 252.2, 180, 0, -90], first: [], out: [-14, -72, -62, -116, 107, -3] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 63,
      "row": 29,
      "rot": 1,
      "program": {
        "name": "pbv-r7.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 조립 로봇 (왼쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-7 (ASSY-3), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00120), DO1 = DONE (PLC 입력 P00082)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 바퀴·문은 눕혀 놓인 것을 바깥 면으로 집어, 세워서 차 옆에서 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"왼쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-93, -43, -124, -157, 214, 92], ready: [-90.1, -79.3, -127.6, -153, 269.9, 90],\\n      place: [-148.9, -535.5, 62, 90, -90, 0], first: [], out: [-49, -42, -100, -104, 147, 51] },\\n    { name: \\"왼쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-19, -82.8, -124.6, -152.6, -19, 90],\\n      place: [164.2, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 앞문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-30.2, -60.8, -133.9, -165.3, -30.2, 90],\\n      place: [76, -538, 96.2, 90, -90, 0], first: [], out: [] },\\n    { name: \\"왼쪽 뒷문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-66, -61, -95, -157, -21, 92], ready: [-67.4, -60, -134.4, -165.6, -67.4, 90],\\n      place: [-71, -538, 96.2, 90, -90, 0], first: [], out: [-79, -44, -132, -141, -46, 80] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "col": 53,
      "row": 29,
      "rot": 3,
      "program": {
        "name": "pbv-r8.js",
        "source": "// make-example-demos.mjs 가 만든 파일 — pbv 데모 조립 로봇 (오른쪽 바퀴 둘 → 앞문 → 뒷문) ROBOT-8 (ASSY-3), 끝단 = 흡착기(툴 DO0), PLC 연동용\\n// 신호: DI0 = START_REQ (PLC 출력 P00121), DO1 = DONE (PLC 입력 P00083)\\n// 로봇 옆·뒤 선반이 부품을 한 개씩 내놓는다. PLC가 START_REQ를 켜면(차가 스테이션 가운데에 있고, 반대쪽 로봇과 같은 차례일 때) 하나씩 단다\\n// 바퀴·문은 눕혀 놓인 것을 바깥 면으로 집어, 세워서 차 옆에서 밀어 넣는다\\n// 움직임: 부품 위로 → 내려가 집기 → 들기 → 차 바로 앞에서 이미 붙는 자세(ready) → 천천히 똑바로 밀어 넣기(place, 제자리 2 mm 앞) → 놓기 → 물러나기.\\n// 놓으면 지그가 마지막 몇 mm 를 맞춘다. 관절각 = [J1 … J6] 도, 자세 = [x, y, z, rx, ry, rz] (베이스 기준 mm·도, 흡착기 TCP = 부품 바깥 면)\\n\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\nvar FREE = 180;                    // 빈손으로 움직이는 빠르기 (도/초)\\nvar CARRY = 90;                    // 부품을 들고 도는 빠르기 (도/초)\\nvar LINE = 200;                    // 집고 들 때 (mm/초)\\nvar PUSH = 80;                     // 밀어 넣을 때 (mm/초)\\n\\nvar PARTS = [\\n    { name: \\"오른쪽 앞바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [-102, -42, -74, -167, 216, 89], ready: [-94.1, -82.8, -124.6, -152.6, 265.9, 90],\\n      place: [-164.2, -535.5, 62, 90, -90, 0], first: [], out: [-25, -68, -62, -115, 130, 13] },\\n    { name: \\"오른쪽 뒷바퀴\\", up: [22.8, -70.3, -96.7, -103, 90, 22.8], pick: [384, 0, 30.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-20.3, -79.3, -127.6, -153, -20.3, 90],\\n      place: [148.9, -535.5, 62, 90, -90, 0], first: [], out: [] },\\n    { name: \\"오른쪽 앞문\\", up: [28, -62.9, -107.4, -99.8, 90, 28], pick: [364, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [-43, -33, -115, -163, 6, 43], ready: [-68.9, -60.8, -133.9, -165.3, -68.9, 90],\\n      place: [-76, -538, 96.2, 90, -90, 0], first: [], out: [-53, -36, -104, -119, -22, 70] },\\n    { name: \\"오른쪽 뒷문\\", up: [25.1, -75.4, -98.1, -96.5, 90, 25.1], pick: [404, 25, 4.2, 180, 0, -90], lift: 100,\\n      via: [], ready: [-31, -60, -134.4, -165.6, -31, 90],\\n      place: [71, -538, 96.2, 90, -90, 0], first: [], out: [] }\\n];\\n\\nvar n = 0;                          // 지금까지 단 부품 수\\n\\nfunction moveJ(q, v) { if (q.length > 0) moveJoint(q, v, v * 2, OPT, function() {}); }\\nfunction moveL(p, v) { moveLinear(\\"tcp\\", p, v, v * 2, OPT, function() {}); }\\nfunction above(p, h) { return [p[0], p[1], p[2] + h, p[3], p[4], p[5]]; }\\n\\nmoveJ(HOME_JOINT, FREE);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var p = PARTS[n % PARTS.length];\\n    moveJ(p.first, FREE);\\n    moveJ(p.up, FREE);\\n    moveL(p.pick, LINE);\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(above(p.pick, p.lift), LINE);\\n    moveJ(p.via, CARRY);\\n    moveJ(p.ready, CARRY);                         // 차 바로 앞, 붙는 자세\\n    moveL(p.place, PUSH);                          // 똑바로 밀어 넣기\\n    setToolDigitalOutput(SUCTION_DO, 0);\\n    moveJ(p.ready, CARRY);                         // 똑바로 물러나기\\n    moveJ(p.out, FREE);\\n    n = n + 1;\\n    moveJ(HOME_JOINT, (p.out.length > 0 ? p.out : p.ready)[2] > 0 ? CARRY : FREE); // 팔꿈치가 반대로 꺾인 자세(J3 > 0)에서는 머리 위로 크게 도니 천천히\\n    setGeneralDigitalOutput(1, 1);                   // DONE: PLC 가 읽은 것이 확실할 때까지 켜 둔다\\n    // START 는 PLC 가 돌 때만 켜진다. DONE 과 함께 10번(약 0.05초) 이어서 켜져 있으면 PLC 가 읽은 것이다.\\n    // PLC 가 멈춰 있으면(STOP) 켠 채로 기다린다 — 안 그러면 다시 켠 PLC 가 끝난 줄 모르고 같은 일을 또 시킨다\\n    var lap = 0;\\n    while (lap < 10) { if (getGeneralDigitalInput(0) == 1) { lap = lap + 1; } else { lap = 0; } }\\n    setGeneralDigitalOutput(1, 0);\\n    // PLC 가 START 를 내릴 시간(10번). 꺼지는 것을 기다리지는 않는다 — 마침 고장으로 멈춘 사이에 다음 일의 START 가 켜지면 영영 기다린다\\n    lap = 0;\\n    while (lap < 10) { getGeneralDigitalInput(0); lap = lap + 1; }\\n}\\n",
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
      "row": 29,
      "rack": true,
      "parts": [
        "frame",
        "pack"
      ],
      "dir": 1
    },
    {
      "id": "rk2",
      "name": "RACK-2",
      "col": 28,
      "row": 19,
      "rack": true,
      "parts": [
        "motor"
      ],
      "dir": 1
    },
    {
      "id": "rk3",
      "name": "RACK-3",
      "col": 20,
      "row": 13,
      "rack": true,
      "parts": [
        "motor"
      ],
      "dir": 1
    },
    {
      "id": "rk4",
      "name": "RACK-4",
      "col": 37,
      "row": 16,
      "rack": true,
      "parts": [
        "glassF",
        "lightF"
      ],
      "dir": 3
    },
    {
      "id": "rk5",
      "name": "RACK-5",
      "col": 45,
      "row": 22,
      "rack": true,
      "parts": [
        "glassR",
        "lightR"
      ],
      "dir": 3
    },
    {
      "id": "rk6",
      "name": "RACK-6",
      "col": 64,
      "row": 18,
      "rack": true,
      "parts": [
        "kit"
      ],
      "dir": 1
    },
    {
      "id": "rk7",
      "name": "RACK-7",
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
      "id": "rk8",
      "name": "RACK-8",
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
      "id": "jig1",
      "name": "JIG-1",
      "kind": "jig",
      "x": -12.75,
      "z": 5.75,
      "rot": 90
    },
    {
      "id": "jig2",
      "name": "JIG-2",
      "kind": "jig",
      "x": -4.25,
      "z": -1.5,
      "rot": -90,
      "body": "platform"
    },
    {
      "id": "jig3",
      "name": "JIG-3",
      "kind": "jig",
      "x": 4.25,
      "z": 1.75,
      "rot": 90,
      "body": "married"
    },
    {
      "id": "jig4",
      "name": "JIG-4",
      "kind": "jig",
      "x": 12.75,
      "z": 5.25,
      "rot": -90
    }
  ],
  "plcs": [
    {
      "id": "plc1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 33,
      "row": 13,
      "program": {
        "name": "pbv.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tSET\\tM0000F\\n3\\t\\tLOAD\\tP00007\\n4\\t\\tRST\\tM00000\\n5\\t\\tLOAD\\tP00087\\n6\\t\\tAND NOT\\tK0003D\\n7\\t\\tSET\\tK0003C\\n8\\t\\tLOAD\\tP00087\\n9\\t\\tOUT\\tK0003D\\n10\\t\\tLOAD\\tK0003C\\n11\\t\\tAND NOT\\tP00000\\n12\\t\\tRST\\tK0003B\\n13\\t\\tMOV\\t0 K0900\\n15\\t\\tRST\\tK0003C\\n16\\t\\tLOAD\\tM00000\\n17\\t\\tAND\\tP00004\\n18\\t\\tAND<\\tK0900 2\\n20\\t\\tAND NOT\\tK00010\\n21\\t\\tAND NOT\\tK00000\\n22\\t\\tAND NOT\\tP00005\\n23\\t\\tAND NOT\\tK00020\\n24\\t\\tSET\\tK00000\\n25\\t\\tLOAD\\tP00005\\n26\\t\\tAND NOT\\tK00020\\n27\\t\\tRST\\tK00000\\n28\\t\\tSET\\tK00010\\n29\\t\\tLOAD\\tP00005\\n30\\t\\tOUT\\tK00020\\n31\\t\\tLOAD\\tK00000\\n32\\t\\tAND\\tM0000F\\n33\\t\\tOR\\tP00005\\n34\\t\\tOUT\\tP00044\\n35\\t\\tLOAD\\tK00010\\n36\\t\\tINC\\tK0900\\n38\\t\\tRST\\tK00010\\n39\\t\\tLOAD\\tP00004\\n40\\t\\tAND<\\tK0900 2\\n42\\t\\tOUT\\tM00010\\n43\\t\\tLOAD\\tM00000\\n44\\t\\tAND NOT\\tM00010\\n45\\t\\tAND NOT\\tM0001A\\n46\\t\\tAND NOT\\tK0003B\\n47\\t\\tOUT\\tP00040\\n48\\t\\tLOAD\\tP00000\\n49\\t\\tOUT\\tM0001A\\n50\\t\\tLOAD\\tM0001A\\n51\\t\\tSET\\tK0003B\\n52\\t\\tLOAD\\tM00000\\n53\\t\\tAND\\tK0003B\\n54\\t\\tAND\\tP00000\\n55\\t\\tOUT\\tP00122\\n56\\t\\tLOAD\\tM00000\\n57\\t\\tAND\\tK0003B\\n58\\t\\tOUT\\tP00129\\n59\\t\\tLOAD\\tP00006\\n60\\t\\tSET\\tM00100\\n61\\t\\tSET\\tM0010F\\n62\\t\\tLOAD\\tP00007\\n63\\t\\tRST\\tM00100\\n64\\t\\tLOAD\\tP00084\\n65\\t\\tAND NOT\\tK0013D\\n66\\t\\tSET\\tK0013C\\n67\\t\\tLOAD\\tP00084\\n68\\t\\tOUT\\tK0013D\\n69\\t\\tLOAD\\tK0013C\\n70\\t\\tAND NOT\\tP00001\\n71\\t\\tRST\\tK0013B\\n72\\t\\tMOV\\t0 K0910\\n74\\t\\tRST\\tK0013C\\n75\\t\\tLOAD\\tM00100\\n76\\t\\tAND\\tP00008\\n77\\t\\tAND<\\tK0910 1\\n79\\t\\tAND NOT\\tK00110\\n80\\t\\tAND NOT\\tK00100\\n81\\t\\tAND NOT\\tP00009\\n82\\t\\tAND NOT\\tK00120\\n83\\t\\tSET\\tK00100\\n84\\t\\tLOAD\\tP00009\\n85\\t\\tAND NOT\\tK00120\\n86\\t\\tRST\\tK00100\\n87\\t\\tSET\\tK00110\\n88\\t\\tLOAD\\tP00009\\n89\\t\\tOUT\\tK00120\\n90\\t\\tLOAD\\tK00100\\n91\\t\\tAND\\tM0010F\\n92\\t\\tOR\\tP00009\\n93\\t\\tOUT\\tP00045\\n94\\t\\tLOAD\\tM00100\\n95\\t\\tAND\\tP00008\\n96\\t\\tAND<\\tK0910 1\\n98\\t\\tAND NOT\\tK00111\\n99\\t\\tAND NOT\\tK00101\\n100\\t\\tAND NOT\\tP0000A\\n101\\t\\tAND NOT\\tK00121\\n102\\t\\tSET\\tK00101\\n103\\t\\tLOAD\\tP0000A\\n104\\t\\tAND NOT\\tK00121\\n105\\t\\tRST\\tK00101\\n106\\t\\tSET\\tK00111\\n107\\t\\tLOAD\\tP0000A\\n108\\t\\tOUT\\tK00121\\n109\\t\\tLOAD\\tK00101\\n110\\t\\tAND\\tM0010F\\n111\\t\\tOR\\tP0000A\\n112\\t\\tOUT\\tP00046\\n113\\t\\tLOAD\\tK00110\\n114\\t\\tAND\\tK00111\\n115\\t\\tINC\\tK0910\\n117\\t\\tRST\\tK00110\\n118\\t\\tRST\\tK00111\\n119\\t\\tLOAD\\tP00008\\n120\\t\\tAND<\\tK0910 1\\n122\\t\\tOUT\\tM00110\\n123\\t\\tLOAD\\tM00100\\n124\\t\\tAND\\tP0000B\\n125\\t\\tAND NOT\\tP0000C\\n126\\t\\tOUT\\tP00047\\n127\\t\\tLOAD\\tP0000B\\n128\\t\\tAND NOT\\tP0000C\\n129\\t\\tOUT\\tM00111\\n130\\t\\tLOAD\\tM00100\\n131\\t\\tAND NOT\\tM00110\\n132\\t\\tAND NOT\\tM00111\\n133\\t\\tAND NOT\\tM0011A\\n134\\t\\tAND NOT\\tK0013B\\n135\\t\\tOUT\\tP00041\\n136\\t\\tLOAD\\tP00001\\n137\\t\\tOUT\\tM0011A\\n138\\t\\tLOAD\\tM0011A\\n139\\t\\tSET\\tK0013B\\n140\\t\\tLOAD\\tM00100\\n141\\t\\tAND\\tK0013B\\n142\\t\\tAND\\tP00001\\n143\\t\\tOUT\\tP00124\\n144\\t\\tLOAD\\tM00100\\n145\\t\\tAND\\tK0013B\\n146\\t\\tOUT\\tP00123\\n147\\t\\tLOAD\\tP00006\\n148\\t\\tSET\\tM00200\\n149\\t\\tSET\\tM0020F\\n150\\t\\tLOAD\\tP00007\\n151\\t\\tRST\\tM00200\\n152\\t\\tLOAD\\tP00085\\n153\\t\\tAND NOT\\tK0023D\\n154\\t\\tSET\\tK0023C\\n155\\t\\tLOAD\\tP00085\\n156\\t\\tOUT\\tK0023D\\n157\\t\\tLOAD\\tK0023C\\n158\\t\\tAND NOT\\tP00002\\n159\\t\\tRST\\tK0023B\\n160\\t\\tMOV\\t0 K0920\\n162\\t\\tRST\\tK0023C\\n163\\t\\tLOAD\\tM00200\\n164\\t\\tAND\\tP0000D\\n165\\t\\tAND<\\tK0920 2\\n167\\t\\tAND NOT\\tK00210\\n168\\t\\tAND NOT\\tK00200\\n169\\t\\tAND NOT\\tP0000E\\n170\\t\\tAND NOT\\tK00220\\n171\\t\\tSET\\tK00200\\n172\\t\\tLOAD\\tP0000E\\n173\\t\\tAND NOT\\tK00220\\n174\\t\\tRST\\tK00200\\n175\\t\\tSET\\tK00210\\n176\\t\\tLOAD\\tP0000E\\n177\\t\\tOUT\\tK00220\\n178\\t\\tLOAD\\tK00200\\n179\\t\\tAND\\tM0020F\\n180\\t\\tOR\\tP0000E\\n181\\t\\tOUT\\tP00048\\n182\\t\\tLOAD\\tM00200\\n183\\t\\tAND\\tP0000D\\n184\\t\\tAND<\\tK0920 2\\n186\\t\\tAND NOT\\tK00211\\n187\\t\\tAND NOT\\tK00201\\n188\\t\\tAND NOT\\tP0000F\\n189\\t\\tAND NOT\\tK00221\\n190\\t\\tSET\\tK00201\\n191\\t\\tLOAD\\tP0000F\\n192\\t\\tAND NOT\\tK00221\\n193\\t\\tRST\\tK00201\\n194\\t\\tSET\\tK00211\\n195\\t\\tLOAD\\tP0000F\\n196\\t\\tOUT\\tK00221\\n197\\t\\tLOAD\\tK00201\\n198\\t\\tAND\\tM0020F\\n199\\t\\tOR\\tP0000F\\n200\\t\\tOUT\\tP00049\\n201\\t\\tLOAD\\tK00210\\n202\\t\\tAND\\tK00211\\n203\\t\\tINC\\tK0920\\n205\\t\\tRST\\tK00210\\n206\\t\\tRST\\tK00211\\n207\\t\\tLOAD\\tP0000D\\n208\\t\\tAND<\\tK0920 2\\n210\\t\\tOUT\\tM00210\\n211\\t\\tLOAD\\tM00200\\n212\\t\\tAND NOT\\tM00210\\n213\\t\\tAND NOT\\tM0021A\\n214\\t\\tAND NOT\\tK0023B\\n215\\t\\tOUT\\tP00042\\n216\\t\\tLOAD\\tP00002\\n217\\t\\tOUT\\tM0021A\\n218\\t\\tLOAD\\tM0021A\\n219\\t\\tSET\\tK0023B\\n220\\t\\tLOAD\\tM00200\\n221\\t\\tAND\\tK0023B\\n222\\t\\tAND\\tP00002\\n223\\t\\tOUT\\tP00126\\n224\\t\\tLOAD\\tM00200\\n225\\t\\tAND\\tK0023B\\n226\\t\\tOUT\\tP00125\\n227\\t\\tLOAD\\tP00006\\n228\\t\\tSET\\tM00300\\n229\\t\\tSET\\tM0030F\\n230\\t\\tLOAD\\tP00007\\n231\\t\\tRST\\tM00300\\n232\\t\\tLOAD\\tP00086\\n233\\t\\tAND NOT\\tK0033D\\n234\\t\\tSET\\tK0033C\\n235\\t\\tLOAD\\tP00086\\n236\\t\\tOUT\\tK0033D\\n237\\t\\tLOAD\\tK0033C\\n238\\t\\tAND NOT\\tP00003\\n239\\t\\tRST\\tK0033B\\n240\\t\\tMOV\\t0 K0930\\n242\\t\\tMOV\\t0 K0931\\n244\\t\\tRST\\tK0033C\\n245\\t\\tLOAD\\tM00300\\n246\\t\\tAND\\tP00010\\n247\\t\\tAND<\\tK0930 1\\n249\\t\\tAND NOT\\tK00310\\n250\\t\\tAND NOT\\tK00300\\n251\\t\\tAND NOT\\tP00011\\n252\\t\\tAND NOT\\tK00320\\n253\\t\\tSET\\tK00300\\n254\\t\\tLOAD\\tP00011\\n255\\t\\tAND NOT\\tK00320\\n256\\t\\tRST\\tK00300\\n257\\t\\tSET\\tK00310\\n258\\t\\tLOAD\\tP00011\\n259\\t\\tOUT\\tK00320\\n260\\t\\tLOAD\\tK00300\\n261\\t\\tAND\\tM0030F\\n262\\t\\tOR\\tP00011\\n263\\t\\tOUT\\tP0004A\\n264\\t\\tLOAD\\tK00310\\n265\\t\\tINC\\tK0930\\n267\\t\\tRST\\tK00310\\n268\\t\\tLOAD\\tP00010\\n269\\t\\tAND<\\tK0930 1\\n271\\t\\tOUT\\tM00310\\n272\\t\\tLOAD\\tM00300\\n273\\t\\tAND\\tP00080\\n274\\t\\tAND<\\tK0931 4\\n276\\t\\tAND NOT\\tK00311\\n277\\t\\tAND NOT\\tK00301\\n278\\t\\tAND NOT\\tP00082\\n279\\t\\tAND NOT\\tK00321\\n280\\t\\tSET\\tK00301\\n281\\t\\tLOAD\\tP00082\\n282\\t\\tAND NOT\\tK00321\\n283\\t\\tRST\\tK00301\\n284\\t\\tSET\\tK00311\\n285\\t\\tLOAD\\tP00082\\n286\\t\\tOUT\\tK00321\\n287\\t\\tLOAD\\tK00301\\n288\\t\\tAND\\tM0030F\\n289\\t\\tOR\\tP00082\\n290\\t\\tOUT\\tP00120\\n291\\t\\tLOAD\\tM00300\\n292\\t\\tAND\\tP00080\\n293\\t\\tAND<\\tK0931 4\\n295\\t\\tAND NOT\\tK00312\\n296\\t\\tAND NOT\\tK00302\\n297\\t\\tAND NOT\\tP00083\\n298\\t\\tAND NOT\\tK00322\\n299\\t\\tSET\\tK00302\\n300\\t\\tLOAD\\tP00083\\n301\\t\\tAND NOT\\tK00322\\n302\\t\\tRST\\tK00302\\n303\\t\\tSET\\tK00312\\n304\\t\\tLOAD\\tP00083\\n305\\t\\tOUT\\tK00322\\n306\\t\\tLOAD\\tK00302\\n307\\t\\tAND\\tM0030F\\n308\\t\\tOR\\tP00083\\n309\\t\\tOUT\\tP00121\\n310\\t\\tLOAD\\tK00311\\n311\\t\\tAND\\tK00312\\n312\\t\\tINC\\tK0931\\n314\\t\\tRST\\tK00311\\n315\\t\\tRST\\tK00312\\n316\\t\\tLOAD\\tP00080\\n317\\t\\tAND>=\\tK0931 4\\n319\\t\\tOUT\\tP0004B\\n320\\t\\tLOAD\\tP00080\\n321\\t\\tAND NOT\\tP00081\\n322\\t\\tOUT\\tM00311\\n323\\t\\tLOAD\\tM00300\\n324\\t\\tAND NOT\\tM00310\\n325\\t\\tAND NOT\\tM00311\\n326\\t\\tAND NOT\\tM0031A\\n327\\t\\tAND NOT\\tK0033B\\n328\\t\\tOUT\\tP00043\\n329\\t\\tLOAD\\tP00003\\n330\\t\\tOUT\\tM0031A\\n331\\t\\tLOAD\\tM0031A\\n332\\t\\tSET\\tK0033B\\n333\\t\\tLOAD\\tM00300\\n334\\t\\tAND\\tK0033B\\n335\\t\\tAND\\tP00003\\n336\\t\\tOUT\\tP00128\\n337\\t\\tLOAD\\tM00300\\n338\\t\\tAND\\tK0033B\\n339\\t\\tOUT\\tP00127\\n340\\t\\tEND\\n",
        "comments": {
          "name": "pbv.vars.csv",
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
      "id": "marry1-inpos",
      "robotId": "marry1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000B"
    },
    {
      "id": "marry1-lower",
      "robotId": "marry1",
      "signal": "LOWER",
      "index": 0,
      "address": "P00047"
    },
    {
      "id": "marry1-mounted",
      "robotId": "marry1",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P0000C"
    },
    {
      "id": "assy1-inpos",
      "robotId": "assy1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "r4-startreq",
      "robotId": "r4",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00048"
    },
    {
      "id": "r4-done",
      "robotId": "r4",
      "signal": "DONE",
      "index": 1,
      "address": "P0000E"
    },
    {
      "id": "r5-startreq",
      "robotId": "r5",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00049"
    },
    {
      "id": "r5-done",
      "robotId": "r5",
      "signal": "DONE",
      "index": 1,
      "address": "P0000F"
    },
    {
      "id": "assy2-inpos",
      "robotId": "assy2",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00010"
    },
    {
      "id": "r6-startreq",
      "robotId": "r6",
      "signal": "START_REQ",
      "index": 0,
      "address": "P0004A"
    },
    {
      "id": "r6-done",
      "robotId": "r6",
      "signal": "DONE",
      "index": 1,
      "address": "P00011"
    },
    {
      "id": "assy3-inpos",
      "robotId": "assy3",
      "signal": "IN_POS",
      "index": 0,
      "address": "P00080"
    },
    {
      "id": "assy3-clamp",
      "robotId": "assy3",
      "signal": "CLAMP",
      "index": 0,
      "address": "P0004B"
    },
    {
      "id": "assy3-mounted",
      "robotId": "assy3",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P00081"
    },
    {
      "id": "r7-startreq",
      "robotId": "r7",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00120"
    },
    {
      "id": "r7-done",
      "robotId": "r7",
      "signal": "DONE",
      "index": 1,
      "address": "P00082"
    },
    {
      "id": "r8-startreq",
      "robotId": "r8",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00121"
    },
    {
      "id": "r8-done",
      "robotId": "r8",
      "signal": "DONE",
      "index": 1,
      "address": "P00083"
    },
    {
      "id": "agv1-go",
      "robotId": "agv1",
      "signal": "GO",
      "index": 0,
      "address": "P00122"
    },
    {
      "id": "agv1-drop",
      "robotId": "agv1",
      "signal": "DROP",
      "index": 0,
      "address": "P00123"
    },
    {
      "id": "agv1-placed",
      "robotId": "agv1",
      "signal": "PLACED",
      "index": 0,
      "address": "P00084"
    },
    {
      "id": "agv2-go",
      "robotId": "agv2",
      "signal": "GO",
      "index": 0,
      "address": "P00124"
    },
    {
      "id": "agv2-drop",
      "robotId": "agv2",
      "signal": "DROP",
      "index": 0,
      "address": "P00125"
    },
    {
      "id": "agv2-placed",
      "robotId": "agv2",
      "signal": "PLACED",
      "index": 0,
      "address": "P00085"
    },
    {
      "id": "agv3-go",
      "robotId": "agv3",
      "signal": "GO",
      "index": 0,
      "address": "P00126"
    },
    {
      "id": "agv3-drop",
      "robotId": "agv3",
      "signal": "DROP",
      "index": 0,
      "address": "P00127"
    },
    {
      "id": "agv3-placed",
      "robotId": "agv3",
      "signal": "PLACED",
      "index": 0,
      "address": "P00086"
    },
    {
      "id": "agv4-go",
      "robotId": "agv4",
      "signal": "GO",
      "index": 0,
      "address": "P00128"
    },
    {
      "id": "agv4-drop",
      "robotId": "agv4",
      "signal": "DROP",
      "index": 0,
      "address": "P00129"
    },
    {
      "id": "agv4-placed",
      "robotId": "agv4",
      "signal": "PLACED",
      "index": 0,
      "address": "P00087"
    }
  ],
  "conveyors": [
    {
      "id": "cvA",
      "name": "CONV-1",
      "col": 7,
      "row": 16,
      "dir": 3,
      "length": 22,
      "width": 3,
      "speed": 150
    },
    {
      "id": "cvB",
      "name": "CONV-2",
      "col": 24,
      "row": 10,
      "dir": 1,
      "length": 20,
      "width": 3,
      "speed": 150
    },
    {
      "id": "cvC",
      "name": "CONV-3",
      "col": 41,
      "row": 10,
      "dir": 3,
      "length": 20,
      "width": 3,
      "speed": 150
    },
    {
      "id": "cvD",
      "name": "CONV-4",
      "col": 58,
      "row": 16,
      "dir": 1,
      "length": 22,
      "width": 3,
      "speed": 150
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
      "row": 28,
      "dir": 3
    },
    {
      "id": "pack2",
      "name": "PACK-2",
      "kind": "pack",
      "col": 25,
      "row": 17,
      "dir": 1
    },
    {
      "id": "marry1",
      "name": "MARRY-1",
      "kind": "marry",
      "col": 25,
      "row": 25,
      "dir": 1
    },
    {
      "id": "assy1",
      "name": "ASSY-1",
      "kind": "assy",
      "col": 42,
      "row": 20,
      "dir": 3
    },
    {
      "id": "assy2",
      "name": "ASSY-2",
      "kind": "assy",
      "col": 59,
      "row": 21,
      "dir": 1
    },
    {
      "id": "assy3",
      "name": "ASSY-3",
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
      "col": 15,
      "row": 9,
      "dir": 0,
      "from": "cvA",
      "to": "cvB"
    },
    {
      "id": "agv2",
      "name": "AGV-2",
      "col": 32,
      "row": 24,
      "dir": 0,
      "from": "cvB",
      "to": "cvC"
    },
    {
      "id": "agv3",
      "name": "AGV-3",
      "col": 49,
      "row": 9,
      "dir": 0,
      "from": "cvC",
      "to": "cvD"
    },
    {
      "id": "agv4",
      "name": "AGV-4",
      "col": 50,
      "row": 34,
      "dir": 0,
      "from": "cvD",
      "to": "cvA"
    }
  ],
  "orders": [
    {
      "model": "taxi",
      "color": "white"
    },
    {
      "model": "cargo",
      "color": "silver"
    },
    {
      "model": "camper",
      "color": "blue"
    },
    {
      "model": "taxi",
      "color": "black"
    },
    {
      "model": "cargo",
      "color": "white"
    },
    {
      "model": "camper",
      "color": "red"
    }
  ]
}
`;export{e as default};