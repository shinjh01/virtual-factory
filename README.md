# 가상 자동차 공장 시뮬레이터 · Virtual Factory Simulator

**▶ 열기: https://shinjh01.github.io/virtual-factory/**

브라우저에서 돌아가는 3D 가상 자동차 공장. 협동로봇 16대와 PLC 1대가 프레스 · 차체 용접 · 도장 · 조립 4개 라인을 돌려 완성차를 만든다. 설치 · 서버 · 로그인 없음 (PC 크롬 · 엣지 권장).

*A browser-based isometric 3D car factory: 16 cobots running real Rodi (JavaScript) scripts and an LS XGB PLC running XG5000 ladder logic (20 ms scan) drive four lines — press, body welding, paint and assembly. TypeScript + Three.js.*

이 저장소에는 빌드 결과(사이트)만 있다. 소스 코드는 비공개.

## 조작
- 좌클릭 드래그 = 화면 이동, 우클릭 드래그 = 회전, 휠 = 확대 · 축소, Q / E = 90° 회전, 0 = 처음 시점
- 로봇 클릭 = 선택, 더블클릭 = 상세, 우클릭 = 메뉴(스크립트 · 실행 · 끝단)
- 왼쪽 메뉴: **PC** = 래더(XG5000 IL 붙여넣기 → PLC 에 쓰기) · 신호 매핑, **Demo** = 데모 다시 불러오기, **Settings** = 빈 공장 · 그래픽 · 이름표 · 정보
- PLC 제어반 클릭 = 앞면 LED 창(입력 강제 · RUN/STOP)


## 무엇인가
아이소메트릭 3D 가상 공장 시뮬레이터. 실제 하드웨어 없이 **로봇 · PLC · PC(래더 편집)** 를 한 화면에서 다룬다. 데모는 협동로봇 16대와 PLC 1대가 자동차 라인 4개를 자동으로 돌리고, 모든 라인이 끝나면 처음 상태로 돌아가 반복한다. 왼쪽 팔레트에서 로봇 · 컨베이어 · 장비를 끌어다 놓고 직접 라인을 만들 수도 있다.

## 1. 로봇 + 스크립트
- **한화 HCR-3A** 6축 협동로봇. 정기구학 · 역기구학을 직접 구현 — Rodi 앱이 보여 주는 TCP 값과 0.01mm · 0.01° 까지 일치 확인
- **Rodi 스크립트(JavaScript ES5)를 그대로 실행**: 한 줄씩 해석(js-interpreter), 현재 줄 표시, 중단점, 일시정지 · 다시 시작, 변수 표
- 지원 함수 19개: `moveJoint` `moveLinear` `moveArc` `moveCircle`, `getCurrentPose` `getCurrentJoint`, `poseAdd` `poseSub` `poseTrans`, 일반 · 툴 디지털 입출력, `message` `popup` 등 (지원하지 않는 함수는 실행 전에 경고)
- 스크립트 편집기: 문법 색칠, 티칭(현재 자세 → 변수), 물체를 클릭하면 로봇마다의 좌표와 잡기 자세를 변수로
- 끝단: 그리퍼 · 흡착기 · 펜 · 용접건 · 도색건 — 툴 DO 로 집기 · 놓기 · 용접 · 칠하기
- 안전: 로봇 팔 · 끝단 · 든 물체의 **간섭(충돌) 판정** → 닿기 직전에 멈추고 오류 표시, 직선 이동 전 경로 검사(특이점 근처면 거부)

## 2. PLC + 래더
- **LS XGB (XBC-DR30SU)** + 확장 모듈(입력 32점 · 출력 32점)
- XG5000 에서 **니모닉(IL)을 복사해 붙여 넣으면 래더로 그려 주고**, PLC 에 쓰고 RUN → **20ms 스캔** 실행 · 모니터링(켜진 접점 · 코일 색)
- 명령: LOAD · AND · OR(부정 · 펄스), OUT · SET · RST, MPUSH · MLOAD · MPOP, TON, CTU · CTD · CTUD, MOV, ADD · SUB · MUL · DIV, INC · DEC, CMP, BRST
- 디바이스: P(입출력) · M · K(유지) · T · C. XG5000 변수 · 설명 CSV 를 불러오면 래더에 이름 · 설명 표시
- 제어반 앞면 창: 입출력 LED, 입력 강제, RUN / STOP

## 3. PC (래더 편집 · 신호 매핑)
- 왼쪽 메뉴 PC: IL 텍스트 ↔ 래더 보기, 파일 불러오기, PLC 에 쓰기
- **신호 매핑 표**: PLC 주소 ↔ 로봇 DI/DO · 장비 신호(컨베이어 RUN, 스테이션 IN_POS · CLAMP · WELDED, 프레스 FORMED 등). 래더가 로봇 스크립트를 시작시키고, 로봇이 끝나면 PLC 입력으로 돌아온다

## 4. 자동차 라인 (데모)
| 라인 | 공정 | 로봇 |
|---|---|---|
| A Press | 코일 → 블랭킹 → 컨베이어 → 프레스로 패널 성형 → 쌓기 | 2 |
| B Body | 부품 선반 → 지그 대차 → 용접 스테이션 2곳(용접점 · 불티) → 행온(후드 · 테일게이트) → 화이트 바디 | 6 |
| C Paint | 전착조(구덩이 레일) → 도장 부스(칠한 만큼 색이 바뀜) → 건조로(광택) | 4 |
| D Assembly | 유리 → 라이트 → 바퀴 4 → 문 4 = 부품 12개 → 완성차 | 4 |

PLC 한 대가 래더 361줄로 4라인 전체를 제어한다.

## 5. 만든 방식
- **TypeScript(strict) + Three.js + Vite**, 서버 없이 브라우저만. 저장은 localStorage + JSON 내보내기 · 불러오기(형식 버전 · 변환 함수)
- 시뮬레이션 로직(PLC 스캔, 스크립트 실행, 관절 보간, 충돌, 장비)을 화면과 완전히 분리 → 브라우저 없이 같은 코드로 시나리오를 돌려 디버깅
- 고정 시간 간격(tick) 시뮬레이션, 그리기는 바뀐 때만. 공장 전체 1× · 2× · 4× 배속
- 테스트: 단위 555개(Vitest) + 브라우저 89개(Playwright)
- 성능: 로봇 16대 동시 동작 약 140fps(1600×900). 메모리 할당을 60% 줄여 끊김을 줄임

## 출처 · 라이선스
- EV9 3D 모델: "2024 Kia EV9 GT-Line" by Ddiaz Design (Sketchfab), CC BY-NC-SA 4.0 — 1/10 로 줄이고 부품별로 잘라 고쳐 씀. 고친 모델도 같은 라이선스(비상업)
- 로봇(HCR-3A) · PLC(XGB) · 소프트웨어(Rodi, XG5000) 이름은 실제 제품의 동작을 흉내 낸 것으로, 각 회사와 관계없는 개인 프로젝트
- © 2026 Jihwan Shin

## 라이선스
포트폴리오 열람용 공개 — 무단 복제·재배포·재사용 금지 (All rights reserved). EV9 모델만 CC BY-NC-SA 4.0. 자세한 것은 [LICENSE](LICENSE).
