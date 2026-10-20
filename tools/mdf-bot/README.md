## 2026-10-20 최종 결과
P4 잔여 솔로 완주·보상 우편2개 수령·3인 철문수장 후 추방은 PASS입니다. 과거 PARTIAL 절은 당시 결과입니다. 최신 근거는 PLAYTEST_RESULT.md의 최종 절과 P1P2_PLAYTEST_RESULT.md를 보십시오. P1/P2 전체는 PARTIAL이며 미실행 양성 경로를 별도로 기록했습니다.

`session.py p1p2`는 새 가이드 캐릭터 시험입니다. 이미 소모한 무료권/완료한 이야기를 초기화하는 재실행 도구가 아닙니다. `guide-checks`는 잔액0 거절·역참 목록·resume.json에 기록한 완료 런의 남은 우편만 확인합니다. 이 모드는 기존 fixture/백업을 사용하며 DB를 변경하는 fixture 단계를 실행하지 않습니다.

# P4 전용 MCP 테스트 봇

## MDF-23 추가 검증

- 기본 인스턴스는 25569/oscar_p4_playtest입니다. 승인된 복제는 25571/oscar_p4_playtest_b 및 p4-playtest-b/server만 사용합니다. 25570은 Grok P3 전용이므로 거절합니다. server.properties/online-mode는 수정하지 않습니다.
- parallel.py는 먼저 pg_dump를 보존하고 복제 DB/월드를 만든다. 기존 복제 DB/디렉터리가 있으면 덮어쓰지 않는다. 증거는 evidence/combat-<UTC>/에 분리된다. 생성한 정확한 Java/Node handle만 정리하며 taskkill /T는 사용하지 않는다.
- session.py focus-solo는 솔로 완주·우편, focus-votes는 3인 철문수장 뒤 OPEN/REMOVED까지만 검증한다. 통과한 시나리오는 재실행하지 않는다. 시험별 MDF_BOT_PORT/DATABASE/SERVER/EVIDENCE를 일치시키며 허용 조합 이외에는 중단한다.
- p1p2 모드는 A 계정의 새 P4BotA_1020_P2 슬롯에만 생성/스탯/초기화/생명주기 검사를 하며 기존 전투 fixture를 보존한다. guide_audit.py는 이 캐릭터의 소유권을 확인한 SELECT 전용 증거 조회다.
- 예고는 실제 서버 입자 외곽선을 읽는다. 위험 영역을 피한 뒤 안전한 위치에서는 계속 공격한다. 인벤토리에 실제 음식이 있을 때만 정상 consume을 사용하며 supply.recovery의 미구현 사용 API를 새로 만들지 않는다.

기준 `a5aa5ff` / Dalmaru 프로토콜 34. 제품 코드와 기존 tools/autoplay를 변경하지 않습니다.
임의 서버·임의 계정·콘솔 명령·raw packet 입력은 제공하지 않습니다.

## 연결 범위

- `127.0.0.1:25569`만 연결합니다. 새 계정은 `P4BotA_1020`, `P4BotB_1020`, `P4BotC_1020`뿐입니다.
- 서버는 형제 경로 `.worktrees/p4-playtest/server`, DB는 `localhost:15432/oscar_p4_playtest`만 사용합니다.
- `session.py`는 기존 server.properties를 읽어 포트·인증 모드를 검사합니다. 변경하지 않습니다.
- 비밀번호는 현재 프로세스의 DALMARU_DB_PASSWORD만 사용합니다. 인증 실패 시 재시도/조회/우회하지 않습니다.
- DB 작업 및 전체 플레이 세션은 기존 hive/locks/p3_full_regression.lock을 독점합니다. 다른 잠금은 지우지 않습니다.

## 실행

작업 위치는 tools/mdf-bot입니다. Node 24/Python 3.12/Java 및 기존 PostgreSQL 18 클라이언트가 필요합니다.
의존성은 기존 검토된 minecraft-mcp 설치를 재사용할 수 있습니다.

```powershell
$env:MDF_BOT_DEPENDENCIES = '<기존 integrations/minecraft-mcp 경로>'
node --test codec.test.cjs mcp.test.cjs
python -m unittest test_session.py
```

다른 머신에서는 이 폴더에서 `npm ci --ignore-scripts`로 lockfile의 고정 버전을 설치할 수 있습니다.
MCP 서버 단독 실행은 `node mcp.cjs`입니다. 시작만으로 게임에 접속하지 않습니다.
`dalmaru_bot_action`과 `dalmaru_bot_observe` 두 도구를 제공합니다.
글로벌 MCP/에이전트 설정은 이 도구에서 수정하지 않습니다.

앱 재시작으로 DB 비밀번호 갱신을 확인한 뒤, **아래 순서를 한 번씩** 진행합니다.

```powershell
python session.py backup
python session.py enroll
python session.py fixture
python session.py profession
# A 실제 경로 차단 후 god 승인 B/C fallback:
python session.py profession-fixture
python session.py controls
python session.py solo
python session.py duo
```

`backup`은 pg_dump custom archive와 SHA256/시각을 evidence/에 기록하고 pg_restore --list로 확인합니다.
백업이 이미 있으면 덮어쓰지 않습니다. 백업 전 DB 접속·게임 접속은 하지 않습니다.
`enroll`은 MCP로 새 캐릭터를 생성·선택하고 character UUID를 기록합니다. 기존 캐릭터가 있으면 중단합니다.
`fixture`는 백업 이후 생성된 해당 계정·캐릭터 3개, 레벨1/경험치0/미배분0/능력치0만 허용합니다.
레벨1→15의 정상 공식 `(15-1)*5=70` 미배분점을 설정하고 9칸 기본 placeholder 장비만 보장합니다.
완주·보상·파티 데이터는 fixture로 만들지 않습니다. 기본 장비에는 임의 전투 수치를 더하지 않습니다.
`controls`는 정상 단일 투자 요청을 사용합니다. `profession`은 A의 실제 이야기·마을 보행을 시도합니다. `profession-fixture`는 A 차단 증거가 있을 때 B/C만 준비하며 직업·기술은 정상 요청으로 선택합니다.
현재 작업 폴더는 초기 준비 완료 상태입니다. backup/enroll/fixture/fallback을 반복하지 않습니다. 원본 SQL과 보조칸 교정 SQL은 fixtures/에 보존합니다.

## MCP 기능

`dalmaru_bot_action` 인자: `bot`(위 계정), `action`, `args` 배열.

| action | args / 동작 |
| --- | --- |
| connect / disconnect | Hello34 및 선택 준비 상태까지 확인 / 연결 종료 |
| list / enroll / select | 목록 / 신규 생성·선택 / character UUID 선택 |
| configureStats / configureWarrior | 승인 Lv15 fixture만 정상 단건 투자 / 선행조건을 갖춘 전사·횡참·승룡격·장착 |
| partyInvite / partyAccept | 상대 봇 이름 / 대기 파티의 일반 명령 경로 |
| p4 | party_menu, invite, accept, kick_vote, kick_yes, kick_no, leave와 JSON body |
| enter / ready | FIRST_STEP 또는 TRAINING / 서버가 준 준비 UUID로 READY |
| brazier | start_brazier + 정수 블록좌표 또는 cancel_brazier |
| town / move / fight / stop | 마을 보행·호수에서 일반 수영 입력 / 걷기만(256블록 이내), 블록 변경 없음 / 실제 근접 공격 / 중단 |
| skill / revive | 장착 슬롯1~5 / 서버가 보낸 5초 클릭 대기 종료 후 바닐라 부활 |
| claimMail | 자기 활성 캐릭터 문맥으로 event UUID 수령, pending_recovery/completed/rejected 수신 |

MCP observe는 위치·체력·모드 응답·수신 이벤트를 반환합니다. 화면·HUD를 렌더링하지 않습니다.
requestId가 맞는 응답만 인정합니다. 수락(accepted) 접수증은 수령 완료로 취급하지 않습니다.
기존 ClientRequestState와 동일하게 nonzero eventId의 pending_recovery/completed를 DB 확정 결과로 읽고, 우편 수령은 별도 DB 조회로 검증해야 합니다.

## 증거·종료·제한

- evidence/packets-*.jsonl: 봇 이름·UTC·요청 hex·해석한 서버 응답. 비밀번호는 기록하지 않습니다.
- enrollment.json, backup.json, fixture.json, results-*.json, processes-*.json, server-*.log.
- session.py가 직접 띄운 서버만 stop으로 종료합니다. 이미 25569가 사용 중이면 중단합니다.
- 서버 버그는 고치지 않습니다. 봇 이동/공격 실패와 제품 실패를 구별해 결과 문서에 적습니다.
- 기본 시나리오는 3인 첫 진입·재접속·전투·화로·완주·우편입니다. 추방/탈퇴와 별도 인원/수련/180초 초과 등은 MCP 개별 동작으로 추가 검증해야 합니다.
- DB 백업을 되돌리는 명령은 자동 실행하지 않습니다. 복구는 별도 승인 후 진행해야 합니다.
- 봇은 파티클/소리를 패킷으로 받더라도 가독성·화면 배치·조작감은 판단하지 못합니다.

## 이번 결과

**PARTIAL**: 1/2/3인 입장·재접속·이탈·자연 사망/클릭 부활·2인 철문수장 최대 체력/자세를 확인했습니다. 완주는 실패했고 화로·최종 보스·완주 우편은 미검증입니다. [PLAYTEST_RESULT.md](PLAYTEST_RESULT.md)와 [verification.json](verification.json)을 확인하십시오.

## 5194c59 재시험

새 detached `.worktrees/p4fix-build`에서 빌드한 5194c59 JAR로 재시험했습니다. 솔로 부활 후 다음 무리·철문수장 진행은 PASS이고, 완주·화로·우편은 여전히 미검증/실패입니다. 검·방패 전환은 기존 승인 Lv15 정상 장비 범위에서 B/C만 적용했으며 SQL/불변 비교를 보존했습니다.

초기 준비를 반복하지 마십시오. 이미 준비한 이 폴더에서의 재시험은 `python session.py solo`, `duo`, `votes`입니다. `shield-fixture`는 초기 B/C 양손검 fixture를 검·방패로 한 번만 전환하는 단계이며 적용 후 재실행을 거절합니다. 전환의 프로필/A 불변 감사와 보행 입력 boolean 검사도 포함했습니다.

검사: Node15/Python4 PASS, 시나리오 문법 PASS. 최신 플레이 전체 결과는 FAIL입니다. `verification.json`의 `post_fix`와 보고서의 수정 전/후를 구분해 읽으십시오. 게임 화면 확인은 [HUMAN_15MIN.md](HUMAN_15MIN.md)를 사용합니다.
