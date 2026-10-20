# mdf-bot

- 기준: a5aa5ff, 전용 브랜치 oscar/mdf-bot. 범위는 tools/mdf-bot와 결과 문서입니다.
- 계약: DalmaruPayloads/Networking, ClientRequestState, PartyRuntime/PartyRunService, RunRuntime, CharacterRepository, EquipmentRepository, pilot.json.
- 제한: 25569/oscar_p4_playtest/새 봇3명만. 제품·운영·인증·properties·기존 autoplay·완주 기록 수정 금지. GM/순간이동/명령 처치/NoAI 금지.
- 준비: 앱 재시작 후 pg_dump 성공. 전체 백업 후 Lv15 정상 공식 fixture. A 실제 전직 보행 차단 뒤 B/C만 승인 fallback. SQL과 A 불변 비교 보존.
- 구현: protocol34 codec, 제한 MCP stdio 서버와 정상 입력 시나리오, DB guard/잠금/종료, 집중 검사. 글로벌 MCP 설정 변경 없음.
- 상태: PARTIAL. PLAYTEST_RESULT.md에 실제 통과/실패/미실행 구분. 1인 부활 후 진행 정지, 2인 보스 생존 실패로 화로·완주·보상 미검증. 패킷 구현을 플레이 PASS로 보지 않습니다.
- 종료: 직접 실행한 서버/봇 및 25569 리스너 없음 확인. 토비 후속 회귀 잠금 미수정.
- 다음: god를 통한 Pam 리뷰와 제품 문제 검토. 별도 조정 전 추가 서버 실행 없음. 파티클 영역 회피 AI는 미구현.
