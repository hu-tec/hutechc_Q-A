# 커뮤니티 Q&A

- `index.html` — GitHub Pages로 배포하는 정적 프론트엔드
- `server/` — Render에 배포하는 Node.js + Express + PostgreSQL 백엔드
- `community_qa_responsive_final.html` — 초기 정적(DB 미연동) 데모본, 참고용으로 남겨둠

## 1. 백엔드를 Render에 배포하기

1. 이 저장소를 GitHub에 push 합니다.
2. [Render 대시보드](https://dashboard.render.com/)에서 **New > Blueprint** 선택 후 이 저장소를 연결합니다.
3. 저장소 루트의 `render.yaml`을 인식해서 `qa-backend`(Node 웹 서비스)와 `qa-db`(PostgreSQL)를 자동으로 생성합니다. **Apply**를 눌러 배포를 시작합니다.
4. 배포가 끝나면 `qa-backend` 서비스의 URL(예: `https://qa-backend-xxxx.onrender.com`)을 복사해 둡니다.
   - 첫 실행 시 서버가 `server/schema.sql`로 테이블을 만들고, 비어 있으면 샘플 질문 3건을 자동으로 채웁니다.
   - Render 무료 플랜은 일정 시간 요청이 없으면 슬립 상태가 되어 첫 요청이 느릴 수 있습니다.

## 2. 프론트엔드에 백엔드 주소 연결하기

`index.html` 상단 스크립트의 `API_BASE_URL` 값을 방금 복사한 Render 서비스 주소로 바꿉니다.

```js
const API_BASE_URL = "https://qa-backend-xxxx.onrender.com";
```

수정 후 다시 커밋/push 하면 GitHub Pages에도 반영됩니다.

## 3. GitHub Pages로 프론트엔드 공개하기

1. GitHub 저장소 **Settings > Pages**로 이동합니다.
2. **Source**를 `Deploy from a branch`로 설정하고, 브랜치는 `main`, 폴더는 `/(root)`를 선택합니다.
3. 저장 후 몇 분 뒤 `https://<계정명>.github.io/<저장소명>/` 주소로 접속하면 `index.html`이 열립니다.

## 로컬에서 백엔드 실행하기

```bash
cd server
npm install
set DATABASE_URL=postgres://user:password@localhost:5432/qa   # PowerShell: $env:DATABASE_URL="..."
npm start
```

`index.html`의 `API_BASE_URL`을 `http://localhost:4000`으로 바꾸고 브라우저에서 `index.html`을 열면 로컬 DB와 연동해 테스트할 수 있습니다.

## API

| Method | Path | 설명 |
| --- | --- | --- |
| GET | `/api/questions` | 전체 질문 목록 조회 |
| POST | `/api/questions` | 새 질문 등록 |
| POST | `/api/questions/:id/view` | 조회수 +1 |
| PATCH | `/api/questions/:id/answer` | 답변 등록/수정 |

인증이 없는 데모용 API이므로, 운영 환경에서 실제로 쓰려면 관리자 인증(답변 등록용)과 CORS 허용 출처 제한을 추가하는 것을 권장합니다.
