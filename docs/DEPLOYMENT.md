# 배포

앱의 정적 빌드 기본 경로는 `/Frontier/`입니다. 공개 배포는 검토와 승인 후 진행합니다.

1. 승인된 변경을 GitHub `munwonwe/Frontier`의 `main`에 올립니다.
2. 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. `main`에 푸시하면 검증과 Pages 배포가 자동 실행됩니다. 같은 커밋을 수동으로 재배포하려면 **Actions → Frontier CI and Pages → Run workflow**에서 `deploy`를 선택합니다.

워크플로는 타입·린트·단위·브라우저 테스트와 빌드를 실행한 뒤 `main` 푸시 또는 `main`에 대한 명시적인 수동 요청에서 Pages를 게시합니다. 배포 후 11개 공개 경로의 HTTP 응답과 브라우저 테스트를 확인합니다.

목표 URL은 https://munwonwe.github.io/Frontier/ 입니다.
