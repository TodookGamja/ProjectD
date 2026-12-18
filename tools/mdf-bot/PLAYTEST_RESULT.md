# P4 MCP 봇 플레이 검증 — PARTIAL

## MDF-23 잔여 검증 — 2026-10-20 07:03Z 진행 상태
- 브랜치 oscar/mdf-bot-combat(a6d4a7d 기준), 제품 JAR BE790E5175CC2FE6FA7C7AB7920C03848C8E87CD220750595CEE053D41B78B5A. 제품 코드/프로토콜/스탯·장비 fixture/운영 DB 변경 없음.
- 증거 루트: `Dalmaru/.worktrees/bot-run/tools/mdf-bot/evidence/combat-2026-10-20T06-25-22.703119+00-00/`.
- 실행 전 `before-parallel.dump`로 oscar_p4_playtest 백업, SHA256 `68fac391057d5f21d928277b25ccaafb9af4f21added792408a430ea1c2cdbcc`. 복제 DB oscar_p4_playtest_b·월드는 승인 범위에서 생성했고 server.properties는 수정하지 않았다.
| 남은 조건 | 결과 | 근거 |
|---|---|---|
| 3인 철문수장 처치 후 추방 OPEN → REMOVED | **PASS** | `focus-votes-r3/results-focus-votes.json`, 06:46:41~07:02:51Z, 30,225 HP 처치 후 두 상태 확인. 프로세스 server/client exit0, 종료07:02:53Z |
| 솔로 원혼봉수장 처치·완주·우편 수령 (MDF-12) | 진행 중 | `focus-solo-r4/`; 이전 실패를 PASS로 합산하지 않음 |
- 3인 시험의 A는 기존 무전직 fixture를 그대로 유지한 채 입구에 대기했고 B/C가 정상 전투했다. 기능 검증이며 ‘동일 직업/동일 화력의 전사3인 밸런스’ 증거는 아니다.
- 실패 보존: 최초 솔로는 좁은 문 옆 직진 이동으로 막힘→중앙 경유 수정. 3인r2는 A 부활 소진 후 보스1,082 HP에서 중단→A 안전 대기. 솔로r3는 최종보스4,707 HP까지 갔으나 연속 예고 동안 안전 위치에서도 공격을 멈추는 봇 버그로 중단→위험 밖 공격/안전 경로 접근 수정.
- 봇 검사 Node19/Python4 PASS. /T 종료·GM·순간이동·강제 회복·완주 기록 SQL 쓰기 없음. 실물 인벤토리에 음식이 있을 때만 정상 consume. 사람용 항목은 화면·소리만 총5분으로 통합.


TASK_ID: mdf-bot / AGENT: OSCAR / 2026-10-20 UTC

Hello34를 구현한 전용 MCP(Model Context Protocol) 봇으로 실제 P4 서버에 접속했습니다. 1·2·3인 입장, 재접속·이탈·자연 전투·클릭 부활은 확인했습니다. **완주하지 못했으므로 P4 플레이 검증 완료가 아닙니다.** 제품 코드는 수정하지 않았습니다.

## 환경과 증거

- 코드: Dalmaru/.worktrees/mdf-bot, oscar/mdf-bot, 기준 a5aa5ff039ca16c2a8e03b25707cbe71ae9abb5d.
- 대상: .worktrees/p4-playtest/server, 127.0.0.1:25569, localhost:15432/oscar_p4_playtest. MC26.1.2 / Fabric0.19.5 / Dalmaru protocol34.
- Node24.18.0, mineflayer4.39.0, mineflayer-pathfinder2.4.5, MCP SDK1.32.1. 기존 검토된 integrations/minecraft-mcp 의존성을 재사용했습니다. 글로벌 MCP 설정은 변경하지 않았습니다.
- scenario.cjs → 실제 MCP SDK stdio Client → mcp.cjs → Mineflayer → 서버 순서입니다. 화면을 렌더링하거나 F6 키를 누르는 대신 동일 서버 요청을 전송합니다. 일반 `/party invite`, `/party accept` 외 콘솔/GM 명령은 사용하지 않습니다.
- 원본: tools/mdf-bot/evidence/ (Git 제외). 리뷰용 선별 원문·실행 결과·원본 SHA256: tools/mdf-bot/verification.json. 수정 전 결과·서버 로그는 evidence/pre-fix/에 보존했습니다. 패킷 파일은 고유 이름으로 evidence/에 남깁니다.
- 세션·DB 작업은 hive/locks/p3_full_regression.lock을 원자 확보하고 자신의 token일 때만 해제했습니다. 비밀번호는 환경으로만 전달했고 조회·파일 저장·우회하지 않았습니다.

## 수정 전(a5aa5ff) 가이드 7항목

부분 PASS는 해당 관찰만 뜻합니다. 미실행을 항목 전체 PASS로 합산하지 않습니다.

| 가이드 | 실제 확인 | 판정·남은 검증 | 증거 |
| --- | --- | --- | --- |
| 1 인원 배율 | 1/2/3인 READY→ACTIVE. 2인 철문수장 HP19,440/자세1,105 | 부분 PASS. 1/3인 보스·봉화 최대치, 일반 몹 피해, 이탈 후 배율 고정, 수련 미검증 | results-controls/solo/duo.json, duo HUD |
| 2 구간 | 정상 공격으로 일반 몹 처치, 2인 철문수장 등장까지 진행 | FAIL(1인 진행 정지), 2인 부분 진행. 문·지휘자 전체 순서/우회 방지/재생성 미검증 | solo/duo 패킷 |
| 3 화로 | 시작/취소 요청과 HUD codec·시나리오 구현 | 미실행. 철문수장 미처치로 미도달. 80틱·피격/기술 취소·동시 수·방치 피해 모두 플레이 PASS 아님 | 코드만 |
| 4 예고 | 보스와 전투했으나 영역·피해·30틱 계측 안 함 | 미검증. 가독성·소리·피할 여유는 봇불가 | 사람 체크리스트 |
| 5 자세 | 2인 철문수장 자세1,105→619 관찰 | 부분 관찰. 승룡격 단독18/중복 억제/벽225/붕괴·면역 미검증 | 마지막 HUD: 15340.029296875/19440/619/1105/NORMAL/0 |
| 6 파티·죽음 | 일반 명령 초대/수락, 3인 명단, 180초 내 재접속/서바이벌, 3명 개별 이탈/밖 복귀, 자연 사망·5초 후 클릭 부활 | 부분 PASS. F6 마을 초대/수락 FAIL. 준비 구간 투표 거절만 확인. 추방 성공/보스 거절/30·60초/180초 초과/자동 부활/전원 사망 판정 미검증 | results-controls.json, solo/duo 패킷 |
| 7 완주·보상 | 2인 철문수장 HP약15,340에서 C가 공략 밖으로 복귀하여 종료 | FAIL(봇 완주). 봉화·우편 수령·주간4번째 거절·정리/복구·수련 미실행 | results-duo.json error |

화면·HUD 배치·조작감·파티클 가독성은 봇불가입니다. MDF_P4_BOT_HUMAN_15MIN.md는 화면 항목만 다룹니다. 미실행 서버 판정을 화면 체크로 대체하지 않습니다.

## 실제 관찰과 문제 분류

### B01: 1인 부활 후 진행 정지 — 재현 후보와 코드 근거

00:58:21.474Z~01:01:39.119Z, P4BotB_1020, 초행1인. 자연 사망 후 clickTicks=0에서 정상 respawn을 요청했습니다. 첫 무리 처치 뒤 다음 무리가 나오지 않고 약180초 후 완주 없이 외부로 복귀했습니다. 앞선 soloattempt2에서도 같은 종료를 관찰했습니다. 기대는 부활 예산이 남은 1인 공략의 정상 진행입니다.

기준 RunRuntime.afterRespawn(267행)은 dead를 해제하지만 pausedAt은 해제하지 않습니다. pauseIfQuiet(465행)는 생존자가 없으면 pausedAt을 설정하고, 이미 pausedAt!=0이면 복구 판정 없이 반환합니다. tick(327~349행)은 휴면 중 진행을 건너뛰고 pauseExpired이면 close합니다. 재접속 경로에는 pausedAt 해제가 있습니다. **런 내부 pausedAt을 직접 계측하지 않았으므로 최종 원인은 제품 담당 리뷰가 필요합니다.** 서버를 수정하거나 재접속으로 우회 완주하지 않았습니다.

### B02: F6 마을 초대·수락 거절 — 경로 불일치

00:44:14Z 실행의 p4_request invite/accept 모두 `거절: 파티 명단은 아직 열리지 않았습니다.`를 반환했습니다. 일반 `/party` 경로는 성공하여 후속 검증에 사용했습니다. 명단 미개방이 의도인지 제품 담당 확인이 필요합니다. 대체 경로 성공을 F6 초대 PASS로 처리하지 않았습니다.

### B03: ACTIVE 문구 손상 — 실제 서버 문자열

여러 RunResponse.status가 `???? ??? ??????.`입니다. 같은 원본의 다른 한국어 응답은 정상입니다. 콘솔 표시를 추정한 것이 아니라 디코딩된 서버 문자열입니다. ACTIVE 판정과 문구 품질을 구분합니다.

### R01: 체력 변환 상한 — 정적 검토만

CombatUnits.maximumHealth는 RPG HP/20>1,024이면 예외입니다. 3인 철문수장35,100→1,755, 2인 봉화25,920→1,296은 상한 초과 위험입니다(RunRuntime.spawnBoss). 해당 소환까지 도달하지 못했으므로 실재현 결함으로 보고하지 않습니다.

### 봇·fixture 한계

- A: 실제 story.dawn 상호작용·이야기 보상100XP는 completed 영수증으로 확인했습니다. 이후 정상 보행이 (70.7,62.58,-21.65)에서90초 타임아웃되어 전직 마을/시험/전직 미완료입니다. 봇 보행 한계이며 P2 서버 결함으로 단정하지 않습니다.
- B/C 첫 장비 fixture는 양손검과 starter.slot.1 보조칸을 함께 남겨 정상 기술 사용이 충돌했습니다. **fixture 오류**이며 보조칸 물건을 삭제하지 않고 INVENTORY로 해제했습니다. 현재 generator에는 이 처리가 포함됩니다.
- 초기 slot0/스탯 다점 요청/UUID 형식/영수증 상태 오해/MCP 환경 전달/보행·전투 Vec3 오류는 봇에서 수정했습니다. 초기 실패 로그는 보존하며 PASS로 합산하지 않습니다.
- 최신 duo는 자연 전투에서 부활 예산을 소진했고 보스를 처치하지 못했습니다. 파티클 위험 영역 해석·회피 AI는 구현하지 않았습니다. 난이도 자체가 불가능하다는 증거는 아닙니다.

## 백업과 승인 fixture

00:21:06.720064Z, 첫 DB 접속 pg_dump 인증 성공. 전체 oscar_p4_playtest를 백업하고 pg_restore --list로 검증했습니다.

파일: Dalmaru/.worktrees/mdf-bot/tools/mdf-bot/evidence/pre-bot.dump (125,621 bytes)

SHA256: `486c4c2a2cdb6ebed7d1b38cc9990c460ca076f4584b8febe6e1de9dcf900964`

| 봇 | character UUID | 준비 |
| --- | --- | --- |
| P4BotA_1020 | 4734da4f-75e8-492d-96e2-2fca02f5da1e | 신규 생성·Lv15·정상 스탯·실제 이야기, 전직 미완료 |
| P4BotB_1020 | 496385aa-5998-4e96-af2d-6d817805a9ac | 신규 생성·Lv15·B/C 선행 flag/장비 fixture·정상 전사/기술 선택 |
| P4BotC_1020 | d3ea745b-fa3c-4618-841b-6f01ec67197f | B와 동일 |

Lv1 능력치0에서 레벨14회×5=70 미배분점·XP0을 준비했습니다. 힘35/활력35는 invest_stat amount=1 정상 요청입니다. god 6cb418에 따라 A 보행 차단 후 B/C에만 pilot-2의 village_visit(COMPLETED0), trial(COMPLETED200), story.four_paths(REWARDED300)를 합성했습니다. **이 flag는 실제 P2 PASS 증거가 아닙니다.** 장비는 pilot.json의 Lv15 양손검·중갑4·장신구3이며 임의 스탯을 더하지 않았습니다. 직업 row·기술점·rank/슬롯은 정상 요청으로 생성했습니다.

before/after-profession-fixture 및 before/after-twohand-fix의 profiles/quest_progress/professions/equipment 비교에서 A 불변을 확인했습니다. 기존 캐릭터·다른 DB·완주 기록은 수정하지 않았습니다. Lv20/수련용 완주 조건을 만들지 않았습니다. 백업 복원은 실행하지 않았습니다. 아래 SQL 부록은 실제 실행 기록이며 재실행 지시가 아닙니다.

## 코드·검사·종료

- codec.cjs, bot.cjs, mcp.cjs, scenario.cjs, session.py, dependencies.cjs, package/lockfile, fixtures/, Node2개·Python1개 검사 파일을 제공합니다.
- Hello34·생성/선택·전직/기술·파티·입장/READY·화로·공격/방어/회피·부활·투표/이탈·재접속·우편 요청 구현. 실제 통과는 위 표로 한정합니다.
- 초기 오프라인 검사: Node14 PASS, Python3 PASS. 실제 MCP 초기화/목록/관찰 시 게임 접속 없음, 금지 계정/타인 파티 대상/조기 부활 거절, wire UUID2종·응답 상관관계·정상 점당 투자를 검사했습니다.
- 제품 코드 변경이 없어 서버 전체 빌드/회귀는 재실행하지 않았습니다. controls/solo/duo 실행 전체는 FAIL입니다. enroll은 이전 생성 코드라 최상위 outcome이 없으며 개별6건 PASS입니다.
- 우편 요청은 nonzero eventId와 pending_recovery/completed를 기다립니다. 완주하지 못했으므로 실제 우편 수령과 DB 확정 검증은 미실행입니다.
- 수정 전 마지막 duo 서버 PID16548 exit0, 시나리오 PID30980 exit1, MCP PID27996 종료. stop으로 저장 후 종료했습니다. 01:10:56.8948285Z에 봇 경로 node/python/java 프로세스0·25569 리스너0을 확인했습니다. 이후 토비의 회귀 잠금은 건드리지 않았습니다.
- 이상의 실행은 수정 전 기록입니다. B01 후속 수정·재시험과 최종 상태는 아래 절을 따릅니다.

## 수정 후(5194c59) 재시험

사람/god 7cbd70 지시로 별도 detached Dalmaru/.worktrees/p4fix-build를 만들고 5194c59를 `gradlew.bat build -x test --no-daemon`으로 빌드했습니다(BUILD SUCCESSFUL). Toby 작업트리는 변경하지 않았습니다. 해당 수정의 전체 회귀·Pam PASS는 god 통보이며 Oscar가 재실행한 검사는 아닙니다.

서버 mods/dalmaru-0.1.0.jar만 교체했습니다. SHA256: `d311e0bfafd9038d1431556b4a03c03c93e225d2d3d9026e3744ae29500e8fc9`. 이전 JAR(`fab1831059dd5e6300b8595b4db29987e6ce94c9e44231817c0f1309dc98ddae`)와 실행 로그는 evidence/pre-fix에 보존했습니다. properties/online-mode/운영/클라이언트 JAR/비밀값은 변경하지 않았습니다.

| 항목 | 수정 후 관찰 | 판정 |
| --- | --- | --- |
| 솔로 휴면 해제 | 양손검 및 검·방패 두 실행 모두 자연 사망→5초 후 정상 클릭 부활→다음 무리→철문수장 등장 | **재시험 PASS**. 수정 전 첫 무리 뒤 정지는 재현되지 않음. 완주 PASS와 구분 |
| 인원/보스 | 1인 철문수장 HP10800/자세650. 2/3인 READY/ACTIVE도 재확인 | 해당 값 PASS. 수정본 2인 런은 보스 미도달. 3인 보스/봉화/수련 미검증 |
| 자세 | 검·방패 솔로에서 NORMAL→COLLAPSED(80틱)→IMMUNE(300틱)→NORMAL. 두 번째 붕괴 01:24:04.359Z→면역 01:24:08.356Z | 전환과 약4초 붕괴 관찰 PASS. 단독 기술18/중복타/벽225/×1.3 독립 계측은 미검증. 첫 전환 벽시계 시간에는 사망 휴면이 포함됨 |
| 파티/사망 | 3인 재접속/서바이벌 복구 재확인. 2인·3인에서 전원 쓰러짐 뒤 남은 부활 수가 있어도 실패·외부 복귀 | 관찰 PASS. 추방 성공은 아래 시나리오가 첫 무리에서 막혀 미검증 |
| 화로/예고 | 철문수장 처치 실패. 패턴 영역 계측 안 함 | 계속 미검증. 화면 가독성은 봇불가 |
| 완주/우편 | 양손검 솔로, 검·방패 솔로, 검·방패2인 모두 완주 실패 | FAIL(봇 시나리오). 보상 수령/수련/주간4번째 제한 미실행 |

실행별 기록:

- `post-fix-twohand/results-solo.json`, 01:16:48~01:18:38Z: 부활 후 다음 무리·철문수장 확인, 마지막 보스9714/10800, 완주 실패. 입장 체력1.4225(엔진 단위)인 실행입니다.
- `results-solo.json`, 01:21:38~01:24:22Z: 검·방패, 입장 체력22.3333, 5회 클릭 부활과 6회 자연 사망, 철문수장 마지막9153.0011/10800. 무리 진행·붕괴·면역 관찰 후 완주 실패.
- `results-duo.json`, 01:24:56~01:25:47Z: 검·방패2인, 남은 부활5인 사망자가 있는 상태에서 다른 사람도 쓰러져 전체 실패. 철문수장 미도달.
- `results-votes.json`, 01:26:37~01:28:52Z: 3인 READY/ACTIVE·재접속·준비 구간 투표 거절까지 통과. 첫 무리 중 서버가 부활을 비활성화(remaining2, failed=true)하여 중단. OPEN/REMOVED 정족수 경로는 **실행되지 않음**. 원본 오류명 `revival exhausted before vote phase`는 봇의 과도한 해석이므로 이후 코드는 `server disabled revival`로 바로잡았습니다.

회복·전투 한계: 식량17인 기록이 있으며 체력·식량을 인위적으로 회복하지 않았습니다. 정상 회복 경로를 확보하지 못한 입장 조건과 제한적인 방어/회피 AI가 결과에 영향을 줍니다. 여러 실행의 실패만으로 사람이 정상 완주할 수 없다고 결론내리지 않습니다. 자동 파티클 영역 회피는 미구현입니다. 반복 시도는 중단했습니다.

추가 관찰 B04: 2/3인 전원 사망 실패에서 부활 예산5/2가 남았는데 채팅은 `부활 횟수를 모두 사용해 폐봉수대 공략에 실패했습니다.`입니다. 전원 사망 실패 판정 자체와 실패 사유 문구를 구분해야 합니다. B02/F6 마을 초대 거절 및 B03/ACTIVE 문구 손상도 수정본에서 재현됩니다. 보스 체력 상한 R01은 여전히 정적 후보이며 실재현하지 않았습니다.

### 검·방패 fixture와 봇 교정

기존 승인 Lv15 정상 장비 범위에서 B/C의 주무기를 `pilot.weapon.sword_shield.15`, 보조칸을 `pilot.offhand.shield.15`로 변경했습니다. 카탈로그에서 WARRIOR·방패 호환을 확인했고 임의 스탯/강화/제련을 더하지 않았습니다. SQL은 기존 두 캐릭터의 fixture 장비 행만 재사용합니다. before/after-shield-fixture 비교에서 A의 장비와 모든 봇의 profile/quest/profession 불변을 확인했습니다.

첫 SQL은 직업 컬럼을 profession으로 잘못 참조해 트랜잭션이 중단됐으며 변경 없이 롤백됐습니다. CharacterRepository의 실제 base_job 컬럼으로 교정한 뒤 성공했습니다. 그 다음 입장 전 `invalid state: undefined`는 보행의 선택적 충돌 플래그가 undefined로 전달된 **봇 오류**였습니다. 점프 입력을 boolean으로 고치고 해당 재현 검사를 추가했습니다. 두 실패 모두 제품 결함으로 집계하지 않습니다. 초기 보조칸 오류와 함께 원본 증거를 보존했습니다.

최종 오프라인 검사: **Node15 PASS / Python4 PASS**, scenario 문법 검사 PASS. fixture 감사가 A/프로필 변경을 거절하는 검사와 충돌 플래그 누락 보행 검사를 추가했습니다. 서버 전체 회귀는 반복하지 않았습니다.

최종 votes 서버 PID30444 exit0, 시나리오 PID31340 exit1, MCP PID30384 종료. 직접 띄운 서버/봇은 모두 종료했고 01:30:10.4365442Z에 봇 경로 node/python/java 프로세스0·25569 리스너0을 확인했습니다. 테스트 DB는 백업과 새 봇을 남긴 상태이며 임의 복원하지 않았습니다.

최종 상태는 **PARTIAL**입니다. god를 통해 Pam에 봇·fixture 안전성·판정 정확성 리뷰를 요청합니다. 다음에는 정상 회복 준비와 전투 전략을 먼저 정한 뒤 추방 성공·화로·완주·우편·수련을 검증해야 합니다. 서버 제품 코드는 Oscar가 변경하지 않았고 push도 하지 않았습니다.

## 실행 SQL 부록

### ABC_LEVEL15.sql

```sql
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE bot_fixture(character_id uuid,account_id uuid,name text) ON COMMIT DROP;
INSERT INTO bot_fixture VALUES ('4734da4f-75e8-492d-96e2-2fca02f5da1e'::uuid,'0de8f65f-ae91-3a5d-8b67-97b5f6f9df68'::uuid,'P4BotA_1020'),('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid,'23be32ff-184a-37c9-ab25-3c68b7e7abb8'::uuid,'P4BotB_1020'),('d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid,'400b08dd-2fe8-32cb-be0b-f9a57dfb7d79'::uuid,'P4BotC_1020');
DO $$ BEGIN
 IF current_database() <> 'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM bot_fixture b JOIN dalmaru.characters c USING(character_id,account_id)
 JOIN dalmaru.accounts a USING(account_id) JOIN dalmaru.character_profiles p USING(character_id)
 WHERE c.display_name=b.name AND c.slot=1 AND c.created_at >= '2026-10-20T00:21:06.720064+00:00'::timestamptz
 AND a.created_at >= '2026-10-20T00:21:06.720064+00:00'::timestamptz AND p.level=1 AND p.experience=0
 AND p.unspent_stat_points=0 AND p.strength+p.dexterity+p.arcana+p.vitality+p.spirit=0
 AND (SELECT count(*) FROM dalmaru.characters s WHERE s.account_id=b.account_id)=1) <> 3
 THEN RAISE EXCEPTION 'Fixture may only change the three fresh Lv1 characters'; END IF;
END $$;
UPDATE dalmaru.character_profiles p SET level=15,experience=0,unspent_stat_points=70
FROM bot_fixture b WHERE b.character_id=p.character_id;
-- Same placeholder equipment rule as EquipmentRepository.listOrCreate. No invented stats.
INSERT INTO dalmaru.character_equipment(equipment_id,character_id,slot_id,item_id,required_level,bound)
SELECT gen_random_uuid(),b.character_id,s,'starter.slot.'||s,1,TRUE
FROM bot_fixture b CROSS JOIN generate_series(0,8) s
ON CONFLICT(character_id,slot_id) DO NOTHING;
COMMIT;
```

### BC_PROFESSION_FALLBACK.sql

```sql
-- god 6cb418: A actual route blocked; synthetic gate evidence for B/C only.
-- CharacterRepository.professionGateFlags/pilot-2 + ContentCatalog equipment IDs.
-- This is not evidence that B/C completed P2 gameplay. No A/clear/reward rows changed.
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE target_bots(character_id uuid) ON COMMIT DROP;
INSERT INTO target_bots VALUES ('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid),('d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid);
DO $$ BEGIN
 IF current_database()<>'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_profiles p USING(character_id)
 WHERE p.level=15 AND p.strength=35 AND p.vitality=35 AND p.unspent_stat_points=0
 AND NOT EXISTS(SELECT 1 FROM dalmaru.character_professions j WHERE j.character_id=b.character_id))<>2
 THEN RAISE EXCEPTION 'Only the two unprofessioned Lv15 bot fixtures are allowed'; END IF;
END $$;
INSERT INTO dalmaru.character_quest_progress(character_id,quest_id,content_version,state,progress_count,claimed_at)
SELECT b.character_id,f.id,'pilot-2',f.state,f.progress,CASE WHEN f.state='REWARDED' THEN CURRENT_TIMESTAMP ELSE NULL END
FROM target_bots b CROSS JOIN (VALUES
 ('profession.warrior.village_visit','COMPLETED',0),
 ('profession.warrior.trial','COMPLETED',200),
 ('story.four_paths','REWARDED',300)) f(id,state,progress)
ON CONFLICT DO NOTHING;
UPDATE dalmaru.character_equipment e SET item_id=g.item,required_level=g.level,profession=g.profession
FROM target_bots b CROSS JOIN (VALUES (0,'pilot.weapon.two_handed_sword.15',15,'WARRIOR'),(2,'pilot.armor.heavy.head.15',15,''),(3,'pilot.armor.heavy.body.15',15,''),(4,'pilot.armor.heavy.arms.15',15,''),(5,'pilot.armor.heavy.feet.15',15,''),(6,'pilot.accessory.neck.15',15,''),(7,'pilot.accessory.ring.15',15,''),(8,'pilot.accessory.charm.15',15,'')) g(slot,item,level,profession)
WHERE e.character_id=b.character_id AND e.location='EQUIPPED' AND e.slot_id=g.slot
 AND e.item_id LIKE 'starter.slot.%' AND e.enhancement=0 AND e.refinement_grade=0;
DO $$ BEGIN
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND e.required_level=15)<>16
 THEN RAISE EXCEPTION 'Expected eight ordinary Lv15 equipment pieces per bot'; END IF;
END $$;
COMMIT;
```

### BC_TWO_HAND_OFFHAND.sql

```sql
-- Correct the bot fixture, not the server. Preserve offhand items in inventory.
BEGIN;
DO $$ BEGIN IF current_database()<>'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
UPDATE dalmaru.character_equipment e SET location='INVENTORY',slot_id=NULL
WHERE e.character_id IN ('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid,'d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid) AND e.location='EQUIPPED' AND e.slot_id=1 AND e.item_id='starter.slot.1'
AND EXISTS(SELECT 1 FROM dalmaru.character_equipment w WHERE w.character_id=e.character_id AND w.location='EQUIPPED' AND w.slot_id=0 AND w.item_id='pilot.weapon.two_handed_sword.15');
COMMIT;
```

### BC_SWORD_SHIELD.sql

```sql
-- Approved Lv15 catalog equipment only; reuse the two bot-owned fixture items.
BEGIN;
SET LOCAL lock_timeout='2s'; SET LOCAL statement_timeout='5s';
CREATE TEMP TABLE target_bots(character_id uuid) ON COMMIT DROP;
INSERT INTO target_bots VALUES ('496385aa-5998-4e96-af2d-6d817805a9ac'::uuid),('d3ea745b-fa3c-4618-841b-6f01ec67197f'::uuid);
DO $$ BEGIN
 IF current_database()<>'oscar_p4_playtest' THEN RAISE EXCEPTION 'Wrong database'; END IF;
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_profiles p USING(character_id)
 JOIN dalmaru.character_professions j USING(character_id) WHERE p.level=15 AND j.base_job='WARRIOR')<>2
 OR (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND e.slot_id=0 AND e.item_id='pilot.weapon.two_handed_sword.15' AND e.enhancement=0 AND e.refinement_grade=0)<>2
 OR (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='INVENTORY' AND e.item_id='starter.slot.1' AND e.enhancement=0 AND e.refinement_grade=0)<>2
 THEN RAISE EXCEPTION 'Only the two expected warrior fixtures may change'; END IF;
END $$;
UPDATE dalmaru.character_equipment e SET item_id='pilot.weapon.sword_shield.15'
FROM target_bots b WHERE e.character_id=b.character_id AND e.location='EQUIPPED' AND e.slot_id=0 AND e.item_id='pilot.weapon.two_handed_sword.15';
UPDATE dalmaru.character_equipment e SET item_id='pilot.offhand.shield.15',required_level=15,profession='',location='EQUIPPED',slot_id=1
FROM target_bots b WHERE e.character_id=b.character_id AND e.location='INVENTORY' AND e.item_id='starter.slot.1';
DO $$ BEGIN
 IF (SELECT count(*) FROM target_bots b JOIN dalmaru.character_equipment e USING(character_id)
 WHERE e.location='EQUIPPED' AND ((e.slot_id=0 AND e.item_id='pilot.weapon.sword_shield.15') OR (e.slot_id=1 AND e.item_id='pilot.offhand.shield.15')))<>4
 THEN RAISE EXCEPTION 'Expected two normal sword/shield pairs'; END IF;
END $$;
COMMIT;
```


## MDF-23 최종 잔여 검증 — 2026-10-20 07:47Z

서버 BE790E51, protocol34, 25569/oscar_p4_playtest. 복제 추방 시험만 25571/oscar_p4_playtest_b. 기존 fixture를 유지했고 제품/JAR/DB 행 직접 수정, GM, 강제 회복·처치·순간이동은 사용하지 않았습니다.

| 남은 항목 / 화면 경로 | 결과 | 근거 |
|---|---|---|
| 솔로 F6 → 원혼봉수장 → 완주 | PASS | 런 `4f8f573e-a469-418e-b0dc-26c3049dfe47`, 06:56:53Z 시작, 07:39:09Z DB COMPLETED. 45분 상한 이내 |
| 완주 → 우편 수령 | PASS | 핵 `7d5fc7d1-4f85-4ac1-b445-6128036c1b0c` 07:39:10Z claimed_at; Lv15 장비 상자 `f497d8a9-f1c5-47aa-91f6-96dd4b0fde8b` 07:47:00Z claimed_at. 정상 operation_receipt와 DB 저장 확인 |
| 3인 철문수장 처치 → F6 추방 제안 → 찬성 | PASS | focus-votes-r3, 30,225 HP 처치 후 OPEN, REMOVED. Java/client exit0 |
| MDF-12: 솔로 우회 없는 완주 | PASS | 승인된 Lv15 fixture 1명, 정상 이동·공격·기술·부활·재접속으로 동일 런 완주. 진행/완주 SQL·GM 없음 |

증거 루트: `tools/mdf-bot/evidence/combat-2026-10-20T06-25-22.703119+00-00/`.
`focus-solo-final/results-resume-solo.json`, `continuity-summary.json`, `guide-checks/results-guide-checks.json`, `focus-votes-r3/results-focus-votes.json` 및 각 packets/console/server 로그를 함께 보십시오.

솔로는 봇 교체·철창 이동 디버깅을 포함해 42분 16초, 사망 5회, 접속 9회입니다. 최종 보스는 07:30:04~07:39:09Z 약 9분 5초입니다. 예고 관측/이동 시도 248회는 무피격 성공 횟수가 아닙니다. 이 결과로 사람의 전투 시간이나 난이도 목표 달성을 주장하지 않습니다. 3인은 무전직 A가 입구 모서리에 대기하고 전사 B/C가 전투한 명단이므로 동일 화력 전사 3인 밸런스 검증이 아닙니다. 3인 전체 완주는 이번 잔여 요청 범위가 아닙니다.

봇 변경: 서버 예고 입자 경계 회피, 안전할 때 공격 지속, 실제 음식만 섭취, 서버 쿨다운/기력 기반 기술 사용, 45분 제한, 철창에 걸린 목표는 열린 중앙 통로로 접근. 강제 부활·서버 우회는 없습니다. 기존 제어기를 바꾸기 위해 자체 감독/정리 Python만 일시 정지했으며 최종적으로 모두 재개·종료했습니다. 최종 제어기 exit0; 원래 런 소유자의 client_exit1은 의도적인 제어기 교체 기록이므로 최종 결과와 구별합니다. 25569/25571 리스너 및 자체 Java/Node/정지 부모가 남지 않았음을 확인했습니다.

화면·소리만 남긴 사람 확인은 `hive/research/MDF_P4_HUMAN_5MIN.md`의 총 5분입니다. P1/P2 미검증 게임 흐름은 그 문서로 넘기지 않았습니다.
