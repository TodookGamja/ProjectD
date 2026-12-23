# main 정렬 계획 (2026-12-23, 읽기 전용 조사 결과)

> 이 문서는 계획만 담는다. 병합·push는 사용자 승인 후에만 수행한다.

## 현재 상태
- 기준 브랜치: `oscar/mdf-p7-integration`(= `grok/mdf-p6-small` + 병합 2건 + OPS-002 + 봇 정합).
- 로컬 `main`은 이 브랜치의 **조상**이다. `main..p7` 245커밋, 반대 방향 0커밋.
- `git merge-tree`로 확인한 충돌: **없음**. 병합하면 `main`이 p7 위치로 **fast-forward**된다(410파일 +44,069/-894).
- 로컬 `main`은 `origin/main`보다 7커밋 앞서 있다(MDF-5 병합, 문서 기준선, 자동 플레이 도구 기록 등). 원격에는 `p6/integration`, `grok/mdf-p6-small`은 있고 p7 브랜치는 없다.

## 권장 순서
1. 최신 회귀 재확인(`tools/p1_regression.ps1`, fixture DB) — 마지막 PASS 104/FAIL 0 이후 서버 코드가 바뀌었으면(진단 로그 등) 다시 돌린다.
2. 사용자 승인.
3. `git switch main && git merge --ff-only oscar/mdf-p7-integration`(로컬만).
4. 원격 반영은 별도 승인: `git push origin main`은 로컬 main이 원격보다 7커밋 앞서 있어 그 7커밋도 함께 올라간다. p7 브랜치도 올릴지 정한다.
5. 운영 DB: V025~V051 마이그레이션을 `ProjectD`에 적용하는 것은 병합과 별개의 작업이며 백업(`recovery_points` 기록 포함)과 별도 승인이 필요하다. 이 계획은 운영 DB를 바꾸지 않는다.

## 주의
- 운영 `ProjectD`는 읽기 전용 확인 결과 최대 버전 V024(22개 적용)이다. V025~V051이 미적용이다. 새 JAR을 운영에 올리면 마이그레이션 없이는 기동이 실패할 수 있다.
- `.worktrees/`의 구형 작업 트리 약 40개는 병합과 무관하다. 다른 에이전트의 미커밋 변경이 있을 수 있어 삭제하지 않았다.
