# School Integrated Calendar App (인싸 캘린더)

학사 일정과 개인 일정을 통합 관리하는 웹 애플리케이션입니다. Cloudflare Pages, Hono, D1 Database, React를 사용하여 구축되었습니다.

## 주요 기능

*   **통합 달력**: 학사 일정(공통), 학년별 일정, 개인 일정을 한 화면에서 확인.
*   **학년별 필터**: 1, 2, 3학년 보기를 전환하여 해당 학년의 중요 일정(수행평가 등)만 확인.
*   **로그인/권한**:
    *   **일반 학생**: 개인 일정 추가 가능, 공통/학년 일정 조회만 가능.
    *   **인싸 부원 (Admin)**: 공통 및 학년별 공식 일정 추가 가능 (전체 공유).
*   **알림**: (구현 예정) 이메일 및 앱 푸시 알림.

## 기술 스택

*   **Frontend**: React, TypeScript, Tailwind CSS, FullCalendar, Zustand
*   **Backend**: Hono (Cloudflare Workers/Pages), D1 Database (SQLite)
*   **Deployment**: Cloudflare Pages

## 로컬 개발 방법

1.  **의존성 설치**:
    ```bash
    npm install
    ```

2.  **로컬 데이터베이스 설정**:
    ```bash
    # 로컬 마이그레이션 적용
    npm run db:migrate:local
    
    # 초기 데이터(Admin 계정 등) 삽입
    npm run db:seed
    ```
    (주의: `package.json`의 스크립트가 설정되어 있어야 합니다. 없다면 아래 명령어 사용)
    ```bash
    npx wrangler d1 migrations apply DB --local
    npx wrangler d1 execute DB --local --file=./seed.sql
    ```

3.  **개발 서버 실행**:
    ```bash
    npm run dev
    # 또는
    npm run preview (Wrangler 환경 시뮬레이션)
    ```

## 배포 방법 (Cloudflare Pages)

1.  **Cloudflare 로그인**:
    ```bash
    npx wrangler login
    ```

2.  **D1 데이터베이스 생성**:
    ```bash
    npx wrangler d1 create school-app-db
    ```
    *   생성 후 출력되는 `database_id`를 `wrangler.jsonc` 파일의 `d1_databases` 섹션에 복사해 넣으세요.

3.  **프로덕션 DB 마이그레이션**:
    ```bash
    npx wrangler d1 migrations apply DB --remote
    ```

4.  **프로젝트 배포**:
    ```bash
    npm run deploy
    ```

5.  **관리자 계정 생성 (초기)**:
    앱에 처음 접속하여 `huijunyun684@gmail.com`으로 로그인 시도 시, 코드를 아무거나 입력하면 자동으로 Admin 권한으로 생성되도록 데모 로직이 포함되어 있습니다. (실제 운영 시에는 DB에서 직접 관리하거나 보안 로직 강화 필요)

## 디렉토리 구조

*   `src/index.tsx`: 백엔드 API 엔트리 포인트 (Hono)
*   `src/client.tsx`: 프론트엔드 엔트리 포인트 (React)
*   `src/App.tsx`: 메인 리액트 컴포넌트 (달력, 모달 등 UI 로직)
*   `migrations/`: 데이터베이스 스키마 정의
*   `dist/`: 빌드 결과물 (정적 파일 + 워커)
