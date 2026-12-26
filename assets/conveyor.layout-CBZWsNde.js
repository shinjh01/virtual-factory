var e=`{
  "version": 9,
  "robots": [
    {
      "id": "ra",
      "name": "ROBOT-1",
      "model": "HCR-3A",
      "col": 6,
      "row": 3,
      "rot": 2,
      "program": {
        "name": "conveyor-robot.js",
        "source": "// 컨베이어 데모 로봇 스크립트 (10-7, PLC 연동용)\\n// 신호(6단계 기본 매핑): DI0 = START_REQ (PLC 출력 P00040), DO0 = BUSY, DO1 = DONE, DO2 = FAULT (PLC 입력 P00000~P00002)\\n// 배치: 컨베이어 CONV-1 (col 0, row 3, +x 방향 6칸) 끝 바로 뒤에 로봇 (col 6, row 3, 180° 회전 = 컨베이어 쪽을 봄), 끝단 = 그리퍼(DO0).\\n// 컨베이어 끝 멈춤판에 선 물체를 집어 로봇 테이블 위 두 자리에 번갈아 놓는다. 좌표는 베이스 기준 mm.\\n\\nvar speed = 150;\\nvar accel = 300;\\nvar GRIP_DO = 0;\\nvar HOME_JOINT = [0, -90, -90, -90, 90, 0];\\nvar OPT = { \\"precisely\\": true, \\"radius\\": 0 };\\n\\nvar PICK   = { x: 230.3, y: 0, z: 18.2, rx: -180, ry: 0, rz: 0 };\\nvar PLACE1 = { x: 153.6, y: -153.6, z: 18.2, rx: -180, ry: 0, rz: -90 };\\nvar PLACE2 = { x: 153.6, y: 153.6, z: 18.2, rx: -180, ry: 0, rz: -90 };\\nvar count = 0;\\n\\nfunction above(p, dz) { return { x: p.x, y: p.y, z: p.z + dz, rx: p.rx, ry: p.ry, rz: p.rz }; }\\nfunction moveL(p) { moveLinear(\\"tcp\\", p, speed, accel, OPT, function() {}); }\\n\\nfunction pickPlace(place)\\n{\\n    moveL(above(PICK, 80));\\n    moveL(PICK);\\n    setToolDigitalOutput(GRIP_DO, 1);\\n    moveL(above(PICK, 80));\\n    moveL(above(place, 80));\\n    moveL(place);\\n    setToolDigitalOutput(GRIP_DO, 0);\\n    moveL(above(place, 80));\\n}\\n\\nmoveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\nsetToolDigitalOutput(GRIP_DO, 0);\\nsetGeneralDigitalOutput(0, 0);\\nsetGeneralDigitalOutput(1, 0);\\nsetGeneralDigitalOutput(2, 0);\\n\\nwhile (true)\\n{\\n    while (getGeneralDigitalInput(0) == 0) { }      // START_REQ 대기 (물체가 끝 센서에 닿으면 PLC가 켬)\\n\\n    setGeneralDigitalOutput(0, 1);                   // BUSY\\n    if (count % 2 == 0) { pickPlace(PLACE1); } else { pickPlace(PLACE2); }\\n    count = count + 1;\\n    moveJoint(HOME_JOINT, speed, accel, OPT, function() {});\\n    setGeneralDigitalOutput(0, 0);\\n    setGeneralDigitalOutput(1, 1);                   // DONE → PLC가 컨베이어를 다시 돌린다\\n\\n    while (getGeneralDigitalInput(0) == 1) { }      // PLC가 DONE을 보고 START를 내릴 때까지\\n    setGeneralDigitalOutput(1, 0);\\n}\\n",
        "vars": {}
      },
      "tool": {
        "kind": "gripper",
        "do": 0
      }
    }
  ],
  "boards": [],
  "items": [
    {
      "id": "i1",
      "name": "CUBE-1",
      "kind": "cube",
      "x": -11,
      "z": -5.75
    },
    {
      "id": "i2",
      "name": "CUBE-2",
      "kind": "cube",
      "x": -11.6,
      "z": -5.75
    }
  ],
  "plcs": [
    {
      "id": "p1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 11,
      "row": 4,
      "program": {
        "name": "conveyor.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP00007\\n3\\t\\tRST\\tM00000\\n4\\t\\tLOAD\\tM00000\\n5\\t\\tAND\\tP00011\\n6\\t\\tAND NOT\\tM00001\\n7\\t\\tSET\\tM00001\\n8\\t\\tLOAD\\tM00001\\n9\\t\\tAND NOT\\tP00001\\n10\\t\\tOUT\\tP00040\\n11\\t\\tLOAD\\tM00001\\n12\\t\\tAND\\tP00001\\n13\\t\\tRST\\tM00001\\n14\\t\\tLOAD\\tM00000\\n15\\t\\tAND NOT\\tM00001\\n16\\t\\tAND NOT\\tP00011\\n17\\t\\tOUT\\tP00046\\n18\\t\\tLOAD\\tP00002\\n19\\t\\tRST\\tM00000\\n20\\t\\tLOAD\\tP00002\\n21\\t\\tRST\\tM00001\\n22\\t\\tEND\\n"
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
      "id": "c1",
      "robotId": "cv1",
      "signal": "RUN",
      "index": 0,
      "address": "P00046"
    },
    {
      "id": "c2",
      "robotId": "cv1",
      "signal": "END",
      "index": 0,
      "address": "P00011"
    }
  ],
  "conveyors": [
    {
      "id": "cv1",
      "name": "CONV-1",
      "col": 0,
      "row": 3,
      "dir": 0,
      "length": 6,
      "width": 3,
      "speed": 100
    }
  ]
}
`;export{e as default};