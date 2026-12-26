var e=`{
  "version": 7,
  "robots": [
    {
      "id": "ra",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 0,
      "row": 0,
      "rot": 0,
      "program": {
        "name": "robot1-handoff.js",
        "source": "// ROBOT 1 핸드오프 스크립트 (PLC 연동용)\\n// 신호(6단계 추천 매핑): DI0 = START_REQ (PLC 출력), DO0 = BUSY, DO1 = DONE, DO2 = FAULT (PLC 입력)\\n// 1번 로봇: 시작 위치에서 집어 '전달 위치'에 놓는다 (PLC 출력 P00040 → DI0, DO0~2 → P00000~P00002)\\n// 배치: 로봇1 (col 0, row 0) · 전달 테이블 BOARD (col 3, row 0) · 로봇2 (col 6, row 0, 180° 회전), 끝단 = 그리퍼(DO0). 정육면체는 로봇1 테이블에서 시작.\\n// 좌표는 베이스 기준 mm. 로봇1 PLACE = 로봇2 PICK (월드 같은 지점).\\n\\nvar speed = 150;\\nvar accel = 300;\\nvar GRIP_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar PICK  = { x: 153.6, y: -153.6, z: 18.2, rx: -180, ry: 0, rz: -90 };\\nvar PLACE = { x: 384, y: 0, z: 18.2, rx: -180, ry: 0, rz: -90 };\\n\\nfunction above(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: p.rx, ry: p.ry, rz: p.rz }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nfunction pickPlace()\\n{\\n    moveL(above(PICK, 80));\\n    moveL(PICK);\\n    setToolDigitalOutput(GRIP_DO, 1);\\n    moveL(above(PICK, 80));\\n    moveL(above(PLACE, 80));\\n    moveL(PLACE);\\n    setToolDigitalOutput(GRIP_DO, 0);\\n    moveL(above(PLACE, 80));\\n}\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GRIP_DO, 0);\\nsetGeneralDigitalOutput(0, 0);\\nsetGeneralDigitalOutput(1, 0);\\nsetGeneralDigitalOutput(2, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    setGeneralDigitalOutput(0, 1);                   // BUSY\\n    pickPlace();\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(0, 0);\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "gripper",
        "do": 0
      }
    },
    {
      "id": "rb",
      "name": "ROBOT-2",
      "model": "HCR-3A",
      "col": 6,
      "row": 0,
      "rot": 2,
      "program": {
        "name": "robot2-handoff.js",
        "source": "// ROBOT 2 핸드오프 스크립트 (PLC 연동용)\\n// 신호(6단계 추천 매핑): DI0 = START_REQ (PLC 출력), DO0 = BUSY, DO1 = DONE, DO2 = FAULT (PLC 입력)\\n// 2번 로봇: '전달 위치'에서 집어 끝 위치에 놓는다 (PLC 출력 P00041 → DI0, DO0~2 → P00003~P00005). PICK을 1번 PLACE와 같은 월드 위치가 되게 조정\\n// 배치: 로봇1 (col 0, row 0) · 전달 테이블 BOARD (col 3, row 0) · 로봇2 (col 6, row 0, 180° 회전), 끝단 = 그리퍼(DO0).\\n// 좌표는 베이스 기준 mm. 로봇2 PICK = 로봇1 PLACE (월드 같은 지점), PLACE = 로봇2 테이블 위.\\n\\nvar speed = 150;\\nvar accel = 300;\\nvar GRIP_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar PICK  = { x: 384, y: 0, z: 18.2, rx: -180, ry: 0, rz: -90 };\\nvar PLACE = { x: 153.6, y: -153.6, z: 18.2, rx: -180, ry: 0, rz: -90 };\\n\\nfunction above(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: p.rx, ry: p.ry, rz: p.rz }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nfunction pickPlace()\\n{\\n    moveL(above(PICK, 80));\\n    moveL(PICK);\\n    setToolDigitalOutput(GRIP_DO, 1);\\n    moveL(above(PICK, 80));\\n    moveL(above(PLACE, 80));\\n    moveL(PLACE);\\n    setToolDigitalOutput(GRIP_DO, 0);\\n    moveL(above(PLACE, 80));\\n}\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GRIP_DO, 0);\\nsetGeneralDigitalOutput(0, 0);\\nsetGeneralDigitalOutput(1, 0);\\nsetGeneralDigitalOutput(2, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기\\n\\n    setGeneralDigitalOutput(0, 1);                   // BUSY\\n    pickPlace();\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(0, 0);\\n    setGeneralDigitalOutput(1, 1);                   // DONE\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "gripper",
        "do": 0
      }
    }
  ],
  "boards": [
    {
      "id": "bd1",
      "name": "BOARD-1",
      "col": 3,
      "row": 0
    }
  ],
  "items": [
    {
      "id": "i1",
      "name": "CUBE-1",
      "kind": "cube",
      "x": -10.65,
      "z": -6.65
    }
  ],
  "plcs": [
    {
      "id": "p1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 20,
      "row": 4,
      "program": {
        "name": "handoff.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tAND NOT\\tM00001\\n2\\t\\tAND NOT\\tM00002\\n3\\t\\tSET\\tM00001\\n4\\t\\tLOAD\\tM00001\\n5\\t\\tAND NOT\\tP00001\\n6\\t\\tOUT\\tP00040\\n7\\t\\tLOAD\\tM00001\\n8\\t\\tAND\\tP00001\\n9\\t\\tRST\\tM00001\\n10\\t\\tSET\\tM00002\\n11\\t\\tLOAD\\tM00002\\n12\\t\\tAND NOT\\tP00004\\n13\\t\\tOUT\\tP00041\\n14\\t\\tLOAD\\tM00002\\n15\\t\\tAND\\tP00004\\n16\\t\\tRST\\tM00002\\n17\\t\\tLOAD\\tM00001\\n18\\t\\tOR\\tM00002\\n19\\t\\tOUT\\tP00042\\n20\\t\\tLOAD\\tP00002\\n21\\t\\tOR\\tP00005\\n22\\t\\tOUT\\tP00043\\n23\\t\\tLOAD\\tP00002\\n24\\t\\tOR\\tP00005\\n25\\t\\tRST\\tM00001\\n26\\t\\tRST\\tM00002\\n27\\t\\tEND\\n"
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
      "id": "b1",
      "robotId": "rb",
      "signal": "START_REQ",
      "index": 0,
      "address": "P00041"
    },
    {
      "id": "b2",
      "robotId": "rb",
      "signal": "BUSY",
      "index": 0,
      "address": "P00003"
    },
    {
      "id": "b3",
      "robotId": "rb",
      "signal": "DONE",
      "index": 1,
      "address": "P00004"
    },
    {
      "id": "b4",
      "robotId": "rb",
      "signal": "FAULT",
      "index": 2,
      "address": "P00005"
    }
  ]
}
`;export{e as default};