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
  "items": [],
  "plcs": [
    {
      "id": "p1",
      "name": "PLC-1",
      "model": "XBC-DR30SU",
      "col": 16,
      "row": 4,
      "program": {
        "name": "press.il.txt",
        "source": "0\\t\\tLOAD\\tP00006\\n1\\t\\tSET\\tM00000\\n2\\t\\tLOAD\\tP00007\\n3\\t\\tRST\\tM00000\\n4\\t\\tLOAD\\tM00000\\n5\\t\\tAND\\tP00011\\n6\\t\\tAND NOT\\tP00010\\n7\\t\\tAND NOT\\tM00010\\n8\\t\\tAND NOT\\tM00001\\n9\\t\\tSET\\tM00001\\n10\\t\\tLOAD\\tM00001\\n11\\t\\tAND NOT\\tP00001\\n12\\t\\tOUT\\tP00040\\n13\\t\\tLOAD\\tM00001\\n14\\t\\tAND\\tP00001\\n15\\t\\tRST\\tM00001\\n16\\t\\tSET\\tM00010\\n17\\t\\tLOAD\\tM00000\\n18\\t\\tOUT\\tP00046\\n19\\t\\tOUT\\tP00048\\n20\\t\\tLOAD\\tM00000\\n21\\t\\tAND NOT\\tP0000F\\n22\\t\\tOUT\\tP00047\\n23\\t\\tLOAD\\tP00002\\n24\\t\\tRST\\tM00000\\n25\\t\\tLOAD\\tP00002\\n26\\t\\tRST\\tM00001\\n27\\t\\tLOADP\\tP0000F\\n28\\t\\tRST\\tM00010\\n29\\t\\tEND\\n"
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
    }
  ],
  "conveyors": [
    {
      "id": "cv1",
      "name": "CONV-1",
      "col": 13,
      "row": 6,
      "dir": 0,
      "length": 23,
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
      "dir": 0
    }
  ],
  "stations": []
}
`;export{e as default};