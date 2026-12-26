var e=`{
  "version": 16,
  "robots": [
    {
      "id": "ra",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 27,
      "row": 10,
      "rot": 0,
      "tool": {
        "kind": "suction",
        "do": 0
      },
      "program": {
        "name": "assembly-loader.js",
        "source": "// 조립 데모 부품 싣기 로봇 스크립트 (13단계 조립, PLC 연동용) — ROBOT-1, 끝단 = 흡착기(툴 DO0)\\n// 신호: DI0 = START_REQ (PLC 출력 P00040), DO1 = DONE (PLC 입력 P00001)\\n// 부품 선반 RACK-1 (로봇 뒤, 베이스 기준 y +384)이 조립 부품을 순서대로 한 개씩 내놓는다:\\n//   앞유리 → 뒤 유리 → 헤드램프 → 리어램프 → 바퀴 ×4 → 앞문 ×2 → 뒷문 ×2 (12개, 시트·범퍼는 차체에 이미 있음)\\n// PLC가 START_REQ를 켜면(도색 끝난 차체를 실은 대차가 ASSY-1 가운데에 있을 때) 선반 위 부품을 집어\\n// 로봇 쪽 차 옆(문 구멍 앞, 대차 위 낮은 자리)에 넣는다. 지그가 제자리(유리는 창, 문은 문 자리 …)에 붙인다.\\n// 12개가 다 붙으면 PLC가 CLAMP → 체결(MOUNTED, 완성차) → 대차가 떠난다.\\n// 좌표는 베이스 기준 mm. 흡착기 TCP = 부품 윗면.\\n\\nvar speed = 200;\\nvar accel = 400;\\nvar SUCTION_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar TABLE_Z = -1.8;                // 선반 윗면 (로봇 테이블과 같은 높이)\\n// 부품 높이 (선반이 내놓는 순서): 앞유리 · 뒤 유리 · 헤드램프 · 리어램프 · 바퀴 ×4 · 앞문 ×2 · 뒷문 ×2\\nvar HEIGHTS = [63, 40, 46, 108, 80, 80, 80, 80, 6, 6, 6, 6];\\nvar RACK = { x: 0, y: 384 };       // 선반 가운데 (부품이 놓이는 자리)\\nvar JIG_TOP_Z = 22.2;              // ASSY-1 에 선 대차 윗면 높이\\nvar DROP = { x: 252, y: -209 };    // 넣는 자리: 대차 가운데(512, −384)에서 차 뒤쪽 260·로봇 쪽 175mm (스테이션 기둥을 피함)\\nvar UP = 280;                      // 옮기는 높이 (긴 앞유리가 로봇 어깨 위로 지나가게)\\n// 선반 ↔ 넣는 자리를 직선으로 가면 베이스 축(특이점) 근처를 지나서 관절 이동으로 옮긴다 (UP 높이)\\nvar RACK_JOINT = [113, -93, -41, -136, 90, 23];     // 선반 위 (0, 384, UP)\\nvar VIA_JOINT = [61, -68, -62, -140, 90, -29];      // 옆 (252, 150, UP)\\nvar DROP_JOINT = [-13, -77, -56, -137, 90, -103];   // 넣는 자리 위 (252, −209, UP)\\n\\nvar n = 0;                          // 지금까지 실은 부품 수\\n\\n// 손목 방향 rz 0°로 고정 (집을 때·놓을 때 같아서 부품 방향은 그대로)\\nfunction pose(x, y, z) { return { x: x, y: y, z: z, rx: -180, ry: 0, rz: 0 }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\nfunction moveJ(q) { moveJoint(q, speed, accel, OPT, function() {}); }\\n\\nmoveJ(HOME_JOINT);\\nmoveJ(RACK_JOINT);\\nsetToolDigitalOutput(SUCTION_DO, 0);\\nsetGeneralDigitalOutput(1, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    var h = HEIGHTS[n % 12];\\n    moveL(pose(RACK.x, RACK.y, TABLE_Z + h));      // 부품 윗면\\n    setToolDigitalOutput(SUCTION_DO, 1);\\n    moveL(pose(RACK.x, RACK.y, UP));\\n    moveJ(VIA_JOINT);\\n    moveJ(DROP_JOINT);\\n    moveL(pose(DROP.x, DROP.y, JIG_TOP_Z + h + 5)); // 부품 밑면이 대차 위 5mm\\n    setToolDigitalOutput(SUCTION_DO, 0);           // 놓으면 지그가 제자리에 붙인다\\n    moveL(pose(DROP.x, DROP.y, UP));\\n    moveJ(VIA_JOINT);\\n    moveJ(RACK_JOINT);\\n    n = n + 1;\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      }
    }
  ],
  "boards": [
    {
      "id": "rk1",
      "name": "RACK-1",
      "col": 27,
      "row": 7,
      "rack": true
    }
  ],
  "items": [
    {
      "id": "j1",
      "name": "JIG-1",
      "kind": "jig",
      "x": -0.75,
      "z": -0.75,
      "body": "painted"
    }
  ],
  "plcs": [
    {
      "id": "p1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 23,
      "row": 10,
      "program": {
        "name": "assembly.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP00007\\n3\\t\\tRST\\tM00000\\n4\\t\\tLOAD\\tP00007\\n5\\t\\tRST\\tC0001\\n6\\t\\tLOAD\\tM00000\\n7\\t\\tAND\\tP0000D\\n8\\t\\tAND NOT\\tC0001\\n9\\t\\tAND NOT\\tM00002\\n10\\t\\tSET\\tM00002\\n11\\t\\tLOAD\\tM00002\\n12\\t\\tAND NOT\\tP00001\\n13\\t\\tOUT\\tP00040\\n14\\t\\tLOAD\\tM00002\\n15\\t\\tAND\\tP00001\\n16\\t\\tRST\\tM00002\\n17\\t\\tLOAD\\tP00001\\n18\\t\\tCTU\\tC0001\\t12\\n19\\t\\tLOAD\\tP0000D\\n20\\t\\tAND\\tC0001\\n21\\t\\tOUT\\tP0004A\\n22\\t\\tLOAD\\tP0000D\\n23\\t\\tAND NOT\\tC0001\\n24\\t\\tOUT\\tM00003\\n25\\t\\tLOAD\\tP0000D\\n26\\t\\tAND\\tC0001\\n27\\t\\tAND NOT\\tP0000C\\n28\\t\\tOUT\\tM00004\\n29\\t\\tLOAD\\tM00000\\n30\\t\\tAND NOT\\tM00003\\n31\\t\\tAND NOT\\tM00004\\n32\\t\\tOUT\\tP00047\\n33\\t\\tEND\\n"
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
      "id": "a3",
      "robotId": "ra",
      "signal": "DONE",
      "index": 1,
      "address": "P00001"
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
      "id": "as1-clamp",
      "robotId": "as1",
      "signal": "CLAMP",
      "index": 0,
      "address": "P0004A"
    },
    {
      "id": "as1-inpos",
      "robotId": "as1",
      "signal": "IN_POS",
      "index": 0,
      "address": "P0000D"
    },
    {
      "id": "as1-mounted",
      "robotId": "as1",
      "signal": "MOUNTED",
      "index": 0,
      "address": "P0000C"
    }
  ],
  "conveyors": [
    {
      "id": "cv1",
      "name": "CONV-1",
      "col": 19,
      "row": 13,
      "dir": 0,
      "length": 29,
      "width": 3,
      "speed": 100
    }
  ],
  "blankers": [],
  "presses": [],
  "stations": [
    {
      "id": "as1",
      "name": "ASSY-1",
      "kind": "assy",
      "col": 32,
      "row": 14,
      "dir": 0
    }
  ]
}
`;export{e as default};