# 현재 상태

- 2026-10-22 시작 검 장착(`grok/mdf-p6-small`, 기준 18bf533): 레벨 1이 직업 없이 장착하는 기존 무기는 없었다. `pilot.weapon.starter_sword.1`을 추가했다. 공격력 20은 필드 최저 30보다 낮다. 상점에 없고 거래되지 않는다. 이미 받은 `sword_shield.10`은 다시 지급하지 않는다. `oscar_p3_fixture` 잠금 전체 회귀 102개와 격리 부팅 스모크 PASS, FAIL 0. 락 반환. 25576·25577은 끄지 않았다. push 없음.

- 2026-10-22 시작 무기·낮 몹(`grok/mdf-p6-small`, 기준 b040ac0): 새 캐릭터는 기존 `pilot.weapon.sword_shield.10` 1개를 시작 지급으로 받는다. 같은 캐릭터의 재지급은 없다. 직업 키트에 같은 아이템이 있으면 두 개로 늘리지 않는다. 레벨 1은 그 무기를 장착하지 못한다. 낮의 지상 필드 몹은 마을 광장 반경 10에 여유 8을 더한 바깥에서만 빛 판정을 통과한다. 밤 밀도는 그대로다. `oscar_p3_fixture` 잠금 전체 회귀 102개와 격리 부팅 스모크 PASS, FAIL 0. 락 반환. 25576·25577은 끄지 않았다. push 없음.

- 2026-10-22 마을 문·가장자리(`grok/mdf-p6-village`, 기준 a5ea686): 문은 십자 길 쪽 벽 가운데의 2칸 직선 구멍이다. 모서리 문은 벽이다. 유리 껍질이 없는 마을에서 길 끝과 바깥 높이차가 1칸을 넘으면 4방향에 폭 3 계단을 놓아 나갔다 들어온다. 수몰 출구는 그대로다. `oscar_p3_fixture` 잠금 전체 회귀 101개와 격리 부팅 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`는 끄지 않았다. push 없음.

- 2026-10-22 마을 보정(`grok/mdf-p6-village`, 기준 25ccbcd): 마른 중심도 반경 10 바닥을 한 번 평탄화하고 같은 레이아웃을 찍는다. 건물은 5×5로 벽, 지붕, 문, 안의 표식이 있다. `exit-v3`가 있으면 다시 찍지 않는다. `oscar_p3_fixture` 잠금 전체 회귀 101개와 격리 부팅 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`는 끄지 않았다. push 없음.

- 2026-10-22 실제 마을(`grok/mdf-p6-village`, 기준 b35d65b): 안전하지 않은 마을 중심에 고정 레이아웃(길, 역참, 대장간, 상점, 거처 입구, 기존 NPC 강단)을 한 번 놓는다. 마른 중심, 육지 다리, 고립 역참 출구는 유지한다. `oscar_p3_fixture` 잠금 전체 회귀 101개와 격리 부팅 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`는 끄지 않았다. push 없음.

- 2026-10-21 화로 거절 분리(`oscar/mdf-p5-mobs-remaining`, 기준 74ac708): 서버가 화로 단계의 몹 잔존을 MOBS_REMAINING으로 구분하고 HUD에 한국어 사유를 표시한다. 기존 참가/리비전/단계/거리/시야 판정과 통신 35 필드는 유지. 실제 진입 메서드 추출 검사에서 몹 잔존 거절·단계 우선순위·제거 후 점화 완료·영어 없는 HUD 확인. oscar_p3_fixture 잠금 전체100 PASS·FAIL0·JAR/격리35565 스모크 PASS·락 반환. 서버 배포 없음.

2026-10-21 정밀 해금 보완(`oscar/mdf-p5-precision`, 기준1457ad7): 콘텐츠 `prerequisiteRecipe=craft.iron_blade`를 명시하고 정밀법 자체 또는 선행 일반 제작법 학습을 인정한다. 숙련21·실제 보유 장비·설비·기존 재료/재시도 조건은 유지한다. 정상 연구→실제 철검 UUID→정밀 진입으로 수정 전 거절을 재현했고, 수정 후 정밀/연구 집중 검사 PASS. 선행법 미학습 한국어 거절도 확인했다. DB 마이그레이션·진척 합성 없음. 잠금 전체 회귀 진행 예정, 배포/실기 확인은 Grok 서버 배포 후 수행한다.

2026-10-21: 필드 사망 3초 뒤 서버가 직접 부활시킬 때 연결의 플레이어를 새 몸체로 다시 가리키게 했다. 바닐라 `PlayerList.respawn`은 연결을 복사만 하고 `connection.player`는 죽은 몸에 둔다. 로그아웃은 그 죽은 몸만 지워서 `playersByUUID`에 부활한 몸이 남고, 다음 접속은 compress 뒤 `WAITING_FOR_DUPE_DISCONNECT`에서 로그인 완료가 안 된다. 캐릭터 선택 잠금과 런 종료 회복은 이 경로가 아니다. `oscar_p3_fixture` 전체 회귀 검증 99개와 스모크 PASS, FAIL 0. 멈춘 자기 잠금(02:39Z, 113분)은 재개 지시에 따라 지우고 새 잠금을 잡은 뒤 반환했다. `p5-playtest`는 건드리지 않았다. push 없음.

2026-10-21: `oscar/mdf-p5-village` `10bd77c`를 `p5/integration`에 병합했다. 마을 광장 준비, 첫 선택 안전 도착, 고립 광장 출구, 육지 탐색 256칸이 들어간다. 거절 문구와 검사 등록은 양쪽을 유지했다. `oscar_p3_fixture` 전체 회귀 검증 98개와 스모크 PASS, FAIL 0. 락 반환. push 없음.

2026-10-21: 거절 화면의 영어 단어 판정에서 NPC, HP, XP는 약어로 둔다. `해당 마을 NPC 상호작용` 같은 한국어 원문은 일반 문구로 덮이지 않는다. 그 밖의 영문 단어는 그대로 `요청을 처리할 수 없습니다.`다. `oscar_p3_fixture` 전체 회귀 검증 97개와 스모크 PASS, FAIL 0. 락 반환. Oscar 마을 병합은 하지 않았다. push 없음.

2026-10-21: 매핑에 없는 거절 원문은 화면에 보내지 않는다. 화면에는 '요청을 처리할 수 없습니다.'만 가고, 원문은 서버 로그에 남는다. 이미 한국어인 문장은 그대로 둔다. 승급 확인, 제작대 밖, 채집 지점 밖, 재료 귀속, 생산·농지·거처·시장 요청은 각각 한국어 문장이다. 채집 위치 밖 등 play_access 거절은 영수증에 reason이 실린다. 세션이 준비되지 않으면 빈 영수증 대신 그 문구가 간다. `oscar_p3_fixture` 전체 회귀 검증 97개와 스모크 PASS, FAIL 0. 락 반환. `oscar-p5-village`와 `p5-playtest`는 건드리지 않았다. push 없음.

2026-10-21: 화면에 보이던 영어 거절 사유를 한국어 문장으로 바꿨다. 기술, 채집 대기(남은 초), 이야기, 직업, 승급, 도적 재배분, 생활, 제작이 대상이다. 저장소 예외 문장은 영어 그대로다. 경매 정산이 병렬 회귀에서 한 번 실패한 것은 공유 픽스처다. `RunRepository` 접속은 잠금 대기 200ms, 문장 250ms에서 끊긴다. 실패 위치는 `run_instances` INSERT다. 경매 계정은 매번 새 UUID라 같은 캐릭터를 건드리지 않는다. `FIRST_STEP` 삽입은 V044에서 허용된다. 그 검사만 다시 돌리면 통과했고, 바로 다음 전체 회귀와 이번 회귀에서도 통과했다. Postgres 오류 코드는 콘솔 글자가 깨져 확인하지 못했다. 시간 제한은 바꾸지 않았다. `oscar_p3_fixture` 전체 회귀 검증 97개와 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`와 Oscar 마을 워크트리는 건드리지 않았다. push 없음.

2026-10-21: 기술 습득, 채집 대기, 이야기 보고의 거절 영수증에 status와 reason이 들어간다. 채집 대기는 남은 초를 포함한다. 화면은 그 문구를 보여 준다. `oscar_p3_fixture` 전체 회귀 검증 97개와 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`는 건드리지 않았다. push 없음.

2026-10-21: 최종 지시 `conv-82d5ea`에 따라 고립 광장 역참 예외를 유지하고 육지 탐색을 64→128→256칸으로 확대했다. `exit-v3`에서 기존 밀폐 광장을 한 번 재탐색하며 기존 다리는 보존한다. 다리가 생기면 무육지 표시만 제거하고 기존 역참 해금·쿨다운은 보존한다. 지형 집중 검사와 `oscar_p3_fixture` 잠금 전체 회귀 97개·격리 JAR 부팅 PASS, FAIL 0. 자체 잠금 반환, 35565 종료 확인. Creed 재검토 대기. 실제 MC 이동·유체·저장 재시작은 미검증이다.

2026-10-21: Creed Major 무육지 감금 보완(`oscar/mdf-p5-village`, 기준 cdccd93). 신규 캐릭터의 다른 마을 역참 미해금 문제를 확인했다. 영속 무육지 표시와 현재 광장 안 좌표를 서버가 확인하면 연결 마을 1곳만 해금하고 그 출구에만 재사용 대기를 예외로 한다. 8초 준비·이동/전투 취소·던전/세션/UUID 검증은 유지한다. 이미 끝난 무육지 광장도 `exit-v2`에서 역참 표시를 추가한다. 컴파일·지형 표시·실제 네트워크 메서드의 채널/다른 마을 이동/ACK 가짜 월드 검사와 실제 DB 검사 PASS. 낮은 기존 다리를 재생성하는 업그레이드 문제도 추가 검사로 재현·수정했다. 수정 후 집중 검사와 최종 `oscar_p3_fixture` 전체 회귀 97개·격리 JAR 부팅 스모크 PASS, FAIL 0. 자체 잠금 반환. GAME_DESIGN·DATA_CONTRACTS에 고립 출구 예외를 기록했다. 실제 MC 접속·물 흐름·월드 파일 재시작은 미검증이며 Creed 재검토 대기.

2026-10-21: 깊은 호수 광장 출구 후속(`oscar/mdf-p5-village`, 기준 48a2c88). 반경 64칸 원 안의 가장 가까운 마른 지면을 탐색하고, 폭 3 돌계단과 수면 위 돌다리로 연결한다. 광장 투명 벽은 다리 입구만 열며, 육지 쪽이 더 낮으면 하강 계단을 쓴다. 낮은 둑의 폭 3 마른 출입구를 확인할 수 없으면 보호벽과 경고를 유지한다. 기존 영속 완료 목록의 `exit-v1` 표시로 이전 광장도 출구만 한 번 추가한다. 64칸 안에 육지가 없으면 밀폐를 유지하고 경고를 한 번 기록한다. 무육지 유지·최근접·경계·보행·절벽·낮은 둑·폭·기존 표시 업그레이드 집중 검사와 `oscar_p3_fixture` 전체 회귀 97개·격리 JAR 부팅 스모크 PASS, FAIL 0. 자체 잠금 반환. 실제 월드의 무육지 좌표·물 흐름·이동·재시작은 미확인이며 Creed 후속 검토 대기.

2026-10-21: P5 마을 안전 스폰(`oscar/mdf-p5-village`, 기준 e710ffb). 서버 시작 시 각 콘텐츠 마을 중심이 안전하지 않으면 반경 안에 최대 9×9 돌 광장을 만든다. 도착 높이까지 물이 있으면 투명 벽·지붕으로 유입을 막는다. 월드의 마을별 완료 표시가 있어 재시작 후 다시 덮어쓰지 않는다. 새 캐릭터 첫 선택은 태평현 안전 칸으로 이동하고, 기존 캐릭터 선택·재접속 위치는 유지한다. 기존 역참·필드 부활은 같은 중심의 안전 바닥을 찾는다. 첫 선택 표시는 기존 캐릭터 상태 JSON에 저장하며 스키마·통신 변경은 없다. 집중 검사와 `oscar_p3_fixture` 전체 회귀 97개·격리 JAR 부팅 스모크 PASS, FAIL 0. 자체 잠금 반환. 실제 인게임 이동·실제 월드 재시작은 미검증이며 독립 검토 대기. 운영 서버·설정·DB·다른 작업 트리는 건드리지 않았다.

2026-10-21: 생활 행동이 그 생활 직업의 숙련을 1 올린다. 채집 성공은 그 재료의 직업, 작물 수확은 요리사(농부 직업 행은 없다), 생산 예약 수령과 배운 제작 완료는 그 제작 직업이다. 같은 요청을 다시 내면 숙련은 한 번만 오른다. 직업을 아직 배우지 않았거나 숙련이 100이면 그 행동은 그대로 되고 숙련은 오르지 않는다. `life.json`은 없다. 철광 채집 대기는 180초다. 숙련 1에서 21까지는 성공 20번이라 약 60분이다. 상한은 100이다. 클라이언트가 숙련을 직접 올리는 요청은 없다. 공략 레벨 거절은 초행 15, 수련 20, 시련 30, 극한 60으로 나뉜다. 직업 선택·승급·재배분·생활·제작 거절 영수증에는 status와 reason이 들어가고 그 문구가 화면에 보인다. `oscar_p3_fixture` 전체 회귀 검증 96개와 스모크 PASS, FAIL 0. 락 반환. `p5-playtest`는 건드리지 않았다. push 없음.

2026-10-21: 화면에서 못 쓰던 것은 승급 30/50/60 버튼, 도적 힘·재주 재배분, 확정 갈래의 기술 배우기와 궁극 칸, 검세·기세·인장·장전 표시였다. 그 버튼을 직업·기술 화면과 기력 HUD에 넣었다. 프로필 끝에 갈래·승급·재배분·개정, 전투 상태 끝에 자원 3칸, 공략 응답 끝에 난이도를 붙였다. 통신 버전은 35다. 34 클라이언트는 Hello에서 거절된다. 레이드 입장 버튼은 없다. 생활·제작·거처·시장·공략 화면은 이미 있다. 화면을 넣은 뒤 `oscar_p3_fixture` 전체 회귀 검증 95개와 스모크 PASS, FAIL 0. 그 회귀는 버전을 35로 올리기 전이다. `5d8e64c`에서 다시 돌린 전체 회귀도 검증 95개와 스모크 PASS, FAIL 0이다. 봇용 복사 서버는 `.worktrees/p5-playtest`, 포트 25576, DB `oscar_p5_playtest`다. 부팅 확인 후 껐다. 플레이테스트 배포는 하지 않았다. 브랜치 `p5/integration`.

2026-10-21: 폐봉수대에 시련(30레벨, 부활 2)과 극한(60레벨, 부활 1)을 열었다. 경험치 상한은 서버가 열기 전에는 20이고, 연 뒤에는 60이다. 주 3회와 45분은 그대로다. 레이드 행은 저장되지 않는다. 브랜치 `p5/integration`.

2026-10-21: 거래소 등록은 판매대와 같은 보관함을 동시에 올리지 못한다. 성사 수수료는 5%이고, 검색 뒤에 가격이 바뀌면 구매는 거절된다. 취소는 보관함으로 돌아오며 수수료 원장은 남지 않는다. 주문판은 기존 의뢰 정산만 호출한다. 브랜치 `p5/integration`.

2026-10-21: 거처 화면에서 농지 4칸과 작물 5종을 고른 뒤 심고 돌본다. 판매대 등록은 무료이고 캐릭터당 열린 등록 10개, 7일이면 보관함으로 돌아온다. 성사 수수료는 기존 2% 반올림이며 판매자가 접속해 있지 않아도 한 번만 빠진다. 생산 예약 표는 V050으로 옮겼고 V049는 작물만 남긴다. 거래소는 아직 열지 않는다. 브랜치 `p5/integration`.

2026-10-21: 생산 예약은 보유 재료만 잠그고, 정밀 주문과 승급 과제는 받지 않는다. 거처 화면에 심기·물·비료·수확과 생산 예약 화면이 있다. 브랜치 `p5/integration`.

2026-10-21: 거처 작물은 곡식·채소·약초·섬유·꽃이다. 익는 시각은 심은 뒤 8시간이고, 물과 비료는 4시간보다 앞으로 당기지 않는다. 수확과 생활 경험치는 한 번이다. 브랜치 `p5/integration`.

2026-10-21: 거처 권한은 방문·초대·공동작업이다. 창고·재료·판매 보관함과 철거는 소유자도 열 수 없거나 소유자만 연다. 확장은 목재 1을 쓰고 전투 능력치는 바꾸지 않는다. 프로토콜은 34다. 브랜치 `p5/integration`.

2026-10-20: 거처는 `dalmaru:housing`의 구획 번호×256, y=64에 한 번만 놓는다. 바닥·작은 방·농지 4·작업대는 코드로 만들고 블록 모양은 임시이다. 입장 때 현재 위치를 저장하고, 복귀 때 그 좌표로 돌아간다. 런 진행 중과 전투 중 입장은 BUSY다. 브랜치 `p5/integration`.

2026-10-20: 던전 런 경계 안의 바닐라 자연 스폰만 막는다. 스크립트 몹과 경계 밖 스폰은 그대로다. 게임룰은 끄지 않는다. 브랜치 `grok/mdf-dungeon-nospawn`, 기준 `01caa29`. `verifyDungeonNaturalSpawn`과 전체 회귀 PASS, FAIL 0. push 없음.

2026-10-20: F7 계승 후보는 가방 장비만 고른다. 장착 장비는 회색 버튼과 "장착 해제 후 계승할 수 있습니다." 장비 목록은 가방을 포함하고, 전투 수치는 장착 장비만 읽는다. 브랜치 `grok/mdf-p3-inherit-ui`. 계승 저널 검사는 통과했다. 전체 회귀는 Oscar의 `p3_full_regression.lock`(06:56Z, 25569 솔로)이 40분을 넘겨 시작하지 못했고 락은 지우지 않았다. 25572 복사 서버에서 가방 검 계승과 장착 원본 거절은 PASS. push 없음.

2026-10-20: 다인 보스 엔진 체력은 RPG 비율로 1024 안에 둔다. 권위 있는 체력은 RPG다. 플레이어 `maximumHealth`는 1024 초과를 그대로 거부한다. 브랜치 `grok/mdf-p4-bosshp` `e62da6c`. 3인 철문수장 생성은 서버가 죽지 않았고 HUD는 30225에서 내려갔다. 처치와 추방 OPEN/REMOVED는 봇이 보스를 못 잡아 미확인.
## 2026-10-20 MDF-23 봇 전투 보강 (진행 중)
- tools/mdf-bot만 수정: 서버 입자 예고 범위 회피·안전 영역 공격 유지, 기존 검방패 공격 주기 보정, 실제 인벤토리 음식 사용, 45분 제한과 분리된 시험 포트/DB 증거.
- 화로 이동은 열린 철문 중앙을 경유한다. 3인 추방 시험은 전직 미완료 A를 정상 이동으로 입구에 대기시키고 B/C가 전투한다.
- P4 남은 솔로 완주/우편 및 3인 OPEN/REMOVED 시험 진행 중. P1/P2는 기존 fixture를 보존하는 새 A 캐릭터 검증 경로만 준비했으며 아직 실행하지 않았다.

2026-09-28: CTP-001의 1인 최소 루프를 구현했다. 폐봉수대는 철문수장 방·화로 구역·원혼봉수장 방·보상 구역의 실제 블록 구조와 단계별 철문을 생성한다. 철문수장과 원혼봉수장은 장비·이름·체력·단계별 공격을 갖는 바닐라 좀비 기반 보스이며, 최종 처치 뒤 보상 상자를 연다. 실제 인게임 동선·패턴·보상 상호작용 확인은 남았다.

2026-09-28: 폐봉수대 콘텐츠 제작 계획 `CTP-001`을 구현 전 기준으로 확정했다. 보스 2종의 외형·패턴·처치 결과, 단방향 5구역 맵 흐름, 바닐라 좀비 기반 제작 방식을 정의했다. 다음 구현은 1인 최소 플레이 루프이며 멀티플레이·재접속·보상 검증 확대는 그 뒤로 보류한다.

> 문서 ID: STA-001 · 분류: 현황·증적 · 상태: 현재 기록
- 갱신: 2026-09-26 02:25:00 +09:00
- 이번 변경: 캐릭터 프로필이 준비되면 채팅창 위에 기력 바 HUD를 표시한다. 현재 기력 소모 기능이 아직 없으므로 바는 최대 상태이며, 향후 서버 기력 소모·동기화 패킷이 추가되면 같은 HUD에 현재값을 연결한다.
- 이번 수정: 퀘스트를 `J` 프로필 하단 버튼에서 분리해 `U` 전용 키로 연다. 바닐라 `Q` 버리기 키와 충돌하지 않으며, 프로필 밖으로 밀려 보이지 않던 버튼을 제거했다.
- 검증: PostgreSQL 계정·캐릭터·능력치·경험치·전투 저장소 검증과 localhost 멀티플레이 접속을 통과했다. 전직·퀘스트의 버튼별 최종 인게임 조작은 게임 창 자동화 표면 미노출로 남았다.
- 이번 수정: 캐릭터 목록 요청 제한 응답은 1.25초 뒤 한 번 자동 재시도한다. 서버의 1초 중복 요청 제한은 유지하며, 사용자에게 실패 문구를 표시하지 않는다.
- 이번 변경: `J` 프로필에 퀘스트 화면을 추가했다. 플레이어는 전용 요청·응답으로 좀비 토벌 의뢰의 상태를 확인·수락하며, 기존 처치 3회·100 경험치 보상 저장소를 재사용한다. 통신 버전은 9다.
- 다음 작업: 기력 UI와 무기별 기본 공격 피해를 연결한다. 이번 전직·퀘스트 통신의 빌드·인게임 검증은 사용자 요청에 따라 보류한다.
- 이번 변경: `J` 전직 선택은 개발 명령 대신 전용 요청·응답으로 처리한다. 서버는 활성 캐릭터·접속 세대·레벨 10·`pilot1.zombie_hunt` 보상 완료·최초 선택을 검증하고, 승인 결과와 저장 프로필을 클라이언트에 돌려준다. 통신 버전은 8이다.
- 다음 작업: 인게임에서 전직 조건 충족·거부·승인 뒤 재접속 유지와 기본 공격의 무기별 피해를 수동 확인한다.
- 가제: 달마루. 개발용 식별자는 `MCRPG`를 유지한다.
- 문서 체계: `docs/DOCUMENT_CONTROL.md`를 정본 문서 관리 기준으로 추가하고, 현행 제작·게임 문서에 문서 ID·분류·상태를 부여했다.
- 이번 변경: V004로 캐릭터별 시작 프로필을 추가했다. 새 캐릭터는 레벨 1·경험치 0·미배분점 0·힘/재주/도력/체력/정신 0·무료 초기화 가능 상태로 생성되며 기존 캐릭터도 안전하게 채웠다.
- 이번 변경: 접속마다 계정 준비 완료 뒤 캐릭터 선택·생성 화면을 자동으로 열고, 선택 응답을 받기 전에는 화면을 닫아도 다시 열도록 했다. 선택 확정 뒤에만 게임 화면으로 돌아간다.
- 이번 변경: 선택 확정 뒤 서버가 해당 캐릭터의 프로필을 조회해 전달한다. `P` 키 정보 화면에서 레벨·경험치·미배분점·다섯 직접 능력치·무료 초기화 상태를 표시한다.
- 이번 변경: 마인크래프트 기본 사회적 상호작용 키와 충돌한 프로필 단축키를 `J`로 변경하고, 목록 재요청 대기 시간을 서버 제한보다 길게 조정했다. `J`는 키 바인딩 충돌을 피하기 위해 인게임 실제 키 입력을 직접 감지해 즉시 프로필 화면을 연다.
- 이번 변경: 프로필 값을 버튼 기반 화면으로 표시하고, 미배분점이 있을 때 다섯 능력치에 `+1` 투자할 수 있게 했다. 투자 요청은 활성 캐릭터·연결 세대·미배분점·요청 멱등성을 서버가 검증한다. 인게임 다른 캐릭터 선택은 저장 뒤 재접속을 요구해 상태 혼합을 막는다.
- 이번 변경: 캐릭터별 최초 1회 무료 능력치 초기화를 V006 요청 기록과 함께 추가했다. 직접 투자한 다섯 능력치만 미배분점으로 반환하며, 무료 사용 상태는 서버가 확정한다.
- 설계: D01~D16 세부 결정은 담당 문서에 반영했다. 일반 던전 클리어 한도는 사용자 의도에 맞춰 캐릭터·콘텐츠·난이도별 주 3회로 통일했다.
- Active Spec: [docs/PHASE_01_DESIGN.md](docs/PHASE_01_DESIGN.md) — 첫 연결 설계. `PLT-002` 완료 조건을 확인했다.
- 구현: `server-project/`에 게임 코드와 Gradle 설정이 있다. 상위 저장소가 설계와 구현 변경을 함께 관리한다.
- 확인: 설계 문서 상대 링크 15개 파일 통과. 요구사항·규칙·콘텐츠·데이터 계약의 상호 참조와 기존 일일/주간 횟수 충돌을 점검했다.
- 이번 변경: 서버 저장소에 경험치 누적·레벨업 계산을 추가했다. 다음 레벨 필요 경험치는 `100 + 35 × (현재 레벨 - 1)`이며, 60레벨까지 레벨업마다 미배분점 5점을 준다.
- 이번 변경: 개발·운영자용 `/dalmaru xp <수치>` 명령을 추가했다. 현재 선택한 캐릭터에만 서버가 경험치를 지급하고, 갱신한 프로필을 즉시 클라이언트에 전달한다.
- 이번 변경: 서버가 적 처치를 확정한 뒤에만 좀비·거미·스켈레톤·크리퍼·마녀·엔더맨의 시험 경험치를 지급하도록 연결했다. 처치자는 갱신된 프로필과 획득 문구를 받고, 비전투 동물은 보상 대상에서 제외한다.
- 이번 변경: 전투 수치를 서버 공통 계산으로 분리했다. 레벨·체력·정신·주력 능력치에서 생명력·기력·초당 회복·주력 계수를 계산하며, 무기 공격력·기술 배율·치명타·방어의 피해 공식과 방어 75% 상한을 동일하게 적용한다.
- 이번 변경: 실제 유효 피해 뒤에만 전투 상태를 갱신하는 서버 런타임을 추가했다. 캐릭터 선택 시 기력 최대치와 회복 값을 준비하고, 피해 뒤 10초가 지나면 기력을 초당 회복한다. 이 상태는 DB 프로필과 분리된 접속 중 상태이며, 접속 종료 때 제거한다.
- 이번 변경: 전직 퀘스트와 일반 퀘스트를 안전하게 저장할 V007 `character_quest_progress`를 `ProjectD`에 적용했다. 기존 캐릭터는 변경하지 않으며 캐릭터·퀘스트·콘텐츠 버전별 진행·보상 완료 시점을 보존한다.
- 진행 중: 첫 실제 의뢰 `pilot1.zombie_hunt`의 저장소를 추가했다. 수락·좀비 3마리 진행·완료 경험치 100·레벨업을 하나의 DB 트랜잭션으로 확정한다. 네트워크 명령과 처치 이벤트 연결은 다음 변경에 이어진다.
- 영속 작업 원칙: 모든 구현·검증·미완료 항목은 이 파일과 `docs/CODEX_HANDOFF.md`에 즉시 기록한다. 새 세션은 이 파일의 마지막 진행 중·다음 작업·남은 문제부터 재개한다.
- 진행 중: 전직 선택의 V008 저장소·서버 검증·개발 명령은 구현됐다. 다음 완료 단위는 직업 선택 화면·서버 요청/응답·`J` 프로필 직업 표시·재접속 유지 확인이다.
- 완료: 프로필 패킷에 직업을 추가하고 통신 버전을 7로 올렸다. 서버는 저장 직업을 프로필 응답에 포함하며, `J` 화면은 직업명 또는 미전직을 표시한다. `build`가 통과했다.
- 완료: 서버 전투 런타임은 저장 직업별 주력 능력치를 사용한다. 전사=힘, 궁수=재주, 법사=도력, 도적=힘·재주 중 높은 값이며 미전직은 힘·재주·도력 중 높은 값이다. `compileJava`가 통과했다.
- 다음 작업: 서버 기력·전투 상태를 프로필 패킷과 `J` 화면에 표시하고, 기본 공격 피해에 서버 계산을 적용한다.
- 다음 작업: 직업 선택, 기본 공격의 능력치 기반 피해 적용, 기력·전투 상태 전환을 하나의 플레이 묶음으로 구현한다.
- 남은 문제: 직업 선택·무기별 기본 공격 피해 적용·기력 UI·퀘스트 수락/완료 보상은 아직 구현되지 않았고, 인게임 몬스터 처치의 최종 수동 확인이 필요하다.
2026-09-26 02:40 +09:00 — 기력 상태 패킷을 추가해 프로토콜을 10으로 올렸고, 선택한 캐릭터의 주력 능력치 배율을 서버 공격 피해 속성에 적용했다. 손에 든 바닐라 무기의 기본 공격력을 그대로 기준으로 하며, 선택·능력치 변경·초기화·전직·프로필 갱신 때 같은 식별자의 수정자로 교체한다.
2026-09-26 03:00 +09:00 — 프로필의 최대 생명력을 서버 플레이어 속성에 적용했다. 기존 최대 생명력 대비 현재 비율을 유지하고, 선택·능력치 변경·초기화·전직·프로필 갱신의 공통 전투 갱신 경로를 사용한다.
2026-09-26 03:10 +09:00 — 유효 피해의 가해자와 피격 플레이어 모두 전투 상태로 전환하게 했다. 미전투 초기 상태의 시간값을 명시적으로 제외해 접속 직후 잘못 전투 중으로 표시되거나 회복 판정이 멈추지 않게 했다.
2026-09-27 — 전사 횡참을 `R` 키 요청으로 추가했다. 서버는 활성 전사·기력 20·4.5초 재사용 대기를 검증하고, 3블록 내 시야 확보 대상에 기본 공격력의 110% 피해를 적용한다.
2026-09-27 — 전투 기술 판정은 선택·투자·초기화·전직 때 갱신되는 접속 중 프로필을 사용하도록 바꿨다. 횡참 사용 중 PostgreSQL 동기 조회를 제거했다.
2026-09-27 — 횡참 실패 시 기력 부족 또는 재사용 대기 문구를 서버가 표시하도록 추가했다.
2026-09-27 — 횡참 성공 시 주무기 휘두르기와 횡참 파티클을 서버에서 전송하도록 추가했다.
2026-09-27 — 횡참 범위를 3블록 전방 부채꼴로 제한해 플레이어 뒤 대상은 타격하지 않게 했다.
2026-09-27 — 세션 인계: 3단계 완료 조건과 누락 항목을 `docs/CODEX_HANDOFF.md`에 기록했다. 다음 구현은 전직 최초 보상 공통 기술점 6점의 V009 영속화다.
2026-09-27 — V009로 캐릭터 미사용 기술점을 추가했다. 최초 전직을 삽입한 트랜잭션에서만 공통 기술점 6점을 지급하며, 재요청은 기존 직업만 반환해 중복 지급하지 않는다. 프로필 패킷·`J` 화면에 기술점을 표시하고 통신 버전은 12다. `compileJava compileClientJava testClasses --no-daemon`이 통과했으며, V009 적용 뒤 `verifyCharacterProfession` 실제 DB 검증이 남았다.
2026-09-27 — V010으로 기술 랭크·습득 요청을 저장하고, 전직 직업·활성 캐릭터·연결 세대·요청 멱등성·기술점·5단계 상한을 서버가 검사한다. `J` 기술 습득 화면은 네 직업의 공통 6개 기술과 저장 랭크를 표시한다. 횡참은 습득 뒤에만 `R`로 사용할 수 있고 랭크 1~5에 따라 110%~150% 피해를 적용한다. V009·V010 적용과 전직 기술점·기술 습득 멱등성 DB 검증을 통과했다. 통신 버전은 13이다.
2026-09-27 — 4단계를 직업 공통 액티브·연출 확장으로 정의했다. 서버 판정·습득 랭크·기력·재사용 대기와 확정 뒤의 모션·파티클·사운드 피드백을 공통 제약으로 둔다. 전사 진격·승룡격·기합부터 횡참 경로를 확장한다.
2026-09-27 — 4단계 첫 구현으로 전사 진격을 `V` 키에 추가했다. 서버는 전사·진격 습득 랭크·기력 20·7초 재사용 대기와 전방 3블록 단일 대상을 확인하고, 랭크 1~5의 85%~115% 피해를 확정한다. 성공 시 대시·휘두르기·치명 파티클·타격음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 전사 승룡격을 `B` 키에 추가했다. 서버는 습득 랭크·기력 30·9초 재사용 대기와 전방 3블록 대상을 확인하고 랭크 1~5의 125%~170% 피해와 상승 효과를 확정한다. 성공 시 휘두르기·상승 치명 파티클·치명타음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 전사 기합을 `N` 키에 추가했다. 서버는 습득 랭크·기력 25·18초 재사용 대기를 확인하고 둔화를 해제한 뒤 랭크 1~5에 따라 저항 효과를 3~7초 적용한다. 성공 시 분노 파티클과 포효음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 궁수 관통 사격을 `G` 키에 추가했다. 서버는 궁수·습득 랭크·기력 22·5초 재사용 대기와 12블록 직선 대상을 확인하고 랭크 1~5의 115%~155% 피해를 확정한다. 성공 시 직선 화살 파티클과 발사음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 법사 영부탄을 `C` 키에 추가했다. 서버는 법사·습득 랭크·기력 20·4초 재사용 대기와 10블록 직선 대상을 확인하고 랭크 1~5의 115%~155% 피해를 확정한다. 성공 시 부적 궤적 파티클과 주문 시전음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 도적 급습을 `X` 키에 추가했다. 서버는 도적·습득 랭크·기력 22·5초 재사용 대기와 전방 3블록 단일 대상을 확인하고 랭크 1~5의 115%~155% 피해와 측후방 적중 20% 보너스를 확정한다. 성공 시 돌진·휘두르기·연막 파티클·치명타음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 궁수 후퇴 사격을 `Z` 키에 추가했다. 서버는 궁수·습득 랭크·기력 18·7초 재사용 대기와 전방 10블록 단일 대상을 확인하고 랭크 1~5의 85%~115% 피해를 확정한다. 성공 시 후방 이동·구름 파티클·발사음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 법사 속박부를 `H` 키에 추가했다. 서버는 법사·습득 랭크·기력 30·12초 재사용 대기와 전방 10블록 단일 대상을 확인하고 랭크 1~5의 70%~105% 피해와 2~3초 둔화를 확정한다. 성공 시 부적 파티클·주문 시전음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 도적 연막탄을 `Y` 키에 추가했다. 서버는 도적·습득 랭크·기력 25·16초 재사용 대기를 확인하고 5블록 안 일반 적에게 랭크 1~5의 2.5~4초 실명을 적용한다. 성공 시 대형 연막 파티클·소화음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 전직한 캐릭터는 남은 기술점이 0이어도 `J` 기술 습득 화면을 열어 저장된 기술 랭크를 확인할 수 있게 했다. `compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 도적 족쇄격을 `M` 키에 추가했다. 서버는 도적·습득 랭크·기력 20·7초 재사용 대기와 전방 3블록 단일 대상을 확인하고 랭크 1~5의 90%~130% 피해와 2~3초 둔화를 확정한다. 성공 시 족쇄 타격 파티클·사슬음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 도적 긴급 이탈을 `I` 키에 추가했다. 서버는 도적·습득 여부·기력 20·12초 재사용 대기를 확인하고 후방 이동과 둔화 해제를 확정한다. 성공 시 구름 파티클·순간이동음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 궁수 추적 표식을 `P` 키에 추가했다. 서버는 궁수·습득 랭크·기력 20·12초 재사용 대기와 전방 12블록 단일 대상을 확인하고 랭크 1~5에 따라 5~9초 글로우를 적용한다. 성공 시 글로우 파티클·화살 적중음을 재생한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 — 4단계 공통 액티브를 완료했다. 궁수 속박 사격은 `L` 키로 랭크 70~100% 피해·1.5~2.5초 둔화를, 법사 호신부는 `F` 키로 기력 35·14초 대기 뒤 흡수 보호막을, 축지는 `T` 키로 기력 25·12초 대기 뒤 전방 이동을 서버에서 확정한다. 모든 공통 액티브는 직업·습득 랭크·기력·재사용 대기와 대상/이동 조건을 서버가 확인하고 파티클·사운드를 재생한다. 통신 버전은 25다.
2026-09-27 — 5단계를 시작했다. V011에 캐릭터별 9칸 장비와 강화 요청 기록을 추가하고, `EquipmentRepository`가 활성 캐릭터 소유 장비의 +15 상한·실패 누적 확률·요청 멱등성을 트랜잭션으로 확정한다. 강화 규칙 검증과 `compileJava`가 통과했다.
2026-09-27 — 강화 요청·응답 통신을 추가했다. 서버는 활성 캐릭터·장비 소유권·요구 레벨·직업·+15 상한과 요청 멱등성을 확인한 뒤 강화 결과만 응답한다. `compileJava compileClientJava --no-daemon`이 통과했다.
2026-09-27 5단계를 완료했다. V011 장비·강화 테이블, 9칸 귀속 기본 장비, +15 상한과 실패 누적 성공 보정, 요청 멱등·활성 캐릭터 소유권·요구 조건 검증을 서버 DB에 구현했다. E 장비 화면에서 장비 목록과 강화 요청을 연결했고 통신 버전은 26이다.
2026-09-27 6단계 폐봉수대 공략 예약을 완료했다. V012는 공략·참가자·캐릭터별 주기 난이도 클리어·요청 기록을 저장한다. 서버는 초행/수련 레벨·개방·주간 3회·활성 공략 중복을 검증하고 성공만 횟수를 확정한다. F6 난이도 화면과 통신 버전 27을 연결했다.
2026-09-27 7단계 진행: 폐봉수대 입장 승인 뒤 서버 런타임이 참가자와 공략 ID를 연결하고, 공략 ID에서 계산한 분리 좌표의 9×9 발판으로 참가자를 이동시킨다. `compileJava --no-daemon` 통과. 보스·기믹·사망/종료 처리는 계속 구현한다.
2026-09-27 7단계 진행: 초행 5회·수련 3회 부활 횟수를 서버 `RunRuntime`이 보유한다. 공략 중 사망한 참가자가 재생성되면 같은 공략 발판으로 복귀하고 생명력 35%를 적용한다. `compileJava compileClientJava --no-daemon` 통과. 전멸 판정·보스/화로·클리어 월드 트리거는 계속 구현한다.
2026-09-27 7단계 완료: 폐봉수대 ACTIVE 공략은 재접속 때 DB에서 복원해 같은 공략 발판에 다시 연결한다. 서버 런타임은 입장 좌표, 난이도별 부활 횟수, 마지막 부활 소진 뒤 DB 실패 확정 기반을 소유한다. 보스·화로 콘텐츠는 다음 확장 단계다.
2026-09-27 8단계 진행: 폐봉수대 입장 시 철문수장 좀비 보스를 서버가 생성한다. 처치 뒤 봉수로 화로 3개를 생성하고 4초 정화 뒤 원혼봉수장을 생성한다. 최종 보스 처치는 서버가 공략 완료·주간 횟수 확정과 경험치 500 보상을 처리한다. `compileJava compileClientJava --no-daemon` 통과.
2026-09-27 8단계 완료: 철문수장·화로·원혼봉수장의 서버 공략 상태를 구현했다. 화로는 반경 내 4초 유지, 1/2인 1명·3/4인 2명 동시 정화로 판정하고 수련 보스 체력 1.38배를 적용한다. 최종 보스 처치는 DB 공략 완료·주간 한도·경험치 500 보상을 한 서버 경로로 확정한다.
2026-09-27 9단계 완료: `/party invite <플레이어>`·`/party accept`·`/party leave`로 최대 4명 준비 파티를 구성한다. 방장만 공략을 시작하며, 서버가 온라인 파티원의 활성 캐릭터를 고정 명단으로 예약하고 같은 공략 ID·좌표에 입장시킨다.
2026-09-27 10단계를 완료했습니다. V013 보상·보관함과 V014 전 원장을 추가했습니다. 공략 성공은 같은 DB 트랜잭션에서 파티 전원에게 초행/수련별 전·연철석·봉수패를 지급하고, 난이도별 최초 완료 때만 장비 선택 상자를 보관함 이벤트로 생성합니다. 완료 재전송은 공략 보상·원장·보관함을 중복 반영하지 않으며, 온라인 참가자 전원에게 경험치 500과 프로필 갱신을 전송합니다.
2026-09-27 11단계를 완료했습니다. V015로 공략 45분 기한과 5분 정지 만료를 저장합니다. 마지막 참가자 접속 종료는 PAUSED로 전환하며, 재접속의 기존 공략 복원 경로가 자동 재개합니다. 개인 부활 소진은 파티 전멸일 때만 실패를 확정합니다.
2026-09-27 12단계를 완료했습니다. 장비 재련은 5등급 확률과 실패 보정을 저장하고, 전 차감·원장을 같은 트랜잭션으로 처리합니다. 보관 장비를 원본으로 하는 계승은 동일 품목·레벨 조건에서 원본을 소모하고 강화·기존 크레딧의 70%를 대상 전용 잔액으로 이전하며 요청 재전송을 막습니다.
2026-09-27 13단계를 완료했습니다. V013~V020 마이그레이션과 장비·공략·보상·파티 검증을 전체 실행했습니다.

2026-10-08 MDF-3 추가 확인(worker-oscar-main): 기존 Java 검증 3개 exit 0을 재사용(소스/산출물 이후 변경 없음). PostgreSQL select 1을 직접 재확인해 exit 0. 실행 중 Java 프로세스 0개이며 실제 F6 플레이는 미검증입니다. 소스 수정 없음. 근거: verification-mdf3/OSCAR_CURRENT_REVIEW.md.


2026-10-08 F6 자동 플레이 검증: BLOCKED. F6 → RunEnterRequest → RunRepository.enter → RunRuntime.enter 경로를 정적으로 확인했습니다. 봇 패키지 다운로드는 EACCES, 오프라인 Gradle은 Loom 플러그인 미발견, 직접 Fabric 서버 실행은 프로젝트 경로 정규화 AccessDeniedException으로 막혔습니다. 실제 맵·보스·보상·주간 횟수 검증과 DB fixture 생성은 미실행이며 게임 코드·원본 서버 설정은 변경하지 않았습니다. 자체 실행 프로세스의 정리/조회도 접근 거부되어 잔존 여부 확인이 필요합니다. 증거: verification-mdf3/F6_AUTOPLAY.md.
2026-10-08 F6 실서버 1인 루프 검증(worker-oscar-f6h): 입장·일시정지/재개·부활·실패(FAILED, 횟수 0)·화로·완료(COMPLETED, 횟수 1, 보상 1건) 확인. 결함 수정 4건: 속도 제한 초기값 오버플로, 치명 사망 시 부활/실패 미처리(AFTER_DEATH), 재생성 시 프로필 수정치 소실, 보스 디스폰. 보스 처치는 바닐라 피해·HP 상한(1024)으로 1인 실전 불가해 서버측 검증. `.gitignore`의 `run/`이 run 소스 패키지를 무시하는 문제 미해결. 근거: verification-mdf3/F6_AUTOPLAY.md.


2026-10-08 MDF-5 완료: `.gitignore`를 `/run/`으로 좁혀 Java run 패키지 10개를 수정 브랜치에서 추적했습니다. 구 달마루 JAR은 보관하고 개발 실행 래퍼에 기동 전 차단을 추가했습니다. TRAINING 실제 패킷 입장·4번째 사망 실패(count 0/보상0)·완료 DB(count 1, 100전/5석/2패/20레벨 상자1)를 확인했습니다. 보스 처치 2회는 서버측 검증이며 실전 처치 PASS는 아닙니다. 봇/서버 exit 0, 자체 Gradle 데몬 종료·잔존 Java 0. 수정 커밋 94a3406819ec38e202bc8b1999fc4739bcfe6858 / oscar/mdf5-runtime-training-20261008. 기존 main HEAD/공유 스테이징 보존. 상세: verification-mdf3/MDF5.md.

- 2026-10-08 MDF-5: 승인 브랜치를 로컬 main에 --no-ff 병합(2ca4aa9bc62af65bdf6d2a8c2dff15c7b5695bd2), 충돌 없음. 기존 작업본/스테이징 보존; origin push 미수행. 기존 server-project/.gitignore·README.md 스테이징은 HEAD와 달라 후속 커밋 전 검토 필요.

- 2026-10-08 작업 트리 정리: 기존 문서(5ab289b)·서버와 autoplay 소스(bdea474)를 main에 기록했습니다. MDF-5 /run/ 규칙과 개발 실행 안내는 유지하고 실행 로그·로컬 산출물은 추적 제외했습니다. 파일 삭제·push·서버 기동은 하지 않았습니다. TEST_RESULT.md 원문은 기존 자격증명 기록 때문에 미커밋으로 보존합니다.
- 다음 작업 추천: CTP-001 5절의 1인 초행 수동 완주를 막는 전투 피해·보스 체력 상한을 먼저 확인하고, 우회 명령 없는 전투부터 상자 개방까지 검증합니다.

- 2026-10-08 MDF-8: 보스 설계 체력의 바닐라 상한 적용, 바닐라 피해 경로와 RPG 공식 미연결, 실제 장비 공격력/방어력 정의 부재를 확인했습니다. 새 브랜치 oscar/mdf8-solo-clear-20261008에 진단을 기록합니다. 기존 계산기·15레벨 수치 대조 PASS(740HP, 피해52, 보스208/277타, 초당1타 가정485초). 제품 코드는 변경하지 않았으며 설계 유지안/바닐라 수치 조정안 중 선택을 Changsik에게 요청합니다. 실제 완주 미검증. 상세: verification-mdf3/MDF8.md.

- 2026-10-08 MDF-8 A안 기반: 실제 EQUIPPED 조회, 명시적 10/15/20레벨 장비 수치와 능력치 예산, 1인용 RPG/엔진 단위 어댑터를 구현했습니다. 자동 지급 없음. 소유권/슬롯/레벨/740HP/피해52/208·277타/보스 체력 왕복 독립 Java assertions PASS. 전체 피해 경로 연결과 엔진 검증은 진행 중입니다.

- 2026-10-08 MDF-8 A안 완료: 실제 장착 장비·RPG 체력/피해·기본 공격/기술/보스 경로 연결. 컴파일·장비/계산 assertions PASS, 서버측 체력 경계 540/720/993.6 및 피해 2.6 PASS. 서버 exit 0·Java 0·설정값 보존 확인. 실제 완주·다인·회복/보호막 미검증, Jim QA·Creed 리뷰 대기. 상세: verification-mdf3/MDF8.md.

- 2026-10-08 MDF-8 보안 후속: tools/autoplay/server-run.js의 DB 비밀번호 폴백 제거. DALMARU_DB_PASSWORD 미설정/빈 값이면 로그 생성·서버 실행 전에 명확한 오류로 종료. node tools/autoplay/server-run.test.js PASS(exit 0): 기존 JAR 차단 및 환경변수 누락/빈 값 검증, 실제 서버 미기동. 이력 재작성·push 없음; 과거 이력 처리는 사람 결정 대기.

- 2026-10-09 MDF-8 F1 수정: 장비 DB 응답을 서버 스레드에서 현재 UUID 플레이어에 적용하여 부활 전 entity 갱신을 방지합니다. 기존 세션·캐릭터·revision 검증 유지. compileJava/compileClientJava/testClasses/verifyEquipmentRespawn PASS; 기존 콜백은 재현 시험 실패, 수정 콜백은 새 entity에 적용·HP 비율 35% 유지 PASS(서버/전투 대역 사용, 실제 부활 미검증). TEST_RESULT.md 불변. e HEAD 삭제; 이력 정리는 원격 문서의 동일 문자열 때문에 god 지시로 보류.

- 2026-10-09 MDF-8 push 완료: 원격 작업 브랜치 99849859b270bb6984d5379275ce02395353a871 확인. autoplay 실서버 검증은 DALMARU_DB_PASSWORD 환경변수 없음으로 BLOCKED, 서버/봇 미기동·god에 제공 요청. 결과는 verification-mdf3/MDF8.md 작업본에 기록.

- 2026-10-09 MDF-8 autoplay: 서버/봇 장착HP37·부활35% 기대값 확인, 실제 DB 지연을 가로지른 부활 후 현재 entity HP34→37, 보스HP540/720·보상1회/재전송추가0 서버측 검증. 발판 지형 겹침·질식 FAIL, 명령 없는 완주/정밀 회복은 수동 필요. 서버/봇exit0·자체Java/Node정리·설정 보존. 문서 작업본: verification-mdf3/MDF8_AUTOPLAY.md. 제품 코드/TEST_RESULT 변경·커밋·push 없음.

- 2026-10-09 MDF-8 지형 질식 수정: 지도 내부 지형을 생성 전 비우고 구조물/외부 보존. 고체 지형 회귀(기존실패/수정PASS)·컴파일PASS. 기존 봇 survival, 수동air처리 없이 새spawn74.1초·질식/사망0·Health유지 서버측 검증(보스NoAI분리). 서버/봇exit0·자체Java/Node0·설정/TEST_RESULT보존. 상세: verification-mdf3/MDF8_AUTOPLAY.md. push 없음; 캐시3개 보존·경로 보고.

- 2026-10-09 MDF-8 수동 플레이 준비: 5734da8 새 jar 빌드·서버 기동 PASS(25565 LISTEN), 지정 계정 그래픽 클라이언트 실행·준비 봇 접속/선택 PASS. 기존 15레벨 전사/장비8개 재사용, 액티브 기술4개1랭크·생존모드·초기HP37 준비. 서버는 god 종료 지시까지 유지. 정상 전투 완주는 사람 진행/미검증; 안내 hive/research/MDF8_MANUAL_PLAY.md. 제품 코드/TEST_RESULT 불변, commit/push 없음. 서버 설정 수동 변경 없음; 기동 시 날짜 주석 자동 갱신.

- 2026-10-09 MDF-8 사람 제보 후속: 프로필 버튼 넘침·입장중 중복요청/모호한 실패문구·거리 비례 보스밀침 수정. 제품 메서드 대역 회귀/컴파일 PASS; 기존 UI/밀침 assertion 실패 재현. 실제 이탈 원인 최종 확인/실전 검증 미완료. 이전 서버 유지 중이며 god에 서버·클라이언트 재시작 승인 요청. TEST_RESULT 불변, commit/push 없음. 상세 verification-mdf3/MDF8_MANUAL_FIX.md.

- 2026-10-09 MDF-8 제보 수정 반영: god 재시작 승인 후 자체 서버 exit0/클라이언트 이미 종료 확인·잔존 자체서버데몬 정리. 수정 jar 빌드 PASS, 서버32488/클라이언트32052 재기동·Minecraft 상태응답/렌더 초기화 확인. UI·입장응답·밀침 실제 재플레이는 god가 Jim/사람에게 배정. TEST_RESULT 불변, commit/push 없음.

- 2026-10-09 MDF-12 머지 전 안전 수정: O01~O04·O12~O15·C17·C21/J21·J12·J18~J20 구현. 세대/프로필 보존, 강화 비용·귀속·장착, 캐릭터별 바닐라 상태, 공략 보상XP 원자 지급, 부활/재접속/정지·만료, 이동·대상·구역 경계와 종료 복구를 수정했습니다. 컴파일·임시 PostgreSQL V001~V021 fresh migration·DB/런타임/수동제보/지형 회귀 PASS. 실제 서버 재기동·실제 DB V021 적용·던전 입장 미수행; TEST_RESULT.md 해시 보존·commit/push 없음. 마을 경계 등록, +6 이상 강화 가격 확정, Creed 리뷰/Jim 실전 QA 필요. JAR SHA256 FACF5CA7EFB2E13B819344D6093B66F7673F0C615ED77A0F35DB055885D2D66B. 상세: hive/research/MDF12_PREMERGE_FIX.md(공유 hive).
- 2026-10-09 MDF-12 리뷰 R1~R6 수정: 프로필 DB revision·역순 응답 차단, 전환 전 checkpoint/NBT 소유 표식·로그인 복구, 장비 ID 순서 변경 시 버튼 재생성, 접속/해제 DB 처리의 서버 스레드 순서 보장, 오프라인 복귀 모드 저장·NBT 저장 후 ack, 지도 생성 전 지형 파일 journal·시작 복구·잔존 개체 태그 정리. 각 R1~R6 수정 전 FAIL/후 PASS, 컴파일·신규2종/기존4종 회귀·jar PASS. V022는 임시 DB 기존 synthetic schema에만 적용; 실제 V021/V022·마을 등록·재기동 보류. TEST_RESULT 불변·commit/push 없음. 새 JAR SHA256 36F1F19AB18345226B992D1DC86A8CE49A8CC3A475F79E42DBCAB04026B96C76. 구 데이터의 표식/모드/지형 기록이 없으면 수동 복구·실전 QA 필요. 상세: 공유 hive/research/MDF12_PREMERGE_FIX.md R1~R6 절.
- 2026-10-09 MDF-12 N1/N2 수정: JOIN 복구·DISCONNECT pause·복귀 ack를 단일 별도 DB 큐로 이동, 원래 state/player/connection 일치 검사·세대 발급 FIFO·완료 전 disconnect의 pause 유지. 계정/캐릭터/공략 JDBC connect/login1초·socket2초·query250ms·lock200ms 제한. 수정 전 틱 정지/늦은 콜백/세대 역전/무제한 lock FAIL, 수정본 신규2종+기존6종·컴파일·jar PASS; 실제 임시 DB lock 거부233ms·세대불변. 소유표식 없는 구 NBT 불일치 및 구 복귀 mode NULL의 fail-closed 검사 PASS. 실제 DB 행 수는 DALMARU_DB_PASSWORD 없음으로 BLOCKED(0건 추정 금지); 실제 DB 적용·재기동·commit/push 보류, TEST_RESULT 불변. 새 JAR SHA256 2A19053ED3AF22359E500FDCC8F1C172395109735ADD829C9A99F9363E66C58B. 상세: 공유 hive/research/MDF12_PREMERGE_FIX.md N1/N2·V022 기존 데이터 절.

- 2026-10-09 MDF-12 N3/N4/N5 수정: 같은 handler의 JOIN 대기 중 부활은 현재 player로 복구, COMMIT 결과 불명은 원본 가방 복원 대신 소유 표식/가방 격리 후 접속 종료, 복귀 ACK는 정확 run/character/account/세대로 제한. 수정 전 N3/N4/N5 FAIL 재현, 수정본 기존8개+신규 boundary 검사/컴파일/jar PASS; 마지막 로깅 보완 후 boundary/jar PASS. TEST_RESULT SHA 불변, 임시 PostgreSQL 소유 경로 확인 후 종료 및 Java/Javac 잔류0. 실제 DB/서버/V021·V022/재기동/commit/push 없음. JAR SHA256 3D4D7BFFD80E037E551DE436BA2F46396642958DF8AC7CD7CBEF5BE1465C74D4. 실제 사망·격리/NBT 재접속·소켓 단절·오프라인 복귀 QA 및 기존 데이터 확인은 보류. 상세: 공유 hive/research/MDF12_PREMERGE_FIX.md N3/N4/N5 절. 코드/허용 검증 COMPLETE, 운영 적용·실전 QA 포함 전체 PARTIAL.
- 2026-10-09 MDF-12 N6 수정: 미확인 terminal 복귀가 있는 참가자는 새 입장/request replay 차단, 재접속 복귀·저장·정확 ACK 후 재시도 안내. pending의 참가자/공략 행 잠금으로 만료 경계 보호. 수정 전 임시 PostgreSQL 입장 허용 FAIL, 수정본 기존9개 검사+N6·컴파일/jar PASS, 정상/차단 replay·파티원 차단·이전 ACK의 새 pending 보존 추가 PASS. TEST_RESULT 불변, 임시 PG 종료·Java/Javac 잔류0. 실제 DB/서버/마이그레이션/재기동/commit/push 없음. JAR SHA256 1B180A3C90FEF48521ADD06EB086AC2DF38E6A5D2BCC541BB74A5D6F298E6539. 자동 온라인 ACK는 생략한 보고서 허용 대안이며 만료 뒤 재접속이 필요. 실제 게임·동시 경계 QA 남음. 공유 hive/research/MDF12_PREMERGE_FIX.md N6 절. 코드/검증 COMPLETE, 운영/실전 포함 PARTIAL.
- 2026-10-13 MDF-12 운영 적용 완료: 승인된 만료 PAUSED run 5a59a5ac-c070-4922-83fe-4ae91e81767a만 FAILED(rowcount1), 당시 주간1/대상보상0 유지. V021/V022 실DB 적용/schema22·월드스폰 마을(32,77,-64)/반경32 등록. 승인 JAR SHA 1B180A3C90FEF48521ADD06EB086AC2DF38E6A5D2BCC541BB74A5D6F298E6539 기동, 서버4936/래퍼18664·25565 유지. 지정 시험 계정만 콘솔 마을teleport/survival/save-all, 저장 NBT(32.5,77,-63.5)/overworld/mode0 확인·시험접속exit0. 진행중/NULL owner+snapshot/NULL mode pending 모두0, 시험장비8 유지(V021 귀속전환). DB백업·운영 안내: 공유 hive/research/MDF8_MANUAL_PLAY.md. 사람 캐릭터 위치/모드·주간/보상/물품 직접변경·던전입장·제품코드·설정 수동변경·commit/push 없음. TEST_RESULT불변; 서버properties 부팅 날짜 자동갱신. 적용 COMPLETE, 실전 UI/전투/장애복구 QA는 별도.
- 2026-10-13 MDF16/J02 1단계: 별도worktree/branch에서 C02 전투중기력회복, C03 허공기술타이머제거, C11 횡참랭크계수, J02 던전몹XP/필드좀비quest/vanilla loot·XP 차단 먼저 구현. compileJava/compileClientJava/verifyCombatConsistency PASS. 운영PID4936·원래JAR·운영DB 변경없음. 후속 전투효과/슬롯/방어/부활/몹구간 진행중.
- 2026-10-13 MDF16/J02 체크포인트 PARTIAL: 별도 branch/worktree에서 전투효과·슬롯/모드/READY·회피/방어/부활 초안 compileJava/compileClientJava PASS, CombatConsistency 모델/실제메서드대역 PASS, 임시DB Loadout owner/세대/replay/ACTIVE/frozen검사 PASS. V023 임시DB만, V024 파일만. J02 roster/spawn/구간·전체회귀·실제mixin/packet/안전부활/GUI 검증은 남음. breaker 작업토큰 상한 경고로 god에 진행방향 요청. 자체 임시PG 소유경로확인 후 종료, 운영PID4936만 유지/원래JAR·운영DB 불변. 상세 공유 hive/research/MDF16_J02_IMPLEMENTATION.md. 추가commit/push없음.
- 2026-10-13 MDF16/J02 구현 완료(운영 미적용): J02 6종/24+2/순차 그룹·화로·소환·cleanup, C05/06 안전바닥/안전점DB, C01 전원READY/준비UUID/세션·비동기응답 경합/취소 UI 연결. 단계 검사 PASS, 기존 회귀 6개 fixture 실패는 수정 후 해당6개 PASS, 실제 격리 Minecraft 몹·그룹·소환·cleanup/같은방 안전바닥 PASS. 최종 assemble PASS. 운영 PID4936/JAR SHA256 불변, 운영 DB 미접근, V023/V024는 임시DB만. 추가commit/push 없음. 실제 클라이언트 UI/키 입력/동시접속과 실제 피해·보상·부활 타이밍은 Jim QA 필요. 상세 hive/research/MDF16_J02_IMPLEMENTATION.md.

- 2026-10-13 후속 QA: 작은UI폭/HUD기술슬롯폭/미사용문자스킬키 제거, profile미준비입장차단. 실제발견한필드부활대기중안전점덮어쓰기는deathsnapshot+spectator대기+disconnect/종료복원으로수정. 실제client렌더/주입키라우팅·4인packet·필드3초/HP50%/기력reset검사 PASS. 관련focused회귀/assemble/diff검사 PASS. 상세 verification-mdf16/QA.md. 운영미적용/추가commit없음. 물리키·4인완주·loot/화로/던전면역플레이QA남음.

- 2026-10-13 4인통합 검증PASS: 실제4bot/서버/DB로24+2·그룹문/화로4초·2인동시/태그Zombie loot·XP·quest차단/던전35%HP·25%기력·3초면역/완료보상4개·주간1회·복귀/지형/개체cleanup. 시험damage/protection으로진행했고수동밸런스는미검증. 제품추가변경없음. 상세 verification-mdf16/FULLRUN.md. 운영/Git미조작.


- 2026-10-13 MDF16 ?? R1-R5 ??: ??? ?? ???, unloaded mob ?? ??, DB ?? ? ?? ?? ???/?? ???, ?? ranged ?? ??, ??? SLOWNESS ??? ??. `compileJava compileClientJava` ? `verifyReviewFixBoundary` PASS. R6-R9 ??? shared `MDF16_J02_IMPLEMENTATION.md`? ?? ??. ?? ??? ????? ??.


- 2026-10-13 ??? N1 ??: ?? ?? ??? ?? run? PAUSED ???? ???? ENTER request/generation/current account generation? ???? stale callback? ??? run ??? ??. ?? PG ? ??/??? ?? PASS. DB ?? ?? ??.

- N1 ??: ??? DB?? ?? ??? ???? ? ??? ??? ????? ??. ??? ?? ???? ?? ??? ? ?? ??. `verifyRunEntryCancellation` ?? PASS.

- Review3 ?? ??: ?? ??? ?? account generation? ??? ??? ?? ENTER tuple? ??. reconnect ??? ?? ?? ??? ???? ?? generation tuple? ??. ?? DB ??? ???? ??? ?? ??. ?? ??? ?? ??? PASS.
- 2026-10-13 MDF16 Review4 N1-N3: `verifyRunLifecycleOwnership`, `compileJava compileClientJava`, `git diff --check` PASS. UUID별 PREPARING/ACTIVE/CLOSING/CLOSED 수명주기 소유, 실패/종료 후 재생성 차단 및 JOIN 재접속 제한을 반영했다. ACTIVE 요청 재생은 준비 검증보다 먼저 동일 owner와 전체 현재 파티 참가자 일치를 확인해 응답하며, 거절 경로에서 기존 활성 런을 닫지 않는다. 운영 서버/DB 미접속, 배포·커밋·푸시 없음. 실전 동시 접속 및 종료 경합 QA는 별도 필요.

- 2026-10-13 MDF16 Review5 N4/N5: `verifyRunLifecycleOwnership`, `compileJava compileClientJava`, `git diff --check` PASS. JOIN restoration failures now disconnect only that participant and preserve shared run state. `closeAll` continues across per-run failures and reports accumulated errors; server shutdown independently attempts DB cancellation even when runtime cleanup reports errors. No live server/DB or deployment was used. Live multi-client and shutdown-failure QA remains outstanding.

- 2026-10-14 MDF-P1 S01/R10: field mode countdown now uses the later automatic/manual expiry; fixed town/dungeon modes show no return countdown. verifyCombatConsistency (manual entry/decay/expiry/cancel/overlap/fixed mode/old long deadline) and compileClientJava PASS; compileJava ran as dependency. No migration/protocol/layout/live-server change. Independent Codex/Creed/Jim review pending; P1 ongoing.

- 2026-10-14 MDF-P1 S02/R6: hostile same-domain monster/aggro/run entity policy now gates actual/terminal damage, protected hits and RPG target selection. Environment/passive/party/cross-run actions do not refresh combat; valid fully absorbed shield hits do. Evasive passive activation also requires a valid hostile hit. verifyCombatConsistency/compileClientJava PASS (11s, compileJava included). New real protect-body fixture exercises 8 valid/invalid guard/dodge/shield/zero cases; hostile policy checks included. No migration/protocol/live access; independent review pending.

- 2026-10-14 MDF-P1 S03/R7: field revival validates active point, same-dimension towns, other registered towns, then world entry; missing/malformed dimensions are skipped and existing safe-floor validation is retained. Character checkpoint storage remains unchanged. verifyFieldReviveBoundary/compileClientJava PASS (8s; compileJava previously passed). New real selector-body fixture covers 7 fallback paths. Updated stale boundary fixture for activeCheckpoint ownership/startPending invalidation. No migration/live access; independent review pending.

- 2026-10-14 MDF-P1 S07/J15 (independent slice advanced): run reservation week is now the Thursday date after shifting KST time by six hours. Stored run/clear/replay week IDs remain untouched. verifyRunEncounterRules/compileClientJava PASS (9s; compileJava included), 10 cutoff/next-week/year-boundary cases. No migration, DB access or live deployment; independent review pending.
- 2026-10-14 MDF-P1 S05a/C18: added stamina/cooldown/rank1-5 effect tooltips for all24 skills; maximum-rank learning buttons disabled and update on rank changes. verifySkillPresentation/compileClientJava PASS (10s). No initial grants, migration or live deployment. Slot locks remain S05b; independent QA pending.
- 2026-10-14 MDF-P1 S05b/C01: new lazy loadouts contain canonical active4 IDs without learning grants; unlearned screen/HUD slots show gray locked status. Existing rows/empty layouts retained. Update validation permits only unchanged unlearned positions; new equip/move/duplicates rejected. Character ready/selection fetches ranks. verifySkillPresentation/verifyClientScreenBounds/compileClientJava PASS (11s). No migration/live; independent QA pending.
- 2026-10-14 MDF-P1 S04a/R8/J09: server-thread vanilla respawn commands gated at100ticks; eligible dead connected dungeon players auto-request vanilla respawn at300ticks. Existing health35/stamina25/count/party failure retained; old player processing stops after replacement. verifyRunRespawnBoundary/verifyRunEncounterRules/compileClientJava PASS (6s). Initial compile failed after a support edit used the wrong cwd; corrected before successful validation. UI follows S04b, runtime Mixin/independent QA pending; no migration/live.
- 2026-10-14 MDF-P1 S04b/R8/J09: vanilla death-screen Mixin shows server revive count, click/auto countdown and spectator status; button unlock uses server state. State payload sent on death/20tick/respawn and reset on connection/alive. Development protocol29; live28 untouched. PASS verifyPremergeRuntime/verifyRunRespawnBoundary/verifyRunDeathScreen/compileClientJava (10s). Existing premerge fixture initially lacked keepRegionLoaded/entity movement/group fields; corrected alongside new auto/deathTick fixture support. Creed S04a blocker0 received; four integration risks tracked externally. No DB/migration/live/human play; independent S04b QA pending.
- 2026-10-14 MDF-P1 S06a/C19: loadout guards character/selection request floor/revision/equal-revision response order. Unrelated query does not release pending edits; lost edit stays locked until10s snapshot recovery; lost initial queries also retry. Rank responses accept latest query only, retry at100ticks, invalidate on selection. PASS verifyClientReplyRecovery/compileClientJava (10s), actual client classes. Learning mutation timeout and further small-screen UI remain S06b; no DB/protocol/live changes.
- 2026-10-14 MDF-P1 S06b/C19: lost reset/profession/learning replies retry immutable original request ID/body at100ticks; pending remains locked until matching reply. Selection cancels pending and rejects foreign profiles while request counters remain monotonic. Learning UI disables with no points/pending. PASS verifyClientReplyRecovery/verifySkillPresentation/compileClientJava (10s), actual profile state fixtures. C20 equipment/profile bounds remain S06c; no protocol/DB/live changes.
- 2026-10-14 MDF-P1 S06c/C20: minimum supported logical GUI320x180. Equipment adapts width and pages by available height, retains empty/shrinking/resize controls and action IDs. Profile compresses nine rows; death countdown also fits180px height. PASS verifyClientScreenBounds/compileClientJava (7s) and verifyRunDeathScreen/compileClientJava (8s). First bounds fixture compile failed from missing profile navigation stub, corrected. Actual human GUI resize not run; independent QA pending. No DB/protocol/live changes.
- 2026-10-14 MDF-P1 S09a/O26: enhancement results carry stored original success/enhancement/failure separately from latest equipment; replay wire values use stored scalars. Client acknowledgments only show2s notice and trigger ordered latest inventory query, never overwrite gear; selection invalidates prior gear replies. PASS verifyEnhancementReplay/verifyClientReplyRecovery/compileClientJava (9s), dedicated oscar_p1_fixture schema24. Initial fixture cleanup FK failure corrected; leftover test account cleaned, fixture accounts0. No new schema/live migration/protocol/deployment; O28 journal remains S09b, independent QA pending.
- 2026-10-14 MDF-P1 S09b/O28 phase1: UUID RequestEnvelope canonical SHA-256 body hash, authenticated account/active-character/generation journal, immutable result/event/application state. Enhancement domain/legacy adapter commits journal and resource changes together; UUID retries preserve original legacy correlation. V025 expand-only, fixture schema25 only; production/live unchanged. PASS verifyRequestJournal/verifyEnhancementReplay/compileClientJava (10s), concurrent UUID duplicate executes once, rollback/body/owner/generation/recovery-ack/legacy compatibility. V025 rerun PASS after correcting an initial relative-path error; fixture accounts0/requests0. Client UUID wire/other writers/actual world application recovery remain S09c+ and M11; O28/P1 PARTIAL, independent QA pending.
- 2026-10-14 MDF-P1 S09c/O28 wire: development protocol30 adds server generation/character context, bounded UUID OperationRequest and original-result/event/state receipt. Enhancement routes through journal; legacy endpoint retained. Client exact100tick retry/UUID-correlation-context matching/selection reset/latest inventory; uncertain DB outcome keeps same request recoverable. PASS verifyClientRequestEnvelope/verifyOperationWire/verifyRequestJournal/verifyEnhancementReplay/compileClientJava (14s). Other writers and actual world ACK/reconnect recovery remain next slices/M11. No schema change beyond fixture25, production/live untouched; running-server/human wire QA pending.
- 2026-10-14 MDF-P1 S09b review correction: god09:24 message Creed PASS/codex minor1. Reproduced confirmed-result Gson equality collapsing9223372036854775806/9223372036854775807 (FAIL), switched to exact normalized JSON string comparison using existing BigDecimal canonicalization. New single regression proves changed large integer rejects without SQL; PASS journal result/journal/enhancement/compile (13s). Separate corrective commit; no schema/protocol/live change. Other economic writers not yet migrated, independent fix verification pending.

## 2026-10-14 MDF-P1 S10a
- Versioned immutable JSON catalog consumed by equipment69 templates, tier bonuses, enhancement prices/chances/pity/scaling, and existing zombie quest goal/XP. Startup rejects invalid definitions; current numerical values preserved.
- Quest version pilot-1 retained to prevent reward re-grants; bundle/run manifest pilot-j02-1. Disabled equipment/quests blocked. Quest status now reads configured goal.
- PASS content catalog/enhancement rules/server-client compile (11s), diff check. No migration/protocol/deployment/production DB changes.
- O27 remains PARTIAL: skill refs use existing runtime capability; full skill definitions/display metadata, run snapshot and J02 mob data remain subsequent slices. Independent Creed/Jim review and human play pending.

## 2026-10-14 MDF-P1 S10b1
- New database reservations persist catalog version and immutable JSON snapshot. Archived reader checks ID/version/manifest/activation; unknown legacy snapshot rejects rather than substituting current definitions.
- V012 already has content_version NOT NULL DEFAULT pilot-1 (earlier summary was incorrect). V026 preserves that label and NULL legacy snapshots, adds snapshot and immutable ID/version/snapshot trigger; no backfill/contraction.
- PASS fixture reservation/replay/archived read/immutability/state update/missing and mismatch rejection/legacy preservation/migration rerun plus compile (31s). oscar_p1_fixture schema26 only; production unchanged.
- Runtime snapshot consumption/J02 mob data are S10b2; M10/O27 and independent QA remain PARTIAL.

## 2026-10-14 MDF-P1 S10b2
- J02 six mob archetypes/24 roster/party scales/boss HP now versioned JSON; entry loads the stored DB catalog on the lifecycle executor and pins it in Encounter before world mutations. Group/spawn/defense/attack/boss consumers read that snapshot; changed snapshot on existing encounter rejects.
- Preserve old numeric values/AI archetype behavior/loot and XP rules. Immutable deep rosters; invalid kinds, disabled refs, zero timing/scales/boss HP and commander placement rejected.
- S10b1 Creed PASS received. Review condition handled: resume safely fails legacy ACTIVE/PAUSED with snapshot NULL, retains return checkpoint and prior rewards; terminal records do not need frozenContent. No guessed definitions/backfill.
- PASS catalog24 invalid inputs/current and archived values, J02 roster/scaling, actual runtime lifecycle/pin/change rejection, DB legacy return/ACK/finished record/reward preservation and migration rerun, server/client compile. Fixture accounts0/runs0/schema26.
- No new migration/protocol/live change. O27 full skill/display definitions and broader per-run equipment/skill definition consumers remain; M10/P1 PARTIAL pending remaining scope and independent QA. Missing legacy return mode remains pre-existing manual recovery requirement; no invented return mode/coordinates.

## 2026-10-14 MDF-P1 S10c1
-24 validated skill definitions now contain display, content/schema revision, executable profession/kind, weapon profiles, fixed pilot unlock/rank policy and cast energy/cooldown. Canonical JSON order preserves default active4 slots.
- SkillDefinition API reads catalog names/descriptions/kinds;16 actual cast methods read costs/cooldowns without changing checks/map ownership or existing numbers.
- Content schema2 adds full metadata; schema1 pilot-j02-1 snapshots resolve fixed schema1-skills.json baseline rather than newer display/tuning. Old resources/data preserved; unknown schema1 revision rejects.
- PASS skill metadata/schema1/12 invalid inputs/16 actual cost-cooldown boundaries, presentation24, catalog, combat/runtime/DB snapshot regressions and compile. No DB migration/protocol/live change.
- O27 effects and wider display/per-run routing remain S10c2+; O28/M08/M11-M14 follow. P1 PARTIAL, independent QA requested. S10b1/S10b2 Creed and Jim group5 PASS received.

## 2026-10-14 MDF-P1 O27 duration correction
- Before effect-definition extraction, found actual rank5 smoke90ticks vs specification80ticks and shackle80ticks vs specification60ticks. Corrected only duration interpolation; retain existing target filters/control mechanism/amplifier and binding skill behavior.
- PASS combat consistency/server-client compile23s and diff check. Endpoints smoke50/80 and shackle40/60 plus timed control expiry tested; live vanilla event/GUI not tested.
- O27 definitions/per-run consumers and later P1 stages still in progress. Separate correction commit, no DB/protocol/deployment change.

## 2026-10-14 MDF-P1 S10c2
-24 skill effect endpoint tables now validated schema3 content: damage/passive bonuses/health/stamina/shield/control/mark/movement values consumed by existing handlers. Geometry, target filters, immunity checks and ability kinds retained; no interpreter/new abilities.
- schema1 reference and schema2 metadata snapshots retain fixed historical effects (smoke90/shackle80 at rank5); new schema3 uses corrected80/60. Existing metadata/numerical contracts preserved except prior separate duration correction.
- Marks capture bonus/duration at cast rather than recalculating newer tuning. Shield API accepts explicit lifetime while old160tick adapter remains. Parameter maps immutable and capability keys exact; negative/decreasing/invalid timing/percent/movement values reject.
- PASS skill metadata/effects/schema1-2,16 actual casts, catalog24 rejection cases, actual combat/protection/runtime/UI/DB snapshot gates and compile32s. No migration/protocol/production changes.
- Per-run combat/equipment definition routing and other display metadata remain S10c3+ before O28. Missing posture model remains existing design limitation: rising strike preserves current knock-up behavior; no unrequested model fabricated. P1 PARTIAL/QA pending.

## 2026-10-14 MDF-P1 S10c3
- Combat catalog provider resolves the player's owned RunRuntime Encounter; outside run current catalog, missing mapped Encounter fails closed. Same pinned object serves cast/effects and equipment stats; no second mutable content cache.
- PilotEquipment overload consumes supplied item/bonus/enhancement tables. Existing party entry installs all runtime owners then refreshes profiles with existing health/stamina-ratio preservation; field equip API remains current catalog.
- PASS actual provider-backed16 casts, archived energy21 vs current20, actual run pin/changed rejection/closed fallback, archived item+bonus+scale stats77/6 vs current69/4, combat/runtime/catalog/DB gates and compile26s.
- No migration/protocol/production changes. Remaining O27 common display metadata/validation before O28; P1 PARTIAL and independent QA pending. Live world/profile attribute installation not tested.

## 2026-10-15 MDF-P1 S10c4
- Common ID/schema/revision/display/enabled metadata validated for bundle/equipment templates/quest/run/mob/enhancement;69 generated equipment labels and quest/run UI use catalog display. Unknown/legacy item IDs retain original labels.
- schema4 expands metadata while schemas1-3 retain old display behavior. New content revision pilot-j02-2 and corrected smoke/shackle skill revisions pilot-2 distinguish changed definitions from historical pilot-j02-1; legacy rows/snapshots untouched and quest pilot-1 retained.
- Reject duplicate/missing/blank/mismatched metadata, unsupported critical-table/part disable and skill weapon subset unsupported by current handlers. GUI quest fixed width360 overflow at320x180 replaced with existing adaptive-width pattern.
- PASS definitions30 invalid cases/skill metadata-effects-archive/server-client compile, DB version/archive/immutability, actual five screen layouts320x180~960x540. Fixture accounts0/runs0.
- O27 code slices complete for assigned J02 definition/version/display scope; independent QA pending. O28 next, then M08/M11/M12/M13/M14. Whole P1 PARTIAL; existing posture-model limitation recorded separately.

## 2026-10-15 MDF-P1 S09d1
- Skill learning uses common UUID/hash journal in the same point/rank/legacy-request transaction. Old long API adapts deterministically; changed correlation reuses stored original legacy ID. Receipt/original rank separate from coherent latest profile+ranks under existing profile lock.
- Actual stored profession/level/skill-point/max-rank checks authoritative; cached profession cannot grant foreign-class skills. Legacy server response merges only increasing selected-character ranks, preventing old replay/reverse response rollback without coupling to unrelated profile updates.
- PASS actual fixture UUID/legacy/concurrent charge-once/original-vs-latest/body/generation/profession/level/after-debit SQL failure rollback, exact response-cache helper including unrelated profile update. Final accounts0/requests0; compile and large-integer journal regression PASS.
- No new SQL/protocol/live changes. Skill UUID wire/client retry follows S09d2; other mutation writers and actual application ACK/recovery remain. Merge shortcut requires revisioned snapshots if future rank reset/revoke is added; current pilot has no such writer. P1 PARTIAL/QA pending.

## 2026-10-15 MDF-P1 S09d2
- learn_skill now uses existing generic UUID operation wire. Legacy receiver delegates same helper; server derives executable profession then validates DB and sends latest monotonic profile before original-outcome receipt.
- Client common tracker exclusively retries same envelope; typed skill retry delegated by clearing its request object. Missing context cancels pending UI; completion correlates ID and does not install original rank, querying latest ranks/loadout instead.
- PASS actual receipt replay/reject/malformed/wrong skill/noninteger/rank6/correlation parser, actual typed retry delegation, generic retry/context/selection and backend journal gates+compile19s. No new packet format/protocol/migration/live change.
- Other O28 writers and actual event ACK/reconnect recovery remain. P1 PARTIAL and independent QA pending. Prior S09d1 commit e165726; this wire slice follows it.

## MDF-P1 S09e1 (2026-10-15)
- O28 능력치 투자: UUID 봉투·저널을 기존 long 호환 경로와 같은 트랜잭션에 연결했습니다. 재생은 저장 원결과와 최신 프로필을 구분합니다. 과거 long 요청은 저장 스냅샷으로 저널을 생성하고 추가 차감하지 않습니다.
- 능력치 공통 wire는 다음 조각입니다. S09d1/e165726·S09d2/baff52b Creed+Jim PASS 통보 확인. 전체 P1은 PARTIAL입니다.

## MDF-P1 S09e2 (2026-10-15)
- 능력치 투자 common UUID wire 연결. 서버는 정수 본문/1점 투자/현재 세대·선택 캐릭터 검증 후 최신 프로필 먼저, 저장 원결과 receipt 나중 전송합니다. 불확실 실패는 같은 UUID 재시도를 유지합니다.
- 클라이언트는 기존 5초 대기 해제로 새 요청을 허용하는 경로를 common 요청 중 비활성화했습니다. 원결과를 프로필에 덮어쓰지 않습니다. M11 durable ACK/reconnect는 남습니다.

## MDF-P1 S09e3 (2026-10-15)
- 능력치 초기화 common UUID 저널·long 호환 연결. 초기화·환급·무료 사용 소모·저널 확정이 같은 트랜잭션이며, 원결과와 최신 프로필을 분리합니다. 과거 초기화 요청은 저장 스냅샷을 채택합니다.
- 초기화 wire/전직 및 나머지 O28 writers, M08/M11/M12/M13/M14는 남습니다. 전체 PARTIAL.

## MDF-P1 S09e4 (2026-10-15)
- 초기화 common UUID wire·기존 typed adapter 연결. 서버는 빈 본문/현재 캐릭터 검증 뒤 최신 프로필 먼저, 저장 원결과 receipt 나중 전송합니다. 불확실 실패는 동일 UUID 재시도 유지.
- 클라이언트는 typed 재시도를 common에 넘겨 중복 재시도를 막습니다. 원결과는 안내에만 사용하며 최신 프로필을 덮어쓰지 않습니다. 전직·나머지 writers/M08/M11/M12/M13/M14는 남습니다.

## MDF-P1 S09f1 (2026-10-15)
- 전직 선택 common UUID 저널·long 호환 연결. 직업 저장/초기 기술점 6점 지급/원결과·저널 확정이 같은 트랜잭션이며, 반복 UUID는 저장 직업과 최신 프로필을 반환합니다. 레벨10·의뢰 보상 선행조건 및 이미 선택한 직업 변경 금지를 유지합니다.
- 전직 wire/나머지 O28 및 M08/M11/M12/M13/M14는 남습니다. 전체 PARTIAL.

## MDF-P1 S09f2 (2026-10-15)
- 전직 common UUID wire·기존 typed adapter 연결. 현재 세대/선택 캐릭터·본문 검증, 최신 프로필 먼저·저장 직업 receipt 나중 전송. 불확실 실패는 동일 UUID 재시도를 유지합니다. 클라이언트 typed 재시도는 common에 위임하고 원결과로 최신 상태를 덮어쓰지 않습니다.
- 개발 전직 명령도 journaled 결과의 최신 프로필을 같은 세션에 반영합니다. S09e1~e4 Creed+Jim PASS/S09f1 Creed PASS 통보 확인; S09f1 Jim 및 S09f2 독립 QA는 별도 확인 필요.
- 나머지 O28 writers/M08/M11/M12/M13/M14 남음. 전체 PARTIAL.

## MDF-P1 S09g1 (2026-10-15)
- 기술 장착 변경 common UUID 저널/long 호환 연결. 저장 원래 revision·slots와 최신 장착 상태를 분리합니다. 변경 후 재생 및 ACTIVE 공략 중의 읽기 전용 재생을 허용하며 새 변경의 버전·직업·기술종류·중복·공략 잠금은 유지합니다. 과거 요청은 저장 revision-1과 slots로 본문을 검증해 채택합니다.
- 분담 변경: god 통보에 따라 그록이 별도 Dalmaru-mdf-p1-grok/grok/mdf-p1-m08(631e06e 기준)에서 M08 담당. Oscar는 나머지 O28 → M11 → M12 → M13 → M14 순서. M08은 양 게이트 통과 후 합칩니다. 장착 wire는 다음 조각입니다. 전체 PARTIAL.

## MDF-P1 S09g2 (2026-10-15)
- 기술 장착 common UUID router/client·typed adapter 연결. revision은 정확한 long 정수, 슬롯은 문자열 5개로 검증합니다. 서버는 최신 목록 먼저/저장 원결과 receipt 나중 전송하며 불확실 실패는 같은 UUID로 재시도합니다.
- 월드 편집 잠금은 새 쓰기만 거부하고 저장 결과 재생은 허용합니다. client 기존 대기 만료 조회를 common 중 위임해 단일 재시도하고, 원결과는 적용하지 않고 최신 목록을 조회합니다. 파티 준비 해제는 실제 새 변경 확정 때만 수행합니다.
- M08 별도 작업과 같은 DalmaruNetworking 파일을 사용하나 장착 router/updateLoadout 영역만 수정했습니다. 나머지 O28/M11/M12/M13/M14와 M08 합치기 남음. 전체 PARTIAL.

## MDF-P1 M12a (2026-10-15)
- 운영 지급·회수 원장 V027. 대상은 세션의 활성 캐릭터. 구리, 재료, 미사용 기술점을 같은 요청 저널 트랜잭션에서 가감하고, 누가·언제·종류·수량·사유·적용 후 잔액을 남깁니다. 같은 UUID는 다시 적용하지 않고 저장 잔액과 현재 잔액을 구분합니다. 잔액이 0 아래로 내려가는 회수는 롤백합니다.
- 구리 증감은 기존 character_currency_ledger에도 같은 저널 eventId로 남깁니다. 재료·기술점·적용 후 잔액은 그 테이블에 칸이 없어 V027에 둡니다. 기준은 7c646d1이며 ab6994a로 옮기지 않았습니다.
- 명령 연결은 하지 않았습니다. 등록 위치가 DalmaruNetworking이고 그 파일은 오스카 작업과 겹칩니다. 전체 PARTIAL.

## MDF-P1 M12b (2026-10-15)
- `/dalmaru adjust`를 운영자 권한으로 등록했습니다. DalmaruNetworking은 명령 트리에 한 줄만 추가했습니다. 사유·대상 캐릭터·종류·수량·요청 번호가 필요하고, 실행자에게 적용 잔액과 현재 잔액을 알립니다.
- 대상은 현재 선택한 캐릭터만 가능합니다. 요청 저널이 세션의 활성 캐릭터를 요구합니다. 운영자 식별은 V027의 account_id에 이미 있어 마이그레이션은 바꾸지 않았습니다. 인게임 명령은 실행하지 않았습니다. 전체 PARTIAL.

## MDF-P1 S09h1 (2026-10-15)
- 장비 이동 UUID 저널/long adapter 연결. 저장된 원래 장비ID·목표 슬롯과 최신 장비 목록을 분리하며 목록도 같은 트랜잭션에서 읽습니다. 장비 소유권과 장착 조건, 슬롯 교체·귀속·이력·저널 원자성을 유지합니다. 월드 잠금은 새 쓰기만 막고 확정 재생은 허용합니다.
- S09g1/g2 Creed+Jim PASS 통보 확인. 그록 분담 요청에 M13a 시험DB 백업·복원 훈련(scripts/m13-fixture-recovery.ps1/docs/M13_RECOVERY_EVIDENCE.md, 기준1c1523a)을 제안했습니다. M08은 추가 확인 뒤 별도 합치기 지시 대기. 장비 이동 wire/나머지 O28/M11/M12/M13b/M14 남음. 전체 PARTIAL.

## MDF-P1 S09h2 (2026-10-15)
- 장비 이동 common UUID router/client 전송과 기존 명령 adapter 연결. 장비ID 문자열/equip boolean 본문·현재 세대·소유권 검증, 최신 목록 먼저·원슬롯 receipt 나중 전송. 불확실 저장 실패는 같은UUID 재시도 유지, 저장 후 월드 반영 오류는 확정 결과를 거부로 바꾸지 않습니다.
- 전투/공략/입장처리 중 새 이동은 거부하고 저장 결과는 읽기재생합니다. 편집 가능 상태의 replay도 최신 장비로 전투 상태를 갱신합니다. client는 원슬롯을 적용하지 않고 최신 목록을 조회하며 거부 안내도 표시합니다. M11 실제 world ACK/reconnect는 남습니다.
## MDF-P1 M08 (2026-10-15)
- 접속이 끊긴 참가자는 10초 동안 생존자로 남아 전멸을 막고, 공략은 그 창이 끝난 뒤에만 정지합니다. 재접속은 기존처럼 정지를 해제하고 남은 부활 수를 유지합니다.
- 끊긴 자리에는 공격력 0인 허스크 잔류 개체를 두고, 던전 몹·보스가 사거리 안이면 저장돼 있는 방어력으로 피해를 넣습니다. 그 개체가 죽으면 부재 사망으로 전멸을 계산합니다. 재접속·창 종료·사망 때 개체를 제거합니다.
- 운영 DB의 즉시 PAUSED와, 오프라인 전멸의 DB 실패 기록은 이 조각에서 바꾸지 않았습니다. 실서버 피해·사망은 단계 끝 통합에서 확인합니다. 전체 PARTIAL.

## MDF-P1 M08 통합 (2026-10-15)
- god 지시에 따라 Creed+Jim PASS인 grok/mdf-p1-m08(ad1dc2c)을 Oscar 브랜치에 로컬 merge했습니다. PROGRESS/TEST_RESULT 말미 충돌은 양쪽 기록을 모두 보존했습니다. Networking 자동 합치기 diff는 RunRuntime에 COMBAT::hurtLinger를 연결하는 생성자 변경이며 O28 요청 경로는 유지합니다.
- 해결(M11a 통합 갱신): 잔류 개체 사망 전멸의 DB PAUSED→FAILED 처리는 grok3d4e8a5와 지정 통합 gate PASS로 해결했습니다. 당시 미해결 기록을 갱신하며, M11 미반영 이벤트·재접속 ACK는 여전히 남습니다.

## MDF-P1 S09i1 (2026-10-15)
- 재련 UUID 저널·long adapter 연결. 기존 replay-before-owner 순서를 account→journal→equipment로 바꿔 이전 세대/비활성 캐릭터 재생을 차단했습니다. 원래 grade/failures/success와 최신 grade/failures를 분리합니다. 비용·추첨·이력·신규 재화원장(eventId=저널eventId)·저널은 같은 트랜잭션입니다.
- 재련은 현재 실행 호출자가 없어 새 UI/패킷을 만들지 않았습니다. 기존 API와 새 journaled API를 유지합니다. 계승/run·quest 등 O28/M11/M12/M13b/M14 남음. 전체 PARTIAL.

## MDF-P1 M13a 통합 (2026-10-15)
- god 지시에 따라 grok/mdf-p1-m13a(38c343c, Creed+Jim PASS 통보)를 로컬 no-ff merge했습니다. 추가 파일은 scripts/m13-fixture-recovery.ps1 및 docs/M13_RECOVERY_EVIDENCE.md 2개이며 코드·기존 기록 충돌은 없습니다.
- god 통보상 Jim 재현 RTO 2.656초/복원 drill DB 정리 확인. Oscar는 요청된 compileJava만 확인했으며 복원훈련을 다시 실행하지 않았습니다. M13b 인증 확인·전체 P1은 남습니다.

## MDF-P1 S09i2 (2026-10-15)
- refine_item common UUID router와 client requestRefinement/receipt parser 연결. 원 grade/failures/success receipt는 캐시에 적용하지 않고 별도 RefinementStateRequest/Response로 최신 상태를 조회합니다. 조회도 현재 세대·활성 캐릭터 소유권을 검증하고, client는 장비별 correlation·유효범위·선택 경계로 오래된 상태를 거릅니다.
- 기존 전투 계산은 refinement_grade를 소비하지 않습니다. 이번 조각은 전송/조회 API까지 연결하고 일반 장비 화면의 새 재련 버튼은 추가하지 않았습니다. 재련 효과 연결 및 UI 노출은 별도 범위 확인이 필요합니다. 계승/run·quest 등 O28/M11/M13b/M14 남음. M12/V027 그록 담당·OscarV028부터 유지. 전체 PARTIAL.

## MDF-P1 분담·범위 갱신 (2026-10-15)
- god 통보: 재련 효과(refinement_grade 전투 반영)·재련 버튼 UI는 P3 이관. P1 S09i는 wire/조회 API까지 완료 처리하고 일반 버튼 미노출 유지합니다. S09i2는 Creed g170/Jim BATCH15 g171 검증 배정 통보이며 별도 PASS 결과로 추정하지 않습니다.
- M13b(O44 인증 문서 평가)는 그록 별도 worktree @42974c8 담당. Oscar 잔여 순서는 O28 계승/run·quest → M11(잔류 개체 사망 전멸 DB FAILED 포함) → M14. M12/V027 그록 예약·OscarV028부터 유지합니다.

- god 추가 통보: S09i2 Creed PASS(MDF_P1_S09i2_CREED.md). **미완료: protocol 31 상향** — 새 RefinementState 패킷과 남은 O28 변경을 모아 M14에서 개발 protocol 30→31을 한 번에 수행합니다. 지금은 30 유지, 운영 protocol/설정 변경 없음.

## MDF-P1 S09j1 (2026-10-15)
- 계승 UUID 저널/long adapter 연결. account→journal→equipment 순서로 이전 replay-before-owner 경로를 차단하고, 원본 소모/잔액 증가/귀속/이력/저널을 같은 트랜잭션에 확정합니다. 원래 이전액과 최신 잔액·장비 목록을 구분합니다. 대상이 나중에 소모되어도 저장 UUID 결과는 유지하고 최신 잔액 null/목록 부재로 표현합니다.
- 기존 계승식 (이전잔액+강화단계*10)*70/100은 BALANCE_AND_ECONOMY 6절의 실제 종류별 지출70%/이전잔액 제외 규칙과 다릅니다. 이번 O28은 본문 일치·소유권·재생·원자성 변경이며 계산식은 바꾸지 않았습니다. 실행 caller/UI는 현재 없고 별도 경제 구현 범위 판단이 필요합니다.
- god 분담 추가: M11a 잔류 개체 전멸 DB FAILED는 그록 grok/mdf-p1-m11a @42974c8(RunRuntime/RunRepository 전멸·종료 경로) 담당. Oscar는 O28 계승/run·quest→M11 나머지 이벤트/재접속ACK→M14. 같은 RunRepository 메서드 변경 필요 시 사전 통보합니다. 전체 PARTIAL.

- god 범위 확정: **P3 이관: 계승식 재구현** — BALANCE_AND_ECONOMY 6절140~142와 기존식 차이는 ROADMAP_PHASES:107(P3 계승 계열/실지출 재료별70%잔액) 범위입니다. P1은 현재식 유지+저널/wire(API)까지만, UI·일반 호출자 노출 없음. S09j1 Creed g182 검증 배정 통보와 PASS 구분.

## MDF-P1 S09j2 (2026-10-15)
- inherit_equipment common UUID router/client API 연결. 서버 현재세대·활성캐릭터·본문 검증과 소모/귀속/원장저널 원자성은 저장계층이 판정합니다. 최신 목록/현재 잔액 안내와 원래 source/target/credit receipt를 분리합니다. 불확실 실패는 같은UUID 재시도를 유지합니다.
- client는 원결과 식별자/정수범위를 검증하고 최신 목록을 조회하며 원이전액이나 원본을 캐시에 적용하지 않습니다. UI·일반 호출자 노출 없음. 계승식 P3 이관 유지, protocol31 상향 M14 미완료. O28 run·quest→M11나머지→M14 남음. 전체 PARTIAL.

## MDF-P1 M13b 통합 (2026-10-15)
- god 지시에 따라 grok/mdf-p1-m13b(69f3c1d, Creed+Jim PASS 통보)를 로컬 no-ff merge했습니다. 신규 docs/M13B_AUTH_HANDOFF.md 1개만 추가되며 충돌 없음. 인증/UUID·이름변경/접속세대·잠금의 현재 동작과 출시 인계 경계를 담은 문서 평가입니다.
- 코드·DB·서버설정·online-mode 변경 없음. 문서만이므로 지시대로 Gradle 미실행. O28 run·quest→M11 나머지→M14(미완료 protocol31 상향) 계속. 전체 PARTIAL.
## MDF-P1 M11a (2026-10-15)
- 잔류 개체 사망으로 파티가 전멸하면 `failUnattendedWipe`가 ACTIVE 또는 PAUSED 런만 FAILED로 바꿉니다. 주간 클리어 횟수와 요청 저널은 바꾸지 않습니다. 실패 런은 `active`가 찾지 않아 재접속이 그 런을 재개하지 않습니다. 전체 PARTIAL.

## MDF-P1 M11a 통합 (2026-10-15)
- god 지시로 grok/mdf-p1-m11a(3d4e8a5, Creed+Jim PASS 통보)를 로컬 no-ff merge했습니다. 코드 충돌 없음, PROGRESS/TEST_RESULT 꼬리 충돌만 양쪽 보존했습니다. 잔류 개체 전멸 DB FAILED는 해결로 갱신했습니다.
- 지정 gate5개 1회 PASS. 실패 처리로 주간 클리어/요청저널을 바꾸지 않고 종료 런을 다시 재개하지 않는 경계를 확인했습니다. 남은 M11은 durable 미반영 이벤트·실제 world ACK/재접속 복구입니다. O28 run·quest와 M14 protocol31도 남습니다. 전체 PARTIAL.
- M11 추가 요구: 잔류 개체 사망으로 전멸할 때 DB 런이 PAUSED로 남지 않고 FAILED가 되도록 처리·검증해야 합니다. 현재 합치기에 완료로 포함하지 않습니다.

## MDF-P1 M12b 수정 (2026-10-15)
- 대상은 운영자의 활성 캐릭터와 무관합니다. 오프라인 캐릭터도 계정 행을 잠근 뒤 가감합니다. 원장은 operator_account_id와 target_account_id를 나눕니다. 같은 운영자 요청 번호는 한 번만 적용하고, 클라이언트 RequestJournal은 쓰지 않습니다. V027만 고쳤고 새 번호는 없습니다. 접속 중 대상에게 프로필을 보내는 일은 하지 않았습니다. 전체 PARTIAL.

## MDF-P1 M12c (2026-10-15)
- 지급·회수가 저장되면 대상의 활성 접속에 기존 프로필 전송으로 최신 기술점을 반영하고 세션 프로필을 바꿉니다. 구리와 재료를 실어 보내는 기존 패킷은 없습니다. 구리·기술점 저장은 SQL에서 가감만 하고, 세션에 든 옛 값을 데이터베이스에 다시 쓰는 경로는 찾지 못했습니다. 인게임 전송은 실행하지 않았습니다. 전체 PARTIAL.

## MDF-P1 M12 통합·M11b 분담 (2026-10-15)
- god 지시로 grok/mdf-p1-m12(8189d1f 및 선행4개, Creed+Jim PASS 통보)를 로컬 no-ff merge했습니다. 운영자 지급·회수 원장/이유·작업ID 및 /dalmaru adjust 명령과 온라인 대상 최신 프로필 반영을 포함합니다. 코드 충돌 없음, 기록 말미2개 충돌은 양쪽 보존했습니다.
- V027__operator_adjustments.sql 추가. 시험DB에는 이미 적용된 상태에서 지정8개 gate1회 PASS. Oscar 새 migration은 V028부터 유지. 운영 명령 실서버 실행/운영설정·DB 변경 없음.
- M11b 미반영 이벤트·재접속/응답유실 복구는 그록 grok/mdf-p1-m11b @b8779d1 담당으로 갱신합니다. Oscar O28 run·quest→M14(protocol31 상향 미완료) 순서. ClientRequestState/재접속 경로 변경 필요 시 god 사전 통보. 전체 PARTIAL.

## MDF-P1 S09k1 (2026-10-15)
- 의뢰 수락 acceptJournaled API/long 봉투 adapter 추가. account→request 잠금·현재 세대/활성 캐릭터·questID/contentVersion 본문 검증, 선행조건 확인/수락/저널 확정이 같은 트랜잭션입니다. 최초 created 결과와 이후 진행/보상 상태를 분리합니다.
- 기존 accept(character) setup 호환 함수는 유지하며 live typed/common/명령 연결은 S09k2 다음 조각입니다. 자동 처치 진행/보상 writer와 run O28도 남습니다. ClientRequestState/재접속 코드는 변경하지 않았습니다. 전체 PARTIAL.

## MDF-P1 S09k2 (2026-10-15)
- 의뢰 수락 common UUID router/client 전송, 기존 QuestRequest.accept typed adapter 및 개발 accept 명령을 acceptJournaled로 연결했습니다. 최신 status 먼저/원 questID·version·created receipt 나중, 불확실 실패는 같은UUID로 재시도합니다. 원created로 진행 상태를 덮지 않고 최신 read-only status를 조회합니다.
- god 사전 통보·승인(2026-10-15T03-25-47-689Z-177e6b)대로 선택 응답 콜백에 ClientQuestState.selected() 추가. 이전 캐릭터 requestId 무효화·counter유지로 지연응답을 거릅니다. ClientRequestState/접속·재접속 handler는 변경하지 않았습니다. M11b 합칠 때 양쪽 선택초기화 호출 보존 필요.
- 자동 처치 진행·보상 writer/run O28 및 M14(protocol31) 남음. M11b는 그록 담당. 전체 PARTIAL.

## MDF-P1 S09k3 (2026-10-15)
- 서버 처치 entity UUID/캐릭터/의뢰 version에서 고정 요청UUID를 만들고 quest_kill journal·진행도·자동보상을 같은 transaction에서 확정합니다. 동일 처치 replay는 이전 profile/메시지를 재전송하지 않으며 미수락 시 no-op도 보존합니다. DB만 변경하므로 같은 transaction에서 completed 처리합니다.
- 실제 kill callback에 entity UUID 연결, 응답에 현재 session guard 및 실패 로그 추가. 기존 무식별 함수는 trusted fixture 호환만 유지합니다. ClientRequestState/재접속/운영환경 미변경. run O28→M11b 통합→M14(protocol31) 남음. 전체 PARTIAL.

## MDF-P1 담당 조정 (2026-10-15)
- god 지시 2026-10-15T03-48-55-466Z-4172db: run writer 저널은 그록 g214 / grok/mdf-p1-runwriter 담당입니다. Oscar S09k2(70448dc)·S09k3(2e8bfa0) 완료, 다음은 M14입니다.
- M11b 1f7a9e9는 god 통보 기준 Creed PASS / Jim 재QA 중이며 Oscar는 아직 합치지 않았습니다. 재QA 뒤 god 머지 지시와 run writer 결과를 받아 통합 회귀·개발 protocol31 상향을 진행합니다. 운영환경 변경 없음, 전체 PARTIAL.


## MDF-P1 M11b (2026-10-15)
- 재접속으로 연결 세대가 올라가도, 이미 확정된 같은 요청 UUID는 새 세대 재전송으로 저장 결과를 돌려주고 강화 비용을 다시 걷지 않습니다. 이전 세대 패킷과 아직 확정되지 않은 요청은 그대로 거부합니다.
- 클라이언트는 끊김 동안 대기 요청을 유지하고, 같은 캐릭터의 새 요청 문맥이 오면 그 UUID를 새 세대로 다시 보냅니다. 다른 캐릭터를 고르면 대기 요청을 버립니다. 새 패킷은 없습니다. 인게임 끊김은 실행하지 않았습니다. 전체 PARTIAL.

## MDF-P1 M11b 수정 (2026-10-15)
- 기준 b8779d1의 같은 검사 6개는 통과했습니다. 실패는 픽스처 잔여 행이 아닙니다. 계정 잠금을 요청 조회 뒤로 미뤄 같은 UUID 동시 요청이 둘 다 삽입을 시도했습니다.
- 계정 잠금을 다시 요청 조회 앞으로 옮겼습니다. 새 세대의 같은 본문 재생과 해시 판정은 그대로입니다. 재련 검사는 그 재생이 저장 결과를 돌려주는지 확인합니다. writer 본문과 클라이언트 대기열은 바꾸지 않았습니다. 전체 PARTIAL.

## MDF-P1 run writer (2026-10-15)
- 클라이언트 입장 요청은 RunRepository.enter 안에서 기존 operation_requests에 한 번 기록되고, 같은 요청은 같은 런을 돌려줍니다. 본문이 바뀌면 거부합니다. 입장 실패 시 cancelNewEntry는 그대로 두고, 저장·복귀 확인은 서버가 이어서 처리하므로 별도 저널을 만들지 않았습니다. 전체 PARTIAL.

- 2026-10-15 MDF-P1 M14a: 개발 protocol 30→31 (DalmaruNetworking.PROTOCOL_VERSION, 서버·클라이언트 공유; S09i2 RefinementState 패킷 포함). verifyProtocolVersion 추가(상수·Hello/Welcome 코덱·불일치 거부 순서). PASS compileJava compileClientJava testClasses verifyProtocolVersion verifyOperationWire (15s). 실제 서버·클라이언트 접속·운영 변경 없음, 전체 PARTIAL.

## MDF-P1 g231 + M14a 통합 (2026-10-15)
- 지시 f0b18c/36c42f에 따라 로컬 --no-ff 순차 머지: M11b `73441a0`, run writer `b50e166`, M14prep `5f9bdf5`, protocol31 `351079c`. Java 충돌 없음, PROGRESS/TEST_RESULT 충돌은 양쪽 기록 보존.
- 회귀 목록에 verifyQuest*·verifyProtocolVersion 추가. tools/p1_regression.ps1 1회 PASS(exit0, 69.85초): 실제 검사19개 + 임시서버 smoke1개 모두 PASS. schema27, 운영 PID14160/운영DB/운영JAR 변경·push 없음.
- protocol31 사람 플레이용 JAR: server-project/build/libs/dalmaru-0.1.0.jar (1677074 bytes), DalmaruClient.class/fabric.mod.json 포함 확인. SHA256 1287212e5e769aff2953871a678435a502621ca2114c7dc5a814b5dadcead777.
- fixture 사후 관측 accounts1/operation_requests0/schema27, 남은 계정 c9345596-3e13-4576-bccc-eab3cd8ae87b는 characters0. 소유·생성 주체 미확인으로 삭제하지 않음. 인게임·실제패킷·독립 통합QA 미실행, 최종 승인 대기. 운영 protocol과 호환되는 서버/클라이언트 동시 적용은 별도 승인 사항. 전체 PARTIAL.

- 2026-10-15 MDF-P1 M14b: 체크리스트 3번 자동 부활을 verifyRunAutoRespawnSafety로 검사. 목록에서 빠진 플레이어·disconnect 이후·패킷만 삼킨 연결·예외를 던지는 연결은 부활 횟수를 깎지 않고, 완료된 부활은 재생해도 1회. 다른 플레이어 상태는 그대로. 실제 닫히는 리스너와 시험용 플레이어 연결은 서버가 필요해 사람 확인. 제품 코드 변경 없음, 전체 PARTIAL.

## M14b 자동 부활 예외 격리 (2026-10-15)
- ced89aa 검사 브랜치 로컬 --no-ff 머지 8a378d8. Java 충돌 없음, 문서 충돌 양쪽 기록 보존.
- RunRuntime.autoRespawn의 handleClientCommand만 RuntimeException을 잡아 UUID·예외 클래스 경고와 false를 반환합니다. 기존 조건·부활 횟수 차감 로직 유지, Error는 전파합니다.
- 실제 메서드 본문 하네스로 실패 연결 뒤 다음 플레이어 처리/부활 횟수 유지/경고 UUID·클래스/Error 동일 객체 전파/성공 부활1회·재생중복방지 검증. 기존 현상 확인용 예외 누출 단언을 교체했습니다.
- p1_regression.ps1에 verifyRunAutoRespawnSafety 포함, 실제1회 exit0/68.67초, 검사20개+임시서버smoke1개 PASS. 내부 assemble PASS6초, protocol31 JAR 재생성 sha256 56b9847ffa4cb7c3e4a3dda6282b36932f5223dbb68750923ce9ec3fc294d68b.
- fixture localhost15432/oscar_p1_fixture 사후 accounts1/requests0/schema27. 기존 출처미확인 계정 삭제없음. 실제 closing/fake Minecraft 연결·인게임 미실행. 운영DB/PID14160/인증/online-mode/배포/push 변경없음. 독립리뷰 god요청, 전체P1 PARTIAL.

## P2-S03 + S11 (2026-10-15)
- 별도 oscar/mdf-p2-s03 / Dalmaru-mdf-p2-oscar, base93123b8. 생성 지급은 그록 소유로 미수정. grantExperience 20상한·XP보관, 전직 후 레벨별 기술점/늦은전직누적, 미연결 정식60재계산 함수, 프로필 화면 안내만 구현.
- 완료조건: 기존경험치/기술 검사 뒤 verifyTrialGrowth·관련client검사 및 compileClientJava. 별도 oscar_p2_fixture15432/schema27만 사용, 플레이 fixture/운영/PID14160 미접근. 새마이그레이션 없음.
- 구현 완료: 20 상한에서도 XP보관, 11~20 기술점·늦은전직누적/동시처리, 명시적 정식60 재계산(실제 게임 호출 없음), 프로필 상한 안내. PILOT_CONTENT_SPEC의 과거 초과XP 미지급 문구를 추가 승인 정책으로 갱신했습니다.
- PASS: verifyCharacterExperience/verifyCharacterSkill(최초 실행), verifyTrialGrowth/verifyClientScreenBounds 및 compileClientJava(재검증12초). 최초 실행19초는 새검사 정리 FK 순서만 실패했으며 프로필 먼저 삭제하도록 수정 후 해당 own fixture만 정리했습니다. P2 fixture accounts0/requests0/schema27. 독립검토 요청, 인게임·정식전환 실제 적용 미실행.

## P2-S05 (2026-10-15)
- oscar/mdf-p2-s05 / 같은 P2 worktree / basebee9a9c. 전직의 레벨10·서버완료플래그3개(직업별마을/시험, 공통이야기) 조건 및 안내만. 보상지급·create/S01 미수정, 획득writer는S06/S10후속. version pilot-2, 완료상태COMPLETED/REWARDED, 이전좀비퀘스트 단독증명 제외.
- 추가지시564cfc에 따라 P2 DB로 전체p1_regression 실제실행. 공통test fixture whitelist와 명시DB전달로 P1 고정연결 제거. P1 branch/플레이DB/운영환경 미수정.

## P2-S05 전체 회귀 결과 (2026-10-15)
- 전직 레벨10 + 직업별 마을방문/시험 + 공통 이야기 완료를 서버 pilot-2 증명3개로 확인. COMPLETED/REWARDED만 허용, 기존 좀비의뢰 단독·다른직업/캐릭터/버전·ACTIVE·client완료주장 거부. 기존 보상 지급식/create/그록 S01·S02 영역은 수정하지 않았습니다.
- proof 계약은 DATA_CONTRACTS§9 및 CharacterRepository.professionGateFlags/PROFESSION_GATE_VERSION. 실제 획득 writer는 후속S06/S10이며 현재 완료 증명은 시험 fixture에서만 생성합니다. UI·typed/개발명령에 전직조건 안내 추가, 프로토콜 변경 없음.
- 564cfc 추가지시: 전체 p1_regression.ps1을 oscar_p2_fixture로 실제1회 실행, exit0/77.59초. S03/새 전직/기존전직·기술 검사 포함25gates+임시서버smoke1개 모두PASS. 내부 assemble PASS6초. 성공검사 재실행 없음.
- P1고정DB가 있던16개 검사와4개 연결부를 명시 fixture whitelist로 수정, regression/smoke는 DB를 덮어쓰지 않고 전달합니다. P1branch의 도구는 변경하지 않았습니다.
- 사후 P2 fixture accounts0/requests0/schema28(description: character supply grants). 이 작업은 V028이나 새 마이그레이션을 적용하지 않았습니다. P2초기화는V001~27이었고 스키마28은 다른작업의 확장으로 관측됩니다. 플레이DB/PID14160/운영환경/배포/push 미접근·미변경. 인게임·실제마을/이야기연동 미실행. 독립리뷰 요청 대상입니다.

## Active Spec P2-S08 (2026-10-15)
- oscar/mdf-p2-s08 / P2worktree / basef9e017e. V031 character_waypoints를 P2 DB에 적용하고 TownZone 설정 ID 호환을 추가했습니다. 첫 직접방문만해금,8초/이동·공격·피격취소,캐릭터전체15분DB쿨다운,던전금지. 명령 /dalmaru-waypoint(list/return/cancel), 역참 패킷·화면 추가, 임의좌표없음. 좌표는기존등록마을/S10데이터만.
- 요청journal·예약쿨다운/월드적용ACK·실패취소·재접속복구를같은UUID로처리. 준비중취소무비용. Rare완료DB호출은기존선택과같이서버스레드에서짧은DBtimeout사용. 목표검사 verifyWaypointReturn+전체회귀P2DB. 운영·플레이DB미접근.
- 추가지시26125a/731707: S08커밋뒤그록399d3dc(--no-ff)머지/환경변수fixture방식유지/V028·V029유지,전체회귀후S06. 큰Java충돌은god보고.

## P2-S08 구현 및 검증 (2026-10-15)
- 첫 직접 방문 해금, 비전투 160tick 준비, 이동·공격·기술·피격·사망·캐릭터/세션 변경 취소. 던전과 입장 준비 중 일반 귀환 금지. 캐릭터 전체 900초 쿨다운.
- V031 character_waypoints + 공통 RequestJournal. 예약·결과 확정 원자 처리, 취소 환불, ACK 후 취소 불가, UUID 재전송·재접속 복구. 안전한 도착점 없거나 이동 실패 시 취소, ACK 결과 불명확 시 접속 종료 후 복구.
- 역참 요청/응답 패킷 및 O 안내 화면의 역참 버튼. 서버 소유권·요청 속도·입력 길이 확인. 최종 개발 protocol32 유지 지시 반영. 기존 전직 패킷 보존, 이야기/조사 패킷은 해당 후속 조각에서 추가.
- verifyWaypointReturn: 상태 경계·실제 적용/피격 메서드 실행·DB 소유권/재방문/ACTIVE·PAUSED/동시 목적지/UUID/세대복구/취소·ACK/확정실패 롤백/코덱 검사 PASS. compileJava/compileClientJava PASS.
- 전체 회귀 실제 27개 PASS, exit0/86.30초. 임시 서버35565 기동·RunRespawnMixin PASS. 사후 P2 DB accounts0/requests0/schema31. 사람 플레이/클라이언트 실화면 검증 미실행.
- e9842b 후속: S08 커밋 → 그록2911d22 --no-ff 머지 → VillageCatalog를 마을 좌표 원본으로 통합 → 전체 P2 회귀 → S06/S07. 현재 이 후속은 미완료.

- 2026-10-15 P2-S01: 생성 트랜잭션에서 수련 장비 1·회복 4·20전을 `character_supply_grants` 한 행으로 한 번만 지급한다. 같은 생성 요청 재생과 같은 키 재호출은 수량을 올리지 않는다. 시작 물품은 판매·거래 불가다. grantExperience와 DalmaruNetworking은 그대로. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S01 검사: 시작 지급은 그대로 둔다. 잔액 부족 거절은 지갑을 0으로, 성공 검사는 지갑을 1000으로 맞추고, 공략 보상은 지급 전 잔액 대비 +70전이다. 회귀는 oscar_p2_fixture에서 통과했다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S02: 직업이 있는 캐릭터에 10레벨 무기 2·방어구 4를 한 번 지급하고, 조사 보상은 그 장비를 15레벨로 바꾸며 강화 단계는 유지한다. 조사는 40전과 회복 4개를 더한다. 직업이 없으면 조사 지급은 저장되지 않는다. 호출은 오스카 S06이 같은 트랜잭션에서 한다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S04: 삭제는 7일 동안 슬롯과 이름을 유지한다. 복구는 삭제 표시만 지워서 무료 초기화와 클리어 기록이 남는다. 7일이 지나면 목록과 생성이 그 행을 지우고 슬롯을 비운다. 통신은 넣지 않았다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S09: 첫 능력치 초기화는 무료다. 그 다음은 레벨×10전을 같은 트랜잭션에서 걷고, 직접 투자한 다섯 능력치만 미배분점으로 되돌린다. 비용 상수는 한 곳이다. 새 테이블은 만들지 않았다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S10: 태평현과 직업 4마을의 좌표·입장 경로·임시 주민·초안 대사를 content/villages.json에 뒀다. 맵은 만들지 않았다. 좌표는 자리표시라 파일만 바꾸면 된다. 통신은 넣지 않았다. 인게임 미실행, 전체 PARTIAL.

## P2 S08 + 그록 통합 (2026-10-15)
- S08 f8467a7, 그록2911d22 --no-ff merge cb2b3e1. S01/S02/S04/S09/S10 포함. Java 제품 충돌 없음. 검사DB 고정 충돌은 명시 환경변수 방식 유지, PROGRESS는 양쪽 보존. V028/V029 보존.
- VillageCatalog(content/villages.json)을 안전 전환·최초 방문·귀환 좌표의 단일 원본으로 사용. waypoint ID는 마을 ID로 고정하여 좌표 교체와 분리. DB town_safe_zones 기록은 보존하지만 실행 판정에서는 사용하지 않음. 이전 dalmaru-town 쓰기 명령 제거, 좌표는 설정파일에서 변경.
- TownZone의 반경/ID 검증, 마을 경계/동일 원본/좌표와 ID 분리/옛 DB 좌표 무시 검사 추가. 새 그록 검사5개를 전체 회귀에 포함.
- 실제 전체회귀32개 PASS, exit0/100.12초. 임시35565 서버 기동·RunRespawnMixin PASS, assemble PASS6초. 프로토콜32. 인게임 미실행, 마을 좌표는 S10의 자리표시 그대로. P1플레이/운영DB/PID14160/배포/push 미변경.
- f564a8: S07/V030은 그록 이관. Oscar 후속은 S06이며 기존 QuestRepository 시그니처 유지. 그록 protocol32 통신4b29272는 검토 후 추가 머지 지시 대기.

## Active Spec P2-S06 (2026-10-15)
- oscar/mdf-p2-s06 / 같은 P2 worktree / base08c9a7d. 11구간 제목/XP/NPC/증거를 content/story.json으로 분리, 새 StoryQuestRepository 및 기존 UUID OperationRequest 사용. QuestRepository 시그니처/V030/S07 미변경.
- acb3c2 승인 임시판정: NPC+필수처치XP+개인보고, 직업방문키 소문자, 전직시험200은선택마을안처치, FIRST_STEP실제클리어. cfeb96: 조사600XP/물품은S07전담, S06은완료증거만/지급0. 머지전fake provider검사, 이후실제 reportConfirmed 연결.
- 서버/클라이언트compile PASS. 전용검사 초기하네스classloader 및 fixture상관ID 재사용오류를 수정중(제품완료주장없음). 목표 verifyStoryQuestCurve 및 전체P2회귀. S06단위커밋후그록bd28dd9 --no-ff머지/실제조사연결/전체회귀.

## P2-S06 단위 구현 (2026-10-15)
- oscar/mdf-p2-s06 / 같은 P2 worktree / base08c9a7d. story.json에 11구간 제목/필수전투XP/퀘스트XP/NPC/증거/보상소유권 정의, 대사는 비움. StoryQuestRepository 추가, 기존 QuestRepository 시그니처와 그록 S07 파일 미변경.
- 서버 위치로 등록 NPC/직업 마을 방문 확인, 소문자 직업 증명키, 같은 직업 마을 안 처치200 XP 시험, FIRST_STEP 실제 보상 기록. 실제 처치 UUID로 XP와 구간 진척을 같은 트랜잭션에 저장. 개인 보고 UUID/장비지급/XP 원자화·재생·재접속·동시요청 방어.
- 조사 구간 rewardOwner=S07, S06의 XP/물품지급0. 곡선7920에는 S07의600과 실제 공략500을 각각 한 번 포함. S07 머지 전 InvestigationEvidence는 생산 false, 검사는 fake S07의 실제600XP·물품 지급으로 600누락/이중지급 부재를 검증.
- U 의뢰 화면에서 1~20 이야기 진입. 현재 구간/부족 조건/NPC 위치/상호작용/개인 보고. 기존 OperationRequest 재시도·receipt 재사용, 별도 상태 패킷은 요청/캐릭터/순서 검증. protocol32 유지.
- compileJava/compileClientJava PASS. verifyStoryQuestCurve 실제PASS18초(11구간7920XP→20레벨+35보관/기술점16, trial구역·정확한200, kit/journal 실패롤백, 상태/화면/codec). 전체회귀33개 PASS exit0/97.27초, 임시35565기동·Mixin PASS. 초기검사틀 classloader/상관ID 및 기존 화면 fixture 새진입버튼 갱신 오류를 수정, 최초전체96.68초의32PASS/화면FAIL 증거는 bounds_failure.log 보존.
- 후속: 그록0c4ea2d(--no-ff) 병합, 실제 reportConfirmed 연결·실제조사 통합검사·전체회귀. S07 클라이언트 confirm 신뢰경계 결함은 god확정/그록수정중, 그 추가수정까지 최종통합 보류. 실제게임/사람플레이·배포 미실행.

- 2026-10-15 P2 통신: 프로토콜을 31에서 32로 한 번 올렸다. 삭제·복구, 유료 초기화 확인과 비용, 마을 목록·입장 좌표·NPC 대사를 기존 요청 봉투로 넣었다. 역참·전직·이야기·조사 패킷은 없다. 삭제와 복구는 이미 고른 캐릭터가 있을 때만 나간다. 좌표는 자리표시다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2 삭제 확인: 캐릭터 삭제 버튼은 한 번 누르면 '확인: 삭제'가 되고, 다시 눌러야 삭제 요청이 나간다. 다른 슬롯을 고르면 확인은 풀린다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2-S07: 확정한 조사 단계는 남고 실패한 구간만 다시 시작한다. 현장은 참여자와 나누고, 증거와 최종 보고는 캐릭터마다 따로다. 최종 보고 한 번에 조사 보상과 퀘스트 경험치 600을 준다. 같은 트랜잭션에서 QuestStageRepository.reportConfirmed로 완료를 읽는다. 통신 버전은 32다. QuestRepository 기존 메서드는 바꾸지 않았다. 인게임 미실행, 전체 PARTIAL.

- 2026-10-15 P2 사람 플레이: docs/P2_PLAYTEST_GUIDE.md에 7개 순서를 적었다. 코드는 바꾸지 않았다. 이야기·전직 조건·역참·20레벨 문구는 오스카 화면에서 확인했다. 인게임 미실행, 전체 PARTIAL.

## P2 이야기·조사 통합 1차 (2026-10-15, 후속 결함 수정 대기)
- S06 92c1cdb 후 그록0c4ea2d --no-ff 머지 f810500. S07/V030·통신32·삭제2단계·유료초기화·마을/NPC 화면 포함. 제품 Java 충돌 없음, PROGRESS양쪽 보존, 화면검사 충돌은 Story/Village/Investigation 대역과 각 버튼 수 모두 보존. protocol32 유지, V028~31 보존.
- 생산 StoryQuestRepository에 QuestStageRepository::reportConfirmed 실제 주입. StoryInvestigationLinkCheck는 실제S07 최종보고 전 차단/완료후해금/동일Connection트랜잭션 강제/600XP와40전·회복4·15키트1회/S06보고추가지급0/양쪽UUID재생을 검증한다. 실제S07 포함 3570+전투450+조사600=4620으로 곡선600누락도 없음.
- 실제 연결·확장화면 targeted PASS17초. 통합 전체35개 실제PASS exit0/112.46초. assemble PASS6초, 임시35565기동·RunRespawnMixin PASS. P2 localhost15432/oscar_p2_fixture 사후 accounts0/requests0/maxschema31, V028/29/30/31 모두존재. 운영·플레이DB/PID14160/배포/push미변경.
- **미해결:** S07 confirm패킷에 실제 서버현장 증거가 없는 결함을 Oscar가 발견, god914964에서확정하고 그록에수정배정. 현재 테스트 성공은 그 결함의 해결을 뜻하지 않는다. 그록수정+Creed PASS뒤추가머지/관련검증을 완료해야 최종통합 대상이 된다. 사람플레이 미실행/마을좌표자리표시.
- docs/P2_PLAYTEST_GUIDE를 실제통합 진입/시험200마을내처치/전직뒤이야기보고로장비수령/조사S06중복지급0에맞춰정리.

- 2026-10-15 P2-S07 조사 판정: 클라 확정은 요청이다. 현장은 content/investigation.json 구역 안이고 장치 반경이거나 서버 전투 기록일 때만 확정되고, 그때 증거 조각을 그 캐릭터에게만 남긴다. 증거는 그 조각이 있을 때, 보고는 보고 반경 안에서만 된다. 조건 없는 세 번 확정은 단계와 보상을 바꾸지 않는다. reportConfirmed 시그니처는 그대로다. 가이드 4절을 같은 규칙으로 고쳤다. 인게임 미실행, 전체 PARTIAL.

## P2 통합 2차: 조사 서버 판정 (2026-10-15)
- god daef37 지시로 그록f71ccb0 --no-ff 머지 e0e30a6. S07 소유코드 직접수정 없음. 제품 Java 충돌 없이 병합, 문서 충돌은 양쪽 증거와 최신 현장 조건/조사중복지급0 안내 보존. StoryQuestRepository의 실제 reportConfirmed 주입과 protocol32 유지 확인.
- StoryInvestigationLinkCheck 확장: 서버 조건 없는 field/evidence/report confirm 3회 각각 거부. 매번 실제 reportConfirmed=false, S06 ready=false/개인보고거부, XP·전·조사지급원장·확정단계·실패요청저널 불변 확인. 보고 NPC 반경 밖 요청도 거부. 이후 설정에서 읽은 정상현장/개인조각/보고위치로 완료하고 S06 연결·600XP/물품1회·위치변경뒤UUID재생 확인.
- verifyStoryInvestigationLink + verifyQuestStages + compileClientJava targeted PASS16초. 전체35개 실제PASS exit0/102.72초. 임시35565기동·RunRespawnMixin PASS. 검사는 localhost15432/oscar_p2_fixture만 사용. 운영·플레이DB/PID14160/배포/push 미변경.
- 이전 S07 무증거confirm 결함은 f71ccb0 변경과 이번 위조차단 검사에서 재현되지 않음. 최종 통합 승인은 Creed 재검토 및 Pam 통합 검토 후 god가 선언하며 Oscar는 승인하지 않음. 실제 사람플레이는 미실행, 마을/조사 좌표는 설정 자리표시.

## P3 회귀 DB 가드 (2026-10-15)
- Java 테스트8개 및 회귀/스모크 도구는 oscar_p3_fixture만 허용. TrialGrowth JDBC 포함. 단독 커밋21e5efc, 무접속 Java5/PowerShell8건 PASS. 당시 전체회귀 미실행.

## Active Spec P3-S07 (2026-10-15)
- oscar/mdf-p3/base099aa30, P2 branch 보존. oscar_p3_fixture15432/V001~31/계정0·요청0. P3 branch 검사 도구는 P3 DB만 허용하며 P1/P2는 사람플레이로 접근금지.
- 기존 equipment move UUID·계정/행 잠금/소유권 경로를 재사용. 주칸0/보조칸1, 방패·단검·부적 보조, 양손은 두 칸 점유(한 장비행+서버 충돌규칙). 쌍도끼는 두 장비UUID/강화별 공격력 합산. 클라 슬롯 확정 불신, 새패킷/마이그레이션 없음/protocol32.
- 콘텐츠 스냅샷 내 장착 metadata를 읽고 이전 metadata 없는 스냅샷은 기존 판정 유지. 기존 합산 쌍도끼 공격값을 각 칸 50%씩 계산해 양쪽 +0 합계 보존. 보조품 기본 공격/방어/능력치 수치 추가 없음, 방패 실착 방어 판정과 S08 고유효과는 별도. 품목 이름/무기별 규칙은 content 데이터.
- 완료조건 verifyWeaponSlots(서버교체/재생/동시/잘못된배치/실패롤백/공격합산/스냅샷) + 전체 P3회귀/로컬커밋/실제표 god보고. 상대 소유 신규 파일/실서버/운영DB/던전/push 미변경.

## P3-S07 구현 보존 / PARTIAL (2026-10-16)
- 주칸/보조칸/양손 교체, 쌍도끼 각UUID 강화합산, 장착UUID 재생/확정롤백/구스냅샷 보존 구현. 신규보조9개, 쌍도끼 각50%, 기본공격합계 보존. 실제방패 실착 판정, 클라칸표시.
- 전용4검사(WeaponSlots,ContentCatalog,RunContentSnapshot,EquipmentMoveJournal) PASS22초. 컴파일 서버/클라이언트 PASS12초. TrialGrowth 단독 재검사 PASS19초.
- 전체회귀: 1차34PASS/2FAIL(DB 연결 timeout), 2차35PASS/1FAIL(TrialGrowth 상세 미보존), 3차31PASS/5FAIL(모두 PostgreSQL 연결 timeout). 1차 exit1/137.60초 / 2차 exit1/146.90초 / 3차 exit1/243.06초. 전체36PASS 조건 미충족. 임시35565 서버 스모크는3회PASS, protocol32 유지.
- 실패 증거 research/MDF_P3_S07_flaky. 두 번째 상세 예외는 기존 도구의 finally 삭제로 확보 못함. 도구는 이후 실패 stdout/stderr를 마스킹 출력하도록 개선. 인프라/시간제한 변경 없음.
- 사후 P3 DB accounts1/requests2/schema32 관측(공유 테스트 DB, 출처 미확정 행 임의 삭제 안함). P1/P2 DB 접속 없음.
- 전체 통과 전 완료 선언 안함. god/Jim 시간초과 분류 뒤 조건 갖춰 재검증, 독립검토 요청은 god 경유. S10은 S03 shop API 뒤, 다음S08→S09→S12.

# S08 Active Spec
- 기존 생성자9/10인자와 ContentCatalog.Item API/protocol32 유지. EquipmentRecord.refinementGrade 추가(0..5), DB읽기11열 및 강화 결과에 보존.
- ContentCatalog에 optional refinementGrades6행(없으면구스냅샷0효과), 0/2/3/5/8/10% 데이터와 이름/임시표시. 현재버전pilot-p3-2.
- 무기: 강화후공격에만효과, 쌍도끼는각UUID등급/강화별합산. 보조/방어구: 기본직업주능력치*등급율을합산. 방어/체력/기력은불변.
- 기존primary선택을CombatCalculator로옮겨공통사용.
- verifyRefinementGrade: 모든등급/잘못된등급/무기와방어단일효과/독립쌍도끼/구생성자와구스냅샷/DB목록·장착·강화응답등급보존. 전용게이트+필요한회귀, 전체회귀.
- S07동일커밋재회귀를먼저완료하고제품수정시작.

## S07 격리 후 검증 통과 (2026-10-16)
- Grok DB전환 확인 후 Oscar DB 다른연결0 및 잔여계정1/요청2를 단일트랜잭션으로 정리(사후0/0). S08 stash로 보관한 clean HEAD695a7d5에서 전체36개 한 번의 실행 모두PASS, exit0/229.44초. 임시서버RunRespawnMixin PASS.
- JDBC timeout 변경없음. 사후oscar_p3_fixture accounts0/requests0/schema32. 이전실패로그 보존. 원인확정은god/Jim 판단, 이번검사는DB분리후재현없음을보임. Pam독립검토 god요청,최종승인대기.

## P3-S08 구현/검증 완료 (2026-10-16)
- refinementGrade DB읽기/강화응답 보존, 기존9/10인자 생성자와ItemAPI/protocol32 유지. 등급표0/2/3/5/8/10%와기존등급명·임시표시를스냅샷에보관. 구스냅샷은효과0으로기존계산보존.
- 무기는강화후공격에만,비무기는캐릭터기본직업주능력치에만효과. 각쌍도끼UUID별등급/강화계산. 체력/기력/방어에는등급효과없음. 직업주능력치선택을CombatCalculator로공통화.
- 컴파일3종PASS27초. 전용5검사PASS49초. 전체37개단일실행PASS exit0/234.78초,assemble/임시35565RunRespawnMixinPASS. 사후OscarP3DB accounts0/requests0/schema32.
- 외형모델은미구현(결정범위밖),새패킷없음. 사람인게임검증미실행. 운영/플레이DB/실서버/push/배포미변경. Pam독립검토와최종god승인대기.

# S09 Active Spec draft
- 기존 refine_item 봉투/API/UUID저널/계정→요청→장비→지갑→재료잠금순서를보존. 장비ID계열 whitelist는content지정,현재grade→grade+1만. item_id/강화/UUID는보존하고grade필드로상위등급표현. 미정의starter는새시도거절,옛UUID재생은path검사보다먼저복구.
- 기존실제시도비용10/20/30/40/50전은content임시데이터로이동. 유지비율10/15/20/25/30%. 실제 enhance_item 저널의copperSpent/ironstoneSpent누적에각각적용해올림. 증거없는legacy비용은만들지않음.
- 지갑+재료행FOR UPDATE와충분량검사를성공판정전에수행해transaction내예약. 시도비만항상차감,성공하면유지전/재료차감,실패하면유지비0/재료불변. 사용재료귀속은성공시merge. 유지비는강화원가아닌refine_item 별도필드로저장.
- existingrefine저널행/ledger계약보존,confirm예외면예약/시도비/등급/재료/귀속/원장모두롤백. 동시UUID한번만/다른UUID잔액경합/재접속재생/잘못된경로/잔액부족선거절검사.
- 테스트결정적성공실패를위해package-private SecureRandom생성자인자,public기본생성자보존. test에서constructor reflection으로고정roll사용(실서버생성자는보안난수유지).
- S08커밋/37회귀후착수,새DBmigration/신규패킷없음.

- 원가금액이 없는 옛 강화 시도는 추정 청구 없이 새 재련을 거절하며, 기존 재련 UUID 재생은 보존합니다.

- god6a707b 변경: 원가 없는 옛 +1~5는 고정표1..n합을 사용하고 source=table 기록. 표밖단계만 거절. 기존 거절 계획보다 이 지시가 우선합니다.

## P3-S09 구현/검증 완료 (2026-10-16)
- content허용계열의같은품목다음등급1단계만재련. UUID/강화단계보존. 기존시도비10/20/30/40/50전은임시데이터로이동,유지율10/15/20/25/30%.
- 실제강화지출원가에유지율적용후종류별올림. 지갑/재료행잠금+충분량검사로판정전예약,실패면시도비만차감/유지비해제,성공하면유지전·재료차감/강한귀속merge. 유지비별도원장필드.
- 완전한강화원장있으면source=journal,없거나옛금액없는+1~5는고정표1..n합(source=table);표밖은거절(god6a707b). 기존재련UUID재생은경로/비용재검사없이원결과보존.
- focused5검사PASS44초. 첫전체36PASS/2FAIL: Waypoint연결timeout1+새정책메타가남은구스냅샷fixture1. 구스냅샷1줄수정(godff6d3f승인),관련2검사PASS27초.
- 공유파일잠금확보뒤전체38단일실행PASS exit0/204.01초,assemble/임시35565RunRespawnMixinPASS,잠금해제확인. 사후OscarP3DB0계정/0요청/schema32. JDBCtimeout변경없음.
- 신규패킷/마이그레이션/공개플레이호출추가없음,인게임미실행. 운영/플레이DB/실서버/push/배포미변경. 크리드독립검토및god최종승인대기.

## Grok P3 S01/S02/S03 통합 추가 기록 (00bf7b7)

- 2026-10-15 P3-S01: 시작·전직·조사 지급 물품과 캐릭터 귀속은 창고·거래·우편으로 옮기지 못한다. 판정은 호출자 트랜잭션 안에서 `SupplyStay.refuseMove`가 하고, `StarterSupply.tradable`은 호출만 한다. 클라 확정은 받지 않는다. 통신 32. 인게임 미실행, 전체 PARTIAL. oscar_p3_fixture 통지 전이라 전체 회귀는 아직이다.

- 2026-10-15 P3-S02: 계정 금고는 전과 재료를 캐릭터와 따로 둔다. 다른 캐릭터로 바꿔도 계정 분이 남는다. 입출금은 요청 저널이고, 재료는 SupplyStay를 먼저 본다. 지급 물품과 캐릭터 귀속은 들어가지 못한다. V032 account_holdings. 통신 패킷은 없다. 인게임 미실행, 전체 PARTIAL. 회귀 FAIL 8개 파일은 고치지 않았다.

## P3 regression DB guard (2026-10-15)
- P3 ??? ??? DB? oscar_p3_fixture? ??. Java 8? ? PowerShell ??/??? ?? ??, TrialGrowth JDBC ?? ??. ?? S07 ??? ?? ??.
- DB ?? ?? Java ??/?? 5?, PowerShell ?? 8? PASS. ?? ??? ?? ???.

- 2026-10-15 P3-S02 커밋 9ca6104. 그 위에 오스카 21e5efc를 cherry-pick 해 3e045a3. FixtureDatabase는 oscar_p3_fixture 한 줄. 공식 회귀 2회 모두 exit 1. 1차 FAIL은 CharacterProfession, ProfessionGate, StoryQuestCurve. 2차 FAIL은 CharacterDeletion, CharacterProfession. 같은 태스크를 init 없이 한 번 돌린 gradlew는 exit 0. 실패가 실행마다 바뀐다. 그 검사 파일은 고치지 않음. 인게임 미실행.

- 2026-10-15 전용 DB: grok_p3_fixture를 만들고 V001~V032를 적용했다. 이 브랜치 허용 목록과 회귀 guard는 grok_p3_fixture만 받는다. oscar_p3_fixture에는 접속하지 않는다. 공식 회귀 exit 0. 인게임 미실행.

- 2026-10-15 P3-S03: NPC 상점. 가격은 content/shop.json 임시값. ShopCatalog.buyPrice는 없는 물품이면 예외. 판매가는 구매가의 25%를 소수점 이하 버림. 마을 구역 안에서만, 잔액·귀속은 서버가 판정. 클라 좌표는 읽지 않음. 지급 회복품과 캐릭터 귀속은 판매 거절. 통신 패킷 없음. verifyNpcShop PASS. 공식 회귀는 exit 1이고 FAIL은 verifyStoryQuestCurve 하나. 그 검사는 직후 단독 PASS. 인게임 미실행.

## P3 S01/S02/S03 통합 준비 (2026-10-16)
- god af7fe1/7cc626 승인: 00bf7b7 --no-ff 머지. Grok 제품 4클래스/가격데이터/V032 원본 보존. Grok 신규2검사는 DBguard1줄만공용화. 기존검사DB고정제거,FixtureDatabase Oscar/Grok P3만허용,회귀/스모크도env와같은허용목록사용.
- 기존8개충돌은DBguard차이뿐임을문자열정규화로확인. 양쪽PROGRESS/TEST_RESULT기록보존. 통합전체회귀는아직미실행,다음잠금후41항목검증.

## P3 S01/S02/S03 통합 검증 통과 (2026-10-16)
- clean merge4e454a9에서공유잠금아래41항목모두실행PASS,exit0/222.08초. Grok잠금대기후확보/종료해제확인. assemble·임시35565RunRespawnMixinPASS/protocol32.
- V032 account_holdings 이미설치확인후재적용안함. 사후OscarP3DB계정0/요청0/schema32. 양쪽P3공용guard,그록제품원본유지/새검사guard만승인범위수정.
- 상세전체표/로그는hive/research/MDF_P3_INTEGRATION_OSCAR.md/.log/_timing.json. 사람플레이/운영/플레이DB/push/배포미실행. 최종통합승인god소유.

# S10 Active Spec draft
- 선행S07/S09완료,S03API통합4e454a9(전체41PASS). helper ShopCatalog.buyPrice(material.ironstone)=16. 그록제품코드변경없음.
- target/source실제정의부위와레벨metadata일치,아이템접미레벨제거한동일계열,대상level>=원본level검증. 15→20허용/역행·다른계열·다른부위거절.
- 원본실지출EnhancementSpend(sourcejournal/table)활용. god1e8413: floor(copperSpent*7/10)+floor(ironSpent*buyPrice*7/10). 예시+3 38전+철2*16에서26+22=48전. BigInteger정수연산,최종int잔액상한선거절. 소스기존credit잔액은원가에서제외/소모시소멸. target기존잔액은보존가산.
- 기존binding.merge/같은transaction/UUID저널/owner/account→request→target→source행잠금유지. source소모는성공때만,confirm실패시원상복구. 옛inheritance원장/JSON재생결과지급금액변경안함.
- enhance의전비용에서inheritance_credit우선차감,남은cash만wallet/ledger차감. 물리철은별도소모. journal copperSpent=actualcash,ironstoneSpent=actualqty,inheritanceSpent=creditused. 기존+1~5확률/비용/결과/UUID재생유지.
- verifyInheritanceShare: 같은계열15→20/48전/기존credit재환급0/경로·소유권·상한거절/독립귀속합성/실제지출/재사용credit부문재환급금지/0cashledger/동시uuid/confirmrollback+legacy원장불변. 기존InheritanceJournalCheck금액fixture는새공식결과(48/53/141)로갱신,WireReceipt의독립임의값fixture는유지.
- 시작전통합41PASS. 제품수정후focused와잠금전체42PASS→단위커밋→god실제표+Creed검토. 마이그레이션/새패킷없음.

## P3 S10 계승 지분 완료 (2026-10-16)
- 같은 계열·부위의 15→20 계승 허용. 실제 전/연철석 원가를 종류별 70% 내림 후 합산(+3 표 기준48전), 원본 미사용 credit 제외. 장비 전용 credit은 강화 전 비용에 우선 사용하며 실제 현금 지출만 후속 원가에 포함. 물리 재료는 별도 소모.
- UUID 재생·귀속·동시성·confirm rollback 및 옛 원장 금액 보존. 공개 시그니처/protocol32 유지, Grok 제품 미수정.
- focused4 PASS41초, compile3종 PASS18초. 공유잠금 전체42 PASS/exit0/289.76초, assemble/임시35565 RunRespawnMixin PASS. 사후 OscarP3DB accounts0/requests0/schema32. 상세 research/MDF_P3_S10_OSCAR.md/.log/_timing.json.
- 인게임·운영/플레이DB·배포·push 미실행. Creed 독립검토/god 통합승인 대기.

## P3 S12 유효 행동 자격 구현 (2026-10-16)
- V035 run_contributions: 입장명단 복합FK/개인 유니크, 최초행동과 취소 상태 보존. RunRewardRepository의 기존 grant 계약을 유지하며 유효자만 개인 보상·XP·첫보상을 지급. 취소자는 주간 횟수도 제외.
- 서버 적중/실제 보호·정화/화로 완료를 기록. 피격은 최근10초 공격·방어·회피 입력 또는 현재 이동입력 필요. 부활 무적만으로 자격을 주지 않으며 클리어 이후 신규 자격을 차단. 유효행동 후 사망/접속종료 자격 유지.
- 최초행동 비동기 저장과 별개로 불변 snapshot을 finish overload에서 보상과 같은 transaction에 반영. 마지막 보스 적중을 완료 호출 전에 기록. 기존 finish 시그니처/protocol32 유지.
- compile3종 PASS22초, focused4 PASS39초. 최초 compile은 후속 편집 스크립트의 작업경로 오류로 미완료 State 필드를 검사하여 실패했으며 경로 수정 후 통과. 전체43 회귀는 다음 공유잠금 실행 예정.
- 실제 회복 스킬은 현재 코드에 없으므로 추가하지 않음. 기존 자진이탈은 런 전체 실패/종료이며 보상 없음. 개별 정상추방 경로는 아직 없고 서버 revokeContribution 함수로 취소를 지원. 실제 플레이/통신 추가 없음.

## P3 S12 전체 회귀 통과 (2026-10-18 증거 회수)
- 첫 전체 실패는 역참 원본이벤트 추출 대역의 recordIncomingHit 누락이었으며 1줄 보완. 관련2 PASS29초 후 공유잠금 단일 전체43 모두 PASS/exit0/247.53초. assemble·임시35565 RunRespawnMixin PASS. 앱 재시작 뒤 로그/timing으로 회수했으며 중복회귀 없음.
- OscarP3DB 사후 accounts0/requests0/schema35. V035 적용, 새 패킷·화면·protocol 변경 없음. 기존 지급/finish 계약 보존.
- 상세 MDF_P3_S12_OSCAR.md/.log/_timing.json; 최초실패 _initial.log/_timing.json 보존. 인게임 미실행, 크리드 독립검토/god 통합승인 대기.

## P3 S11 강화 +6~15 구현 (2026-10-18)
- 기존 enhance/잠금/UUID/전용credit/물리재료/실지출원장 Java는 그대로 재사용. pilot.json에 +6~15 임시비용과 성공률100% 추가. +1~5 비용·확률·실패보정 보존. bundle/run 버전은 계약에 맞춰 pilot-p3-4. 강화 표시명·설명에 임시 명시.
- 전54/81/122/183/275/413/620/930/1395/2093, 연철석3/5/8/12/18/27/41/62/93/140. 신규 verifyEnhancementTail은 최악난수99에서도 전구간성공/재화부족/중복UUID/동시UUID/confirm rollback/재생/최대15/실제원장 검증.
- 초기 focused는 재료조회 fixture가 연철석 조건 없이 다른 지급재료까지 읽어서 실패. 연철석 조건 명시 후 focused5 모두 PASS27초(신규tail/기존replay/catalog/snapshot/rules). 전체44는 공유잠금 아래 다음 실행.

## P3 S11 전체 회귀 통과 (2026-10-18)
- focused5 PASS27초 뒤 공유잠금 단일 전체44 모두 PASS/exit0/243.38초. assemble·임시35565 RunRespawnMixin PASS, 잠금해제 확인. OscarP3DB 사후계정0/요청0/schema35.
- 제품 Java 변경 없음. JSON 의미변경은 bundle/run 버전과 강화뿐임을 비교 확인, 첫5단계 비용·확률 동일. 상세 research/MDF_P3_S11_OSCAR.md/.log/_timing.json. 인게임·push·배포 미실행, Creed 독립검토/god 최종승인 대기.
- 2026-10-15 S03 재회귀: 잔여 연결 0, 계정 0 확인 뒤 grok_p3_fixture 공식 회귀 1회 exit 0. 00bf7b7. 인게임 미실행.
- 2026-10-15 P3-S05: 개인 채집. content/gathering.json 임시 지점. 계정 대기시간은 재접속 뒤에도 남고, 생활 경험치는 캐릭터별. 바닐라 캐기는 이 경로가 아니다. V034. verifyGatherNode PASS. 그 뒤 공식 회귀는 exit 1. 보존한 본문은 CharacterProfession의 접속 실패이고 StoryQuestCurve는 그 회차에서 PASS. 인게임 미실행.

- 2026-10-15 S05 잠금 회귀: 06fc1cd, grok_p3_fixture, 잠금 사용, 공식 회귀 1회 exit 0. 인게임 미실행.
- 2026-10-15 P3-S06: 연철석 1을 철괴 1로 가공한다. 철괴 1은 대장간(16,64,16, 반경 4) 안에서만 기초 부품이 된다. 캐릭터 귀속은 재료로 쓰지 못한다. content/crafting.json 임시. 마이그레이션 없음. verifyBasicCraft PASS. 인게임 미실행.
- 2026-10-16 S06 잠금 회귀: d562dc9, grok_p3_fixture, 잠금 사용, 공식 회귀 1회 exit 0. 인게임 미실행.
- 2026-10-16 P3-S04: 양쪽이 확인해야 맡긴 재료가 바뀐다. 취소와 만료는 되돌린다. 두 계정 잠금은 UUID 오름차순. 옮기기 전에 SupplyStay.refuseMove. V033 trade_offers. content/trade.json 임시 60초. 패킷 없음. verifyDirectTrade PASS. 이 커밋의 전체 회귀는 아직. 인게임 미실행.
- 2026-10-16 S04 잠금 회귀: 24002cc, grok_p3_fixture, 잠금 사용, 공식 회귀 1회 exit 0. 인게임 미실행.
- 2026-10-16 S04 수정: 확인은 제안 버전에 묶인다. 내용이 바뀌면 버전이 오르고 양쪽 확인은 풀린다. 줄이 없으면 확인은 거절. 완료·취소·만료 줄은 남긴다. 전도 맡길 수 있고 원장 사유는 trade.in, trade.out. V037. verifyDirectTrade PASS. 이 수정의 전체 회귀는 아직. 인게임 미실행.
- 2026-10-18 S04 83fa4d2 잠금 회귀: grok_p3_fixture, exit 0. 인게임 미실행.
- 2026-10-18 P3 플레이 접근: protocol 33. F7 임시 화면에서 금고·상점·채집·제작·직접 거래. 좌표는 서버 위치. 재련·계승 없음. 기존 서버 함수는 그대로. 잠금 회귀 exit 0. 인게임 미실행.

## P3 S04/S05/S06 통합 (2026-10-18)
- 승인된 83fa4d2 병합: Grok 제품·마이그레이션 원본 보존, 양쪽 문서·회귀 태스크 합집합. 신규 검사 3개는 기존 공용 P3 DB guard 사용.
- 회귀 스크립트 내부 공유 잠금 단독 사용. 외부 잠금 runner 중첩 실행 금지. Oscar/UTC/commit/dirty/token 기록 및 소유 token 확인 후 해제. 전체 회귀 결과 대기.

## P3 S04/S05/S06 통합 전체 회귀 결과 (2026-10-18)
- 검증 커밋 8e18c501e2b007a6119fb14a5595f260ffec56c3, clean. 공유 잠금 단일 전체47 PASS/exit0/257.05초(잠금 대기 포함). 신규 직접거래·제작·채집 검사 포함, assemble/임시35565 RunRespawnMixin PASS.
- OscarP3DB accounts0/operation_requests0/schema37, V033/34/35/37 및 신규4테이블·거래version 양수제약 확인. 자기token 확인 후 잠금 해제 확인.
- Grok 제품11개 원본보존, 검사guard 추가수정 불필요. 상세 hive/research/MDF_P3_GROK_INTEGRATION_OSCAR.md/.log/_timing.json. Pam 독립통합검토 요청, S13 PASS 전 S14 구현보류. push/배포/실제플레이 미실행.

## P3 S14 경매·분배 구현 (2026-10-18)
- god908e80: S13 대기 철회/Pam 통합 PASS 뒤 2f77fbf에서 구현. V038·auction.json·AuctionCatalog/Repository, 완료 트랜잭션 생성/기존 expiry 정산, 저널 입찰·이탈 API. Grok 수령·패킷·화면 미수정.
- 자격0미생성/1직접/2+경매, 최초상자 별도/매완료 특별품ACCOUNT. 임시40전·60초·마감+10/최대120·5%올림 최소증분/동가후속거절. wallet 잠금예약·교체환급·불변결과재생, 우편정산원자성.
- goddb93c8/ef903b: INTEGER 우편, 기존event_id 재사용/이벤트별 UNIQUE확장. 상한부분환급+초과우편/금액분할/이벤트재생. 기존7일캐릭터삭제 호환FK, 미정산최고가보호.
- compile 최초 private helper 접근 오류 수정. 첫focused3 PASS44초. 추가fixture생성timeout2회(경매전)와상한fixture초기화순서실패 보존; JDBC제한미변경/실패준비cleanup보완. 격리focused3 PASS35.71초. 삭제호환신규검사 포함 잠금전체48 검증 예정.

## P3 S14 전체 회귀 결과 (2026-10-18)
- clean41be420bf890640dea818517e015f78185aebfb5에서 공유 잠금 단일 전체48 PASS/exit0/207.26초. assemble·임시35565 RunRespawnMixin PASS. 상한부분/전액환급, 4.29bn 분할우편/이벤트재생, 오프라인낙찰, 교차경매잔액, 정산롤백·재시작, 종료경매캐릭터삭제/타인우편보존 포함.
- 사후 OscarP3DB accounts0/operation_requests0/run_auctions0/schema38, mailbox.event_id UUID PK/quantity INTEGER/>0/이벤트별 UNIQUE 확인. 전체검사 및 사후조건 검사 모두 자기token 잠금 해제 확인.
- 상세 hive/research/MDF_P3_S14_OSCAR.md/.log/_timing.json/_postconditions.log. 초기 실패 로그 별도보존. Creed 독립검토/god 최종통합 대기. Grok S13 수령·패킷·화면/프로토콜 미수정, 실제플레이·push·배포 미실행.
- 2026-10-18 S13: oscar/mdf-p3 2f77fbf를 --no-ff로 받았다. protocol 33. 우편 행은 읽어서 한 번만 수령한다. 넣는 코드는 그대로. currency.copper는 지갑과 mail.claim. beacon_core는 ACCOUNT. 장비 상자는 보관함. 지급 물품은 거절. V038은 안 바꿈. 잠금 회귀 exit 0. 인게임 미실행.
- 2026-10-18 S13 추가: 수령은 행마다. 지갑 상한을 넘으면 그 행은 우편에 남고 안내 문구를 보낸다. verifyMailboxClaim PASS. 같은 item의 여러 행은 V038 전이라 시험 DB에 넣을 수 없었다.
- 2026-10-18 재련·계승: F7 임시 화면에 버튼을 붙였다. 재련은 불러온 첫 장비, 계승은 첫 장비와 둘째 장비. 기존 requestRefinement·requestInheritance만 호출한다. protocol 33. compileClientJava 성공. 인게임 미실행.

## P3 최종 통합 준비 (2026-10-18)
- god86bf5f 승인: 7f1d0c2에 Grok13cb162 --no-ff 병합. 충돌3(PROGRESS/TEST_RESULT/회귀목록)은 양쪽기록과검사 합집합 보존. Grok제품/검사 원본보존, 최종protocol33. V028~V038/V036비움 유지.
- 필수다중금전우편검사로 두번째 mail.claim 원장23505 재현. godad0c3a 승인예외: 새V039(기존V038불변), mail.claim만(character,mail_event_id) 유니크/다른원장기존부분UNIQUE 유지, grantCopper SQL+event값전달만수정.
- V039 모호한기존우편매칭은원자롤백/구스키마38보존, 정상legacyID·금액·source보존과정확eventbackfill/이벤트중복거부/비우편중복보호를잠금하실증. 테스트용seed만정리.
- 수정후 집중3 PASS19초(다중행/상한보존/재생/이후수령, 기존MailboxClaim, protocol33). 초기실패보존. 단일잠금 전체50 예정, 아직최종통합PASS아님.

## P3 최종 통합 전체 회귀 결과 (2026-10-18)
- clean merge a3ee02234a749b5dbe57f1cd0ea8bc515c45e530(7f1d0c2 +13cb162)에서 잠금 단일 전체50 PASS/exit0/214.73초. protocol33 및 assemble·임시35565 RunRespawnMixin PASS.
- 필수시나리오: 같은런금전우편3행 독립수령, 2행수령후지갑상한/남은행보존, 재요청무중복, 잔액사용후후속수령 PASS. godad0c3a 승인 V039/최소event전달 예외만 Grok코드수정, V038불변.
- 사후OscarDB accounts0/operation_requests0/run_auctions0/schema39. V028~V038순서/V036비움 유지, V039추가. non-mail기존부분UNIQUE/mail.claim별eventUNIQUE 확인. 전체 및 사후확인 모두 자기잠금해제.
- 상세 hive/research/MDF_P3_INTEGRATION_OSCAR.md/.log/_timing.json/_postconditions.log, V039이전증거 MDF_P3_V039_MIGRATION_OSCAR.log, 집중실패/수정후로그 보존. V039 Creed 별도검토/god통합승인 대기, push/mainmerge/실제인게임 미실행.
- 2026-10-18 플레이 빈칸: c02368a 위로 빨리 감기한 뒤, 거래 상대는 `임시 거래 받기`로 제안 번호와 version을 읽고 맡기기·확인을 보낸다. 경매는 `forRun`·`bidJournaled`·`leaveJournaled`만 호출한다. 입찰액은 서버가 준 최소액이다. protocol 33. 경매 서버 함수와 마이그레이션 파일은 안 바꿈. 팁 `6062515`. grok_p3_fixture 잠금 전체 회귀 exit 0.

## P4-S01 (2026-10-18)
- protocol 34. P3(33) Hello는 "달마루 통신 버전이 맞지 않습니다."로 끊고 Welcome을 보내지 않는다. F6 `임시 파티`는 로딩 뒤 거절만 보여 준다. 파티 명단·화로·보스·반환은 성공으로 처리하지 않는다. V040/V041/V042 파일 없음. push 없음. 인게임 미실행.

## P4 S01 서버 계약 (2026-10-18)
- 승인 conv-c3d6bd, 기준728fe72에서 oscar/mdf-p4. Active Spec: J03~J07/J22 임시값·서버 입력/결과/상태·개인제거 Connection 어댑터 계약 우선. Grok의 통신/화면/protocol34/V040·41 소유권 유지.
- 제품 c8a804835c4420339d2166e6962138095be6fadb: root schema5/pilot-p4-1, BeaconMechanics frozen 정의 및 엄격 검증. P3 이하 mechanics=null로 기존 스냅샷 보존. RunMechanicAccess 계약 및 docs/P4_SERVER_CONTRACT.md.
- 집중3 PASS11초, clean 제품에서 공유잠금 단일전체53 PASS/exit0/211.95초. assemble·임시35565 RunRespawnMixin PASS, 자기잠금해제/파일없음 확인. 증거 hive/research/MDF_P4_S01_OSCAR.md/.log/_timing.json.

## P4 S02 서버 화로 채널 (2026-10-18, 화면 통합 대기)
- 제품9887bdfe8d2d62e4536301545a896491b7832d72: BrazierMechanic 및 RunRuntime implements RunMechanicAccess. 시작시 참가자/run/revision/단계/생존/3블록/시야 검증, 명시입력·80틱·화로 독점·중복 시간초기화 없음. 0.5블록 이상 이동/사망/단절/차원 변경 취소. 실제 성공만 기존 S12 콜백, 모든 화로 성공 후 문 개방. P3 이하 근접 체류 경로 보존.
- A02 세부 경계: 완료 시각 차20틱 이하 그룹, 각자80틱 수행 후 먼저 끝난 채널은 최대20틱 더 유지. 불성립 시 취소 후 재시도. 성공 화로 유지/마지막 잔여 화로는1명. god에 세부 해석과 검토 필요를 보고.
- 집중3 PASS17초(79/80틱, 중복/소유, 정확0.5 수직이동 포함, 취소/단절, 1/2/3/4인, 20/21틱 협동/잔여수). clean 제품 단일전체54 PASS/exit0/231.99초(잠금대기 포함), assemble·임시35565 RunRespawnMixin PASS. 자기잠금해제 기록 확인 후 Grok이 다른 token으로 잠금 확보, 타인 잠금 미변경.
- 증거 hive/research/MDF_P4_S02_OSCAR.md/.log/_timing.json. Grok 입력/기술 성공/실제HP·보호막 피격 콜백/HUD 통합 대기. bosses=[]/neglect=IDLE,0은 S04/S03 미연결 필드. 화면 슬라이스 전체 완료나 사람7항목 PASS가 아님. 다음 S03→S04→S05→S07→S10.
- 결과기록의 PowerShell→Python 입력 인코딩 손상을 복구. 제품·검사 소스는 회귀 검증 커밋과 동일하므로 반복 회귀하지 않음. Pam/공유계약 Creed 및 S02 계획상 Creed 독립 검토를 god에 요청.

## P4-S02 화면 (2026-10-18)
- 화로 위치 우클릭만 `startBrazier`로 보내고, 그 외 보호 구역은 기존 거절을 유지한다. 취소 요청은 `cancelBrazier`. HUD는 점화 수와 남은 틱만 보여 준다. bosses와 neglect는 그리지 않는다. 기술·피격 연결은 오스카 S03 커밋을 기다린다. protocol 34. push 없음. 인게임 미실행.
- 잠금 단일 전체 회귀는 S06 작업본과 함께 exit 0. 표는 P4-S06.

## P4-S06 (2026-10-18)
- V040. `run_party_control`, `run_member_lifecycle`, `run_party_invites`. `run_participants`는 지우지 않는다. `disconnect_at`은 채우지 않는다. 메모리 대기 파티는 저장하지 않는다.
- 초대는 파티장·같은 계정·단계 READY만. 명단 revision이 다르면 오래된 초대. ACTIVE면 준비 중. 이탈자는 단계보다 먼저 거절한다.
- F6 `임시 파티`는 로딩, `임시 초대`, `임시 수락`을 보여 준다. 서버 사유를 그대로 쓴다. 성공으로 처리하지 않는다.
- 런 입장 코드는 `PartyRunService.open`을 호출하지 않는다. 명단이 없으면 `거절: 파티 명단은 아직 열리지 않았습니다.`
- `verifyRunPartyMembership`은 build.gradle에 없다. 잠금을 잡고 따로 PASS. 전체 회귀 표에는 없다. 오스카 등록이 필요하다.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 197초. 검사 53개와 p1_integration_smoke.ps1 전부 PASS. 잠금은 끝나고 삭제. push 없음. 인게임 미실행. S03 `mechanicActions` 한 줄은 아직 없다.

## P4-S08 준비 (2026-10-18)
- V041 `run_kick_votes`. 대상은 분모에서 빠진다. 3명은 찬성 2/2, 4명은 2/3. 무응답은 기권이라 분모를 줄이지 않는다. 30초가 지나면 만료. 같은 대상은 닫힌 시각부터 60초. 59초는 거절, 60초는 허용. 보스 전투와 완료된 공략은 확정하지 않는다. 2명은 열지 않는다.
- 정족수가 차도 `MemberExitAdapter.removeMember(..., KICKED)` 호출 자리만 있고, 어댑터는 비어 있다. 반환은 `WAITING`과 `거절: 추방 제거는 아직 준비되지 않았습니다.` 멤버는 지우지 않는다. 추방 확정은 반환하지 않는다.
- F6 `임시 파티`에 `추방 투표`, `찬성`, `반대`. 화면은 서버 사유만 보여 준다.
- `verifyRunKickVote`는 build.gradle에 없다. 잠금을 잡고 따로 PASS. 전체 회귀 표에는 없다.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 230초. 검사 53개와 스모크 PASS. 이 슬라이스는 제거가 없어 PARTIAL. push 없음. 인게임 미실행. S03 한 줄은 아직 없다.

## P4-S03 입력 연결 (2026-10-18)
- oscar/mdf-p4 @8112574를 머지했다. 오스카 파일은 머지로만 들어왔다.
- `mechanicActions`의 기술 인자는 플레이어 UUID다. `skillUsed`는 ServerPlayer라 한 줄 메서드 참조는 컴파일되지 않는다. 서버에서 UUID로 플레이어를 찾아 `skillUsed`를 호출하고, 피격은 `receivedHit`를 그대로 연결했다.
- 환경 피해는 적대 판정이 아니면 `receivedHit`로 들어가지 않는다. 그 판정은 오스카 전투 코드에 있다.
- grok_p3_fixture. 잠금 대기 5회를 포함한 단일 전체 회귀 exit 0, 약 365초. 검사 56개와 스모크 PASS. verifyCombatConsistency, verifyBrazierNeglect, verifyProtocolVersion 포함. 인게임 미실행. push 없음.

## P4-S03 방치 HUD (2026-10-18)
- 화로 단계 HUD에 스냅샷 방치 상태만 표시한다. IDLE은 `임시 방치 남은 N초`, WARNING은 `임시 경고 남은 N초`, DAMAGING은 `임시 피해 중 · 다음 N초`. 초는 틱을 20으로 올려 센다. bosses는 패킷에 넣지 않는다. protocol 34.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 216초. 검사 56개와 스모크 PASS. verifyProtocolVersion, verifyClientScreenBounds, verifyBrazierNeglect 포함. 인게임 미실행. push 없음. 바닐라 소리는 이번 지시에 없어 넣지 않았다.
- 이어서 클라이언트만: WARNING으로 바뀌는 패킷에 종 소리 1회, DAMAGING으로 바뀌는 패킷에 피격 소리 1회. 같은 상태가 이어지면 다시 내지 않는다. 서버는 안 고쳤다. verifyProtocolVersion PASS. 전체 회귀는 다시 돌리지 않음. 인게임 소리는 듣지 않음.

## P4-S08 크리드 수정 (2026-10-18)
- 같은 대상 60초는 `opened_at` 기준이다. 119초는 거절, 120초는 허용. 성공·만료 모두 개시 시각을 쓴다.
- 보스 전투는 GATEKEEPER와 BEACON이다.
- 새 투표와 명단 조회는 만료된 열린 투표를 먼저 닫는다. 개시 31초 뒤 다른 대상 투표는 열린다. 같은 대상은 60초 안이면 거절한다.
- 추방 확정은 여전히 반환하지 않는다. verifyRunKickVote는 잠금 아래 PASS이고 전체 회귀 스크립트에는 없다.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 213초. 검사 56개와 스모크 PASS. push 없음. 인게임 미실행.

## P4-S04 보스 HUD (2026-10-18)
- oscar/mdf-p4 @3ab081d를 머지했다. `bossHooks(RUN_RUNTIME::bossDamageTaken, RUN_RUNTIME::bossSkillHit)`는 인자 타입이 맞아 그대로 연결했다.
- 보스 목록이 있으면 화로 단계가 아니어도 HUD에 체력/최대, 자세/최대, 보통·붕괴·면역, 남은 초를 표시한다. 목록이 비면 줄을 지운다.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 206초. 검사 61개와 스모크 PASS. verifyBossPartyScaling, verifyBossPosture, verifyRunKickVote, verifyProtocolVersion 포함. 인게임 미실행. push 없음.

## P4-S09 화면 경로 (2026-10-18)
- PARTIAL. F6 버튼과 파티 제목은 `파티`. 줄은 상태, 대상, 명단, 초대, 수락, 추방 투표, 찬성, 반대, 닫기. 열릴 때와 명단 버튼이 `party_menu`를 다시 요청한다.
- HUD는 위에서 보스, 방치, 화로 순이다. 빈 줄은 빼고 10픽셀 간격이다. 화로·방치·보스 수치의 `임시` 문구는 유지한다.
- 호환 확인 직후 `sendBrazierHud`로 스냅샷을 다시 보낸다. 스냅샷이 없으면 빈 패킷을 보내지 않는다. 늦은 파티 응답은 버리고, 거절 뒤에는 다시 요청할 수 있다. `추방 확정`은 화면에 올리지 않는다.
- 자진 이탈, 3분 재접속, 추방 확정 화면은 없다. 봉화창·혼파·원혼화염 표시도 없다. 완료와 보상은 기존 F7을 이번 해시에서 다시 연결하지 않았다. 런 입장은 여전히 `PartyRunService.open`을 호출하지 않는다.
- `verifyP4PlayAccess`는 build.gradle에 없다. 초기화 스크립트로 PASS. verifyProtocolVersion, verifyClientScreenBounds, verifyClientReplyRecovery PASS. DB 없음. 잠금 전체 회귀는 돌리지 않음. c9bee3e 회귀를 이 변경의 통과로 쓰지 않는다. 인게임 미실행. push 없음.

## P4-S07 연결 (2026-10-18)
- 머지 `f660118`(47c44c2). 오스카 파일은 머지로만 들어왔다. S05 예고 클래스도 그 머지에 포함된다.
- 정족수 뒤에는 `RunMemberExit`가 멤버를 지우고, 커밋 다음에 `publishMemberExit(..., KICKED)`를 호출한다. 화면 상태는 `REMOVED`, 문구는 `추방 확정`. V042는 투표 결과에 `REMOVED`를 추가한다.
- F6 `자진 이탈`은 `requestVoluntaryExit(player, -1)`. 입장과 재접속은 `bindCharacter`. 이탈 뒤 `memberExited`가 `COMBAT.remove`를 호출한다.
- 열린 투표 분모는 `left_at`이 없는 유권자만 센다. `disconnect_at`만 있는 유예 단절은 분모에 남는다.
- 입장 트랜잭션이 명단을 READY로 연다. 봉화창·혼파·원혼화염은 서버 파티클이다. 클라이언트 예고 화면은 없다.
- grok_p3_fixture. 잠금 단일 전체 회귀 exit 0, 약 212초. 검사 64개와 스모크 PASS. verifyRunKickVote, verifyRunMemberExit, verifyRunReconnectWindow, verifyBossTelegraph 포함. verifyP4PlayAccess는 회귀 밖이고 따로 PASS. 인게임 미실행. push 없음.

## P4 최종 통합 (2026-10-18, Toby)
- 3c06abe 낡은 검사 4개 삭제. 911554a grok/mdf-p4 043f5c2 merge(충돌 0, 그록 파일 손수정 없음) + verifyP4PlayAccess 등록. 프로토콜 34 한 곳, V001~V042(V036 비움).
- 상세: hive/research/MDF_P4_INTEGRATION_TOBY.md. 크리드 g448 결과 미수신. 서버/클라이언트 실행·던전 입장·사람 7항목 미실행. push 없음.

## P4 봇 결함 2건 (2026-10-20, MDF-23)
- 기준 a5aa5ff, 브랜치 grok/mdf-p4-fixes. 프로토콜 34. 마이그레이션 없음.
- ACTIVE 입장 문구 `???? ??? ??????.`는 소스에 물음표가 그대로 있던 것이다. 재작성 전 문장 `폐봉수대 공략을 시작했습니다.`로 되돌렸다. 재입장 문구도 `기존 공략 예약입니다.`로 되돌렸다.
- F6 초대는 런 명단용이다. 명단은 입장 때 열리므로 입장 전 초대는 의도된 기능이 아니다. 마을 파티는 `/party`다. 입장 전에는 초대·수락 버튼을 숨기고, 서버는 `거절: 입장 후 초대할 수 있습니다.`를 보낸다. 입장 후 READY(`임시 명단 … 준비`)에서만 버튼이 보인다.
- grok_p3_fixture. 집중 검사 PASS. 잠금 전체 회귀 exit 0, 약 209초, FAIL 0. push 없음. 인게임 미실행.

## P4 쌍도끼 검사 기대값 (2026-10-20, MDF-23)
- 제품 코드는 안 바꿨다. 쌍도끼 share 0.5는 그대로다. 검사 기대 공격력만 48에서 24로 바꿨다. 배율 0.55, 간격 10틱은 같다.
- verifySoloCombatDefinitions를 전체 회귀 목록에 넣었다.
- 집중 검사 PASS. Toby 잠금 5회 대기 뒤 grok_p3_fixture 전체 회귀 exit 0, FAIL 0. push 없음.


## MDF-22 런 귀환 회복
- 빵 판매안 취소. 완주/실패/이탈과 미처리 귀환에서 공통 RunExitRecovery로 최대 체력·허기·포만감 회복.
- 집중 회귀 PASS. 전체 75개 중 74개 PASS, 기존 런 하네스의 회복 함수 의존성 누락 1개 수정 후 재검사 PASS. 배포 JAR 부팅 PASS(25575/복사 DB), 자체 서버 종료·락 반환 확인. 상점/보스/마이그레이션/통신 규약 변경 없음.

- 2026-12-18 통합 기준 브랜치 oscar/mdf-p7-integration 생성(grok/mdf-p6-small 기준, 작업 트리 .worktrees/p7-main). AGENTS.md 정정, docs/IMPLEMENTATION_STATUS.md 추가. 빌드·시험·commit·push 없음.

- 2026-12-18 p7 기준선 회귀 PASS(fixture DB, FAIL 0). 실기 QA는 미수행. 상세 TEST_RESULT.md.
## mdf-bot (2026-10-20, Oscar)
- oscar/mdf-bot: tools/mdf-bot 전용 protocol34 MCP 봇·정상 입력 시나리오·P4 DB 백업/fixture/잠금/종료 구현. 제품 코드 변경 없음.
- PARTIAL: 1/2/3인 입장·재접속·이탈·부활, 2인 철문수장 HP19440/자세1105 확인. 1인 부활 후 정지·F6 마을 초대 거절·상태 문구 손상 보고. 완주 실패, 화로/완주 우편/수련 미검증.
- tools/mdf-bot/PLAYTEST_RESULT.md(공유본 hive/research/MDF_P4_BOT_PLAYTEST.md), 화면 전용15분 체크리스트, 승인 fixture SQL·선별 증거 포함. Pam 리뷰 요청 예정, push 없음.

## mdf-bot 수정본 재시험 (2026-10-20, Oscar)
- god 승인 5194c59를 새 detached .worktrees/p4fix-build에서 build -x test 성공, 25569 JAR만 교체. 서버 제품 코드 손수정 없음.
- 솔로 부활 후 다음 무리·철문수장 진행 PASS. 검·방패 정상 Lv15 B/C fixture/감사 추가. 보행 collision 플래그 undefined 오류를 봇에서 교정.
- PARTIAL 유지: 솔로/2인 완주 실패, 3인 투표는 첫 무리 전체 실패로 정족수 경로 미도달. 화로/우편/수련 미검증. 수정 전후 증거와 정상 회복·전투 한계를 보고서에 분리. god 경유 Pam 리뷰 요청.


## MDF-23 봇 잔여 검증 (2026-10-20)
- 솔로 완주·두 우편 수령, 3인 철문수장 뒤 추방 OPEN/REMOVED PASS. 제품/fixture 변경 없음.
- P1/P2 정상 API 검증 결과와 미검증 양성 경로는 tools/mdf-bot/P1P2_PLAYTEST_RESULT.md. 화면 항목만 총5분.

- 2026-12-18 p7 병합(toby/mdf17, grok/mdf-p3-duo) 후 회귀 PASS. oscar/mdf-p5-s14는 p6-small에 동일 패치(9480909)가 있어 미병합. 미커밋.

## MDF-21 봇 검증 계속
- 봇 실행/병렬 준비에서 fixture 전체 회귀 락 사용 제거. 25569 플레이는 회귀와 독립 실행.

- 2026-12-18 OPS-002 구현: V051 recovery_points(추가 전용, restore는 출처 필수) + RecoveryPointCheck, 회귀 등록. 봇 잠금 수정(8144557) 반영. 운영 DB 미적용, 봇 실기 QA는 p4-playtest 환경 허락 대기.

- 2026-12-18 OPS-003: docs/REQUIREMENT_EVIDENCE.md 추가(요구사항↔verify 과제↔실기 상태). 인용 과제명은 build.gradle과 대조 완료. PLT-002는 verifyProtocolVersion으로 이미 덮여 있어 추가 개발 없음. PLT-003은 전용 증거 없음. 시험 실행 없음(문서만).

- 2026-12-18 p7 실기 QA 환경 구축(포트 25581/DB oscar_p7_qa) 및 봇 코덱·시나리오 프로토콜 35 정합. 솔로 완주 봇 시험은 철문수장 약42- 2026-12-18 p7 실기 QA 환경 구축(포트 25581/DB oscar_p7_qa), 봇 코덱·시나리오 프로토콜 35 정합. 솔로 완주 봇 시험은 철문수장 약 42% 진행 후 FAIL(원인 미판정). 상세 TEST_RESULT.md. 증거 폴더 evidence/는 gitignore.
- 2026-12-18 QA 세계 시드 고정(6540421605321006900). p1p2 7/9 PASS, FAIL 2는 시나리오 선행조건·낡은 기대값. profession 봇은 전투 경험치·이동 속도로 중단. 서버 결함은 아직 발견되지 않음.
- 2026-12-19 철문수장 균형 계산: 봇 효율의 약 1.6배면 완주 가능, 압도적 난이도 증거 없음(판정 보류). OPS-001은 verifySessionLifecycle·PremergeRuntime·RunReconnectWindow·P5FieldReviveReconnect 회귀 PASS로 코드 경로 확인, 프로세스 강제 종료·소켓 단절 실기는 미수행.
- 2026-12-19 솔로 완주 봇 시험(장비 지급): 보스 약77% 처치 후 실패, 서버 예외 없음. 앞선 장비 미지급 시험 결론 철회. 균형 판정은 완주 미달성으로 보류. 다음: 봇 회피 개선 또는 사람 확인. 사용자 요청으로 여기서 중단.
- 2026-12-23 솔로 완주 봇 시험 PASS(준비된 전사 기준). 이전 FAIL은 봇 준비 누락으로 무효, 균형 결론 폐기. 피해 진단 로그 추가(옵트인). docs/MAIN_MERGE_PLAN.md 추가(main은 p7의 조상, 충돌 없음, 운영 DB는 V024). 회귀 재실행 후 커밋 예정.
- 2026-12-23 OPS-001 재접속 봇 시험 PASS 4/4(정상 종료·소켓 절단). 봇에 dropSocket 추가. 사망 중 끊김·격리 미검증.
- 2026-12-23 OPS-001 전투·사망 중 소켓 절단 봇 시험: 서버 정상(부활 횟수 차감 확인). 다인·격리 몸체 피해는 미검증.
- 2026-12-23 2인 파티 끊김 PASS. 강제 종료 후 복귀 표시는 정상 유지됨(재현 확인), 앞선 공백 보고는 철회. 접속 직후 복귀 중 끊김 가설만 미검증.
- 2026-12-23 main 병합·push 완료(8de3af6), 운영 DB V025~V051 적용 완료(백업·리허설 후).
- 2026-12-23 운영 DB 복사본(V051 적용 후)에서 새 JAR 격리 기동(포트 25581) 확인: Done 1회, 예외·ERROR 0. 복사본 삭제. 운영 서버 실기동은 하지 않음.
- 2026-12-24 3인 파티 동시 끊김 PASS(표본 1회). 격리 몸체 피해·4인 미검증.
