# P4 MCP 봇 플레이 검증 — PARTIAL

TASK_ID: mdf-bot / AGENT: OSCAR / 2026-10-20 UTC

Hello34를 구현한 전용 MCP(Model Context Protocol) 봇으로 실제 P4 서버에 접속했습니다. 1·2·3인 입장, 재접속·이탈·자연 전투·클릭 부활은 확인했습니다. **완주하지 못했으므로 P4 플레이 검증 완료가 아닙니다.** 제품 코드는 수정하지 않았습니다.

## 환경과 증거

- 코드: Dalmaru/.worktrees/mdf-bot, oscar/mdf-bot, 기준 a5aa5ff039ca16c2a8e03b25707cbe71ae9abb5d.
- 대상: .worktrees/p4-playtest/server, 127.0.0.1:25569, localhost:15432/oscar_p4_playtest. MC26.1.2 / Fabric0.19.5 / Dalmaru protocol34.
- Node24.18.0, mineflayer4.39.0, mineflayer-pathfinder2.4.5, MCP SDK1.32.1. 기존 검토된 integrations/minecraft-mcp 의존성을 재사용했습니다. 글로벌 MCP 설정은 변경하지 않았습니다.
- scenario.cjs → 실제 MCP SDK stdio Client → mcp.cjs → Mineflayer → 서버 순서입니다. 화면을 렌더링하거나 F6 키를 누르는 대신 동일 서버 요청을 전송합니다. 일반 `/party invite`, `/party accept` 외 콘솔/GM 명령은 사용하지 않습니다.
- 원본: tools/mdf-bot/evidence/ (Git 제외). 리뷰용 선별 원문·실행 결과·원본 SHA256: tools/mdf-bot/verification.json. 아래 파일명은 이 evidence 폴더 기준입니다.
- 세션·DB 작업은 hive/locks/p3_full_regression.lock을 원자 확보하고 자신의 token일 때만 해제했습니다. 비밀번호는 환경으로만 전달했고 조회·파일 저장·우회하지 않았습니다.

## 가이드 7항목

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
- 최종 오프라인 검사: Node14 PASS, Python3 PASS. 실제 MCP 초기화/목록/관찰 시 게임 접속 없음, 금지 계정/타인 파티 대상/조기 부활 거절, wire UUID2종·응답 상관관계·정상 점당 투자를 검사했습니다.
- 제품 코드 변경이 없어 서버 전체 빌드/회귀는 재실행하지 않았습니다. controls/solo/duo 실행 전체는 FAIL입니다. enroll은 이전 생성 코드라 최상위 outcome이 없으며 개별6건 PASS입니다.
- 우편 요청은 nonzero eventId와 pending_recovery/completed를 기다립니다. 완주하지 못했으므로 실제 우편 수령과 DB 확정 검증은 미실행입니다.
- 최신 duo 서버 PID16548 exit0, 시나리오 PID30980 exit1, MCP PID27996 종료. stop으로 저장 후 종료했습니다. 01:10:56.8948285Z에 봇 경로 node/python/java 프로세스0·25569 리스너0을 확인했습니다. 이후 토비의 회귀 잠금은 건드리지 않았습니다.
- god를 통해 Pam 리뷰를 요청합니다. 남은 작업은 제품 문제 검토, 봇 보스 생존 전략, 투표 성공, 화로·완주·우편·수련 검증입니다. B01을 우회하며 단독 시도를 반복하지 않습니다.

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
