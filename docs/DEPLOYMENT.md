# 배포

앱의 정적 빌드 기본 경로는 `/Frontier/`입니다. 공개 배포는 검토와 승인 후 진행합니다.

1. 승인된 변경을 GitHub `munwonwe/Frontier`의 `main`에 올립니다.
2. 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. **Actions → Frontier CI and Pages → Run workflow**에서 `deploy`를 선택합니다.

워크플로는 타입·린트·단위·브라우저 테스트와 빌드를 실행한 뒤 수동 배포가 요청된 `main`에서만 Pages를 게시합니다. 배포 후 주요 공개 경로의 응답을 확인합니다.

목표 URL은 https://munwonwe.github.io/Frontier/ 입니다.
