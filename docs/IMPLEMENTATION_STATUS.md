# 구현 현황 (grok/mdf-p6-small 기준, 2026-12-18 정적 조사)

> 근거: `git grep`으로 해당 브랜치의 코드·시험 파일 존재 여부를 확인했다. 시험을 실행하지 않았으므로 PASS 여부는 브랜치 PROGRESS/TEST_RESULT의 기록이다. 동작 증명이 아니다.

## 브랜치 구조
- `main`은 2026-10-08에 멈춰 있다. `grok/mdf-p6-small` = `p6/integration`(동일 커밋)이 main보다 227커밋 앞선다.
- 이 브랜치(`oscar/mdf8-solo-clear-20261008`)는 p6-small의 조상이며 220커밋 뒤처진다.
- p6-small에 아직 없는 갈래: `oscar/mdf-p5-s14`(+1), `toby/mdf17-remove-db-check-keys`(+1), `oscar/mdf-bot-combat`(+6), `oscar/mdf-bot`(+2), `grok/mdf-p3-duo`(+5), `grok/mdf-bot-p3`(+5), `grok/mdf-bot-fix`(+4), `oscar/mdf16-j02-20261013`(+1). 대부분 봇/시험 도구로 보이며 내용은 미확인.

## 요구사항 영역별 (코드 / 시험 파일 존재)
| 영역 | 상태 | 증거 |
|---|---|---|
| 계정·4슬롯·세션·멱등성 | 구현 | `CharacterRepository` 슬롯 1~4 검사, V001~V006 |
| 레벨·전직·30레벨 분기 | 구현 | `AdvancementStage`, V043 |
| 강화 +15, 재련·계승 | 구현 | `EnhancementRules` 상한 15, V016·V019 |
| 콘텐츠 버전·카탈로그 | 구현 | `ContentCatalog`, V026 |
| 폐봉수대·보상·파티 | 구현 | `RunRuntime`, `PartyRuntime`, V035·V040~V042 |
| 금고(공용 창고) | 구현 | `AccountVault`, V032 |
| 직접 거래 | 구현 | `DirectTrade`, V033·V037 |
| 공략 경매 | 구현 | `AuctionRepository`, V038 |
| 보관함·우편 | 구현 | `MailboxClaim`, V039 |
| 채집·제작·생산 대기 | 구현 | `GatherCatalog`, `CraftCatalog`, V034·V045~V047 |
| 거처·농사 | 구현 | `CropRepository`, V048·V049 |
| 시장 거래소(시험 범위 제외) | 선행 구현 | `MarketRepository`, V050 |
| 마을·시작 장비·낮 몹 | 구현 | 10-22 기록 |

## 미검증(실제 게임 QA 필요)
브랜치 PROGRESS가 반복해서 "실제 Minecraft 이동·유체·저장 재시작 미검증", "배포·실기 확인 남음"을 적는다. 자동 회귀(`oscar_p3_fixture` 100여 개)는 PASS 기록이 있으나 사람이 플레이한 확인이 아니다.

## 다음 순서
1. 통합: p6-small을 기준으로 main 정렬 방식 결정(병합·push는 사용자 승인 후).
2. p6-small JAR로 실기 QA: 재접속·사망·소켓 단절, 1인 클리어, 거래·경매 흐름.
3. 남은 갈래 8개의 내용 확인 후 필요한 것만 병합.
4. 이 브랜치의 구형 작업 트리(`.worktrees/` 약 40개) 정리.
