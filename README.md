# FRONTIER · Santorini Premium Edition

FRONTIER는 여행, 문화, 체험을 함께 즐기는 활동형 커뮤니티입니다. v1.0 데모는 가상 공지, 활동, 게시글, 회원 및 재정 데이터로 운영 흐름을 체험할 수 있습니다.

## 로컬 실행

Node.js 24와 npm을 사용합니다.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
```

앱 경로는 `/Frontier/`입니다. 회원 공간의 권한 버튼으로 회원, 운영진, 관리자 화면을 이용할 수 있습니다. 데모 상태는 브라우저에 저장되며 회원 공간에서 초기화할 수 있습니다.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

기존 호환 Chromium을 쓰려면 `FRONTIER_CHROMIUM`에 실행 파일 경로를 지정합니다.

## 화면과 운영

HOME, ABOUT, NOTICE, SCHEDULE, ARCHIVE, GALLERY, RULES, MEMBERS, BOARD, FINANCE, ADMIN은 개별 주소를 사용합니다. [관리 가이드](docs/ADMIN_GUIDE.md), [보안 경계](docs/SECURITY.md), [배포 방법](docs/DEPLOYMENT.md)을 참고하세요.
