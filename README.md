# 오늘 저녁 뭐 먹지

랜덤 메뉴 추천 룰렛. 회원마다 로그인 기록과 룰렛 기록을 PostgreSQL에 저장한다.

## DB 설정 (필수)

로그인·회원가입을 쓰려면 PostgreSQL 주소가 `DATABASE_URL` 환경변수에 있어야 한다.
테이블은 처음 접속할 때 자동으로 만들어진다.

1. Vercel 프로젝트 → **Storage** → **Create Database** → **Neon (Postgres)** 를 만들고 이 프로젝트에 연결한다.
   연결하면 `DATABASE_URL` 이 자동으로 들어간다. (Supabase 등 다른 Postgres도 주소만 넣으면 된다.)
2. 다시 배포한다.
3. 로컬에서 실행할 때는 같은 주소를 `.env.local` 에 넣는다.
   ```
   DATABASE_URL=postgres://...
   ```

## 관리자

첫 화면의 **관리자** 버튼 → 아이디 `admin` 으로 로그인하면 `/admin` 에서
회원 목록, 회원별 룰렛 기록, 로그인 기록을 보고 회원을 삭제할 수 있다.
