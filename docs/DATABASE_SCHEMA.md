# 운영 데이터 모델 설계

| 영역 | 테이블 | 관계와 제약 |
| --- | --- | --- |
| 인증·권한 | profiles, memberships, roles, permissions | 인증 사용자 FK, 회원별 승인 상태, 역할별 권한 연결 |
| 공지·활동 | notices, events, event_participants, event_waitlist | 게시 상태, 활동별 마감·정원, 회원과 활동 쌍의 유일성 |
| 게시판 | posts, comments | 작성자와 댓글 게시글 FK, 게시·숨김 상태 |
| 기록·미디어 | albums, media | 활동·앨범 FK, 미디어 공개 범위와 동의 기록 |
| 운영 규정 | rules | 규정 식별자와 버전의 유일성, 적용일·공개 범위 |
| 재정 | dues, transactions | 회원·청구 월의 유일성, 정수 금액, 재정 변경 이력 |
| 운영 | community_settings, audit_logs | 설정 변경과 감사 이벤트에 작업자·시각 기록 |

동시 참가 신청은 행사 행을 잠근 트랜잭션에서 정원·마감·대기 상태를 평가한다. 대기 승급도 같은 트랜잭션 경계에서 처리한다. 감사 로그는 서버에서 추가하고 관리자만 조회한다. 이 문서는 설계안이며 운영 스키마를 설치하지 않는다.
