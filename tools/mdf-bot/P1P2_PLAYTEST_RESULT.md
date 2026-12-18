# P1/P2 봇 플레이 검증 — 2026-10-20

판정: **PARTIAL**. 사람에게 게임 흐름을 대신 검증해 달라고 넘기지 않았습니다. 아래 BLOCKED는 후속 봇 검증이 필요한 항목이며 화면 항목이 아닙니다.

기준: bot-run/oscar/mdf-bot-combat, BE790E51, protocol34, 25569/oscar_p4_playtest만 사용. 새 캐릭터 `P4BotA_1020_P2` / `c209d6d3-1e47-4737-866f-0ba003d5aec9`는 정상 생성했고 Lv1→2만 실제 이야기로 진행했습니다. 전사 B는 기존 fixture를 유지하고 정상 기술 습득 API만 사용했습니다. DB 검증은 SELECT뿐입니다.

증거 루트 `tools/mdf-bot/evidence/combat-2026-10-20T06-25-22.703119+00-00/`: `guide-p1p2-r2/results-p1p2.json`, `guide-before.json`, `guide-after.json`, packets; `guide-checks/results-guide-checks.json`; P4 완주는 `focus-solo-final/continuity-summary.json`.

| 가이드 항목 / 게임 화면 경로 | 판정 | 실제 범위와 근거 |
|---|---|---|
| P1 기술 습득 / J → 기술 | PASS | B 횡참 1→5, 기술점 9→5, 여섯 번째 rejected. 정상 API |
| P1 스탯 / J → +1 | PASS | 새 캐릭터 재주 +1, 미배분 5→4, 원본 영수증 |
| P1 초기화 / J | PASS | 무료 후 재주0·점수5·무료권false; 유료20전 후 잔액0; 다음 요청 rejected |
| P1 직업 / J 전직 | BLOCKED | 새 캐릭터 Lv2 전직 거절은 확인. 실제 마을 방문→시험→전직 양성 경로 미완료 |
| P1 장비 구성 / E | BLOCKED | P4 B/C 검·방패 사용은 확인했으나 4무기 구성 전환 전체 미실행 |
| P1 장비 이동 / E | BLOCKED | 새 캐릭터 기본 장비 1개는 조회. 슬롯 이동 양성·복구 미실행 |
| P1 정련 / E 정련 | BLOCKED | 재료/잔액 부족의 정상 rejected 영수증만 확인. 성공·실패 누적 수치 미검증 |
| P1 계승 / E 계승 | BLOCKED | 같은 장비 ID 두 개 지정 rejected만 확인. 다른 두 장비 양성 계승 미검증 |
| P1 퀘스트 수락 / U 의뢰 | PASS(수락) | 동일 의뢰 2회 created=true/false, 저장 행1개. 3킬·XP100 지급은 미검증 |
| P1 10초 접속 유지 / F6 → 재접속 | BLOCKED | P4 정상 재접속 연속성은 확인했지만 정확한 10초 전/후 잔류 몸 비교는 이번 시험에서 미실행 |
| P1 무인 전멸 / 모두 접속 종료 | BLOCKED | 이번 잔여 시나리오에서 일부러 무인 전멸시키지 않음 |
| P1 재접속 복구 / K → 동일 캐릭터 | PASS(런) | P4 같은 런 9개 연결·완주, 새 캐릭터 시작 물품 재접속 중복 없음. 각 스탯 요청 중 끊기기 조합은 미검증 |
| P1 운영자 조정 | 범위 제외 | GM 명령 금지. 운영자 수치 변경 시험은 실행하지 않음 |
| P1 런 입장 재시도 / F6 | BLOCKED | 입장·READY·완주는 P4 증거. 동일 요청 재전송의 이중 차감 비교 미실행 |
| P1 통합 화면 항목 | 봇불가 | 잘림·소리·조작감은 HUMAN_5MIN으로 통합 |
| P1 던전 사망 5초·15초 | PASS(클릭)/BLOCKED(자동) | 자연 사망 뒤 clickTicks0에서 정상 부활. 15초 자동 부활 분기는 별도 미실행 |
| P1 끊긴 사망 화면 | BLOCKED | 죽은 상태 접속 종료 후 화면 복구 분기 미실행 |
| P1 필드 사망 | BLOCKED | 새 캐릭터 필드 사망·안전 복귀 미실행 |
| P2 시작 물품 / K → E | PASS | 20전·회복재4·수련장비1·grant1. 재접속·삭제복구 후 중복 없음 |
| P2 필수 이야기 1~20 / U | BLOCKED | 새벽 NPC 상호작용/보고 XP100, 실제 Lv2. 물길 이후 필드 전투/상위 이야기 미완료. XP/완주 기록 조작 없음 |
| P2 마을·전직·기술·직업 장비 | BLOCKED | 전직 전 거절·철위성 정보 조회·B 기술 상한만 확인. 실제 전직/장비 지급 양성 경로 미완료 |
| P2 조사 실패·함께하는 단계·개인 보고 | BLOCKED | 새벽 개인 보고만 확인. 조사 실패·협동 단계 미실행 |
| P2 Lv15 장비·수련 준비 | BLOCKED | P4 초행 보상 장비 상자 정상 수령. 실제 이야기 Lv15/20·수련 입장 연계 미실행 |
| P2 역참 귀환 / U 역참 | PASS(목록)/BLOCKED(귀환) | 실제 waypoint_request list → [taepyeong]. 8초 귀환·피격 취소·15분 쿨다운 미실행. open_village는 귀환이 아닌 정보 조회 |
| P2 유료 초기화·삭제 유예·20상한 / K,J | PASS(초기화·삭제복구)/BLOCKED(20상한) | 잔액20→0·다음 유료 거절, 비활성 새 캐릭터 pending=true→false. 실제7일 만료·Lv20 cap 미검증 |

원본 결과 해석: r2는 7 PASS/2 FAIL로 남겨 보존했습니다. 두 FAIL은 봇의 잘못된 기대값입니다. 첫째, 시작금20전으로 비용20전의 유료 초기화를 정상 처리했는데 봇이 잔액 부족이라고 가정했습니다. raw operation_receipt의 copperCost20 및 guide-after 잔액0으로 확인했습니다. 둘째, open_village(정보 조회)를 미방문 역참 귀환으로 오인했습니다. raw 영수증은 철위성 정보이며 실제 역참 목록 패킷은 guide-checks에서 별도로 PASS했습니다. 제품 결함으로 분류하지 않습니다. 가정 두 곳을 소스에서 고쳤고 이미 통과한 초기 구간을 다시 돌리지 않았습니다. 최초 guide-p1p2 실패는 목록 조회 제한의 빈 응답을 신규 계정으로 오인한 봇 오류이며, 대기/거절 검사와 재현 검사를 추가했습니다.

화면 전용 확인은 `hive/research/MDF_P4_HUMAN_5MIN.md` 총5분. BLOCKED 게임 경로는 별도 봇 작업으로 남습니다. 제품 수정·운영 접근·GM·push는 없습니다. 각 시험 서버 정상 stop/exit0, 봇 프로세스 종료 확인.
