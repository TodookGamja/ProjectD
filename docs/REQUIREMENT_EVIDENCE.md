# 요구사항 ↔ 시험 증거 연결 (OPS-003)

> 기준: `oscar/mdf-p7-integration`, 2026-12-18. 시험 이름은 `server-project/build.gradle`의 `verify*` 과제에서 이름으로 연결했다. 과제 내용 전체를 대조한 것이 아니므로 "자동 시험 있음"은 해당 영역을 다룬다는 뜻이지 요구사항 완료 조건을 모두 증명한다는 뜻이 아니다.
> 자동 시험 결과: `tools/p1_regression.ps1` 전체 PASS 104·FAIL 0(`TEST_RESULT.md`). 실제 게임 플레이(실기) 확인은 별도 열에 적었으며 대부분 미수행이다.

| ID | 자동 시험(verify 과제) | 실기 확인 | 비고 |
|---|---|---|---|
| PLT-001 | `p1_integration_smoke.ps1`(격리 부팅), `verifyProjectD` | 미수행 | 버전 조합 고정 문서 대조는 안 함 |
| PLT-002 | `verifyProtocolVersion` | 미수행 | 거부 화면 표시는 사람 확인 필요 |
| PLT-003 | 전용 시험 없음, 영역별 시험에 분산 | 미수행 | 추적 가능한 단일 증거 부재 |
| DAT-001 | `verifyContentCatalog`, `verifyRunContentSnapshot`, `verifyP4ContentContracts` | - | |
| DAT-002 | `verifyRequestJournal`, `verifyRunJournal`, `verifyEnhancementReplay`, `verifySkillJournal` | - | |
| OPS-001 | `verifyPremergeRuntime`, `verifySessionLifecycle`, `verifyRunExitRecovery`, `verifyClientReplyRecovery` | 재접속·소켓 절단·전투 중·사망 중·2·3인 파티 절단 봇 PASS(12-23, 표본 1~2회). 접속 직후 복귀 텔레포트 도중 끊김 시 잔류 가능성(미검증 가설, 강제 종료 자체는 정상). 격리 몸체 피해 미확인 | 가장 위험한 실기 항목 |
| OPS-002 | `verifyRunContentSnapshot`(콘텐츠 고정), `verifyRecoveryPoint`(백업·복구 기록) | - | V051은 운영 DB 적용 완료(12-23) |
| OPS-003 | 이 문서 | - | |
| CHAR-001 | `verifyCharacterRepository`, `verifyCharacterSelection`, `verifyCharacterCreation` | 미수행 | |
| CHAR-002 | `verifyAccountVault` | 미수행 | |
| CHAR-003 | `verifyCharacterExperience`, `verifyCharacterStatInvestment`, `verifyP5GrowthReleaseCap` | 미수행 | |
| CHAR-004 | `verifyP5GrowthAdvancement`, `verifyP5GrowthStoryGates` | 전직 양성 경로 BLOCKED | |
| CLS-001~003 | `verifyCharacterProfession`, `verifyCharacterSkill`, `verifySkillContent`, `verifyP5BranchSkillCatalog` | 미수행 | |
| COM-001~004 | `verifyCombatCalculator`, `verifyCombatConsistency`, `verifyP5CombatResources`, `verifyP5BranchSkillExecution` | 전투 감각·화면 미수행 | |
| RUN-001~004 | `verifyRunPartyMembership`, `verifyRunEntryPartyOpen`, `verifyRunKickVote`, `verifyP5RunDifficulties`, `verifyRunReconnectWindow` | 봇 솔로·3인 완주 일부 PASS, 일부 FAIL(`tools/mdf-bot/PLAYTEST_RESULT.md`) | |
| CNT-001~003 | `verifyQuestStages`, `verifyP5GrowthStoryGates`, `verifyBossTelegraph`, `verifyBossPosture` | 이야기 1~20 BLOCKED | |
| RWD-001~002 | `verifyRunRewards`, `verifyRewardEligibility`, `verifyAuctionSettlement`, `verifyMailboxAuctionIntegration` | 봇 보상 수령 일부 PASS | |
| EQP-001~003 | `verifyCharacterEquipment`, `verifyEnhancementRules`, `verifyRefinementJournal`, `verifyEquipmentRespawn` | 정련 성공·실패 누적, 계승 BLOCKED | |
| ECO-001 | `verifyDirectTrade`, `verifyAccountVault`, `verifyAuctionSettlement`, `verifyOperatorLedger` | 미수행 | |
| ECO-002 | `verifyEquipmentMoveJournal`, `verifyMailboxClaim`, `verifyP5MarketStall` | 미수행 | |
| LIFE-001~003 | `verifyBasicCraft`, `verifyP5CraftOrders`, `verifyP5LifeProficiency`, `verifyP5HousingCrops` | 미수행 | |
| HOME-001~002 | `verifyP5HousingLifecycle`, `verifyP5HousingPermissions`, `verifyP5MarketStall`, `verifyP5MarketExchange` | 미수행 | |

## 읽는 법
- 시험 과제명은 build.gradle에 등록된 이름이다. 일부는 정확한 이름 대신 접두어만 확인했으므로 오래되면 `grep verify server-project/build.gradle`로 다시 확인한다.
- 실기 열의 "미수행"은 이번 정리에서 실행하지 않았다는 뜻이며 실패했다는 뜻이 아니다.
- PLT-003처럼 전용 증거가 없는 항목은 후속으로 전용 시험을 만들지 판단한다.
