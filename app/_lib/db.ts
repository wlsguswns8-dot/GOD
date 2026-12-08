import "server-only";
import postgres from "postgres";

type Sql = ReturnType<typeof postgres>;

// 개발 서버는 파일을 고칠 때마다 모듈을 다시 불러오므로 연결을 전역에 하나만 둔다.
const globalForDb = globalThis as unknown as { sql?: Sql; schema?: Promise<void> | null };

function client(): Sql {
  if (globalForDb.sql) return globalForDb.sql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 환경변수가 없습니다. .env.local 또는 배포 설정에 DB 주소를 넣어주세요.");
  // prepare: false 는 Neon·Supabase 같은 연결 풀러(pgbouncer)에서도 동작하게 하기 위해서다.
  globalForDb.sql = postgres(url, { max: 5, idle_timeout: 20, prepare: false });
  return globalForDb.sql;
}

/** 테이블이 없으면 만든다. 서버가 뜬 뒤 처음 한 번만 실행된다. */
function ensureSchema(sql: Sql) {
  globalForDb.schema ??= (async () => {
    await sql`
      create table if not exists users (
        id serial primary key,
        username text not null unique,
        nickname text not null,
        password_hash text not null,
        created_at timestamptz not null default now(),
        last_login_at timestamptz
      )`;
    await sql`create unique index if not exists users_nickname_lower on users (lower(nickname))`;
    await sql`
      create table if not exists sessions (
        token_hash text primary key,
        user_id integer references users(id) on delete cascade,
        is_admin boolean not null default false,
        expires_at timestamptz not null
      )`;
    await sql`
      create table if not exists login_logs (
        id serial primary key,
        user_id integer references users(id) on delete set null,
        username text not null,
        action text not null,
        at timestamptz not null default now()
      )`;
    await sql`
      create table if not exists rolls (
        id serial primary key,
        user_id integer not null references users(id) on delete cascade,
        at timestamptz not null default now(),
        name text not null,
        category text,
        price integer not null,
        situation text not null,
        price_range text not null,
        starve boolean not null
      )`;
    await sql`create index if not exists rolls_user_at on rolls (user_id, at desc)`;
    await sql`
      create table if not exists wallets (
        user_id integer primary key references users(id) on delete cascade,
        day date not null,
        free_used integer not null default 0,
        paid_used integer not null default 0,
        charges integer not null default 0,
        credits integer not null default 0
      )`;
    // 로그인 실패 기록. 비밀번호 대입 공격을 막는 데 쓴다. key 는 account:아이디 또는 ip:주소
    await sql`
      create table if not exists login_failures (
        key text not null,
        at timestamptz not null default now()
      )`;
    await sql`create index if not exists login_failures_key_at on login_failures (key, at)`;
    // 인증샷 보너스 룰렛 횟수. 날짜가 바뀌어도 남는다.
    await sql`alter table wallets add column if not exists bonus integer not null default 0`;
    // 손님이 남긴 문의. contact 는 답변을 메일로도 받고 싶을 때 적는 이메일이고, 비어 있을 수 있다.
    await sql`
      create table if not exists inquiries (
        id serial primary key,
        user_id integer references users(id) on delete set null,
        name text not null,
        contact text not null,
        message text not null,
        lang text not null,
        created_at timestamptz not null default now()
      )`;
    // 운영자 답변과, 비회원이 자기 문의를 다시 찾을 때 쓰는 토큰의 해시
    await sql`alter table inquiries add column if not exists answer text`;
    await sql`alter table inquiries add column if not exists answered_at timestamptz`;
    await sql`alter table inquiries add column if not exists token_hash text`;
    await sql`create index if not exists inquiries_token on inquiries (token_hash)`;

    // 비밀번호 찾기용 이메일. 예전 회원은 비어 있을 수 있다.
    await sql`alter table users add column if not exists email text`;
    await sql`create unique index if not exists users_email_lower on users (lower(email)) where email is not null`;
    // 비밀번호 재설정 링크. 링크 토큰은 해시만 저장한다.
    await sql`
      create table if not exists password_resets (
        token_hash text primary key,
        user_id integer not null references users(id) on delete cascade,
        created_at timestamptz not null default now(),
        expires_at timestamptz not null,
        used_at timestamptz
      )`;
    await sql`create index if not exists password_resets_user on password_resets (user_id, created_at desc)`;

    // 룰렛이 고른 음식. 인증샷을 올리거나(done) 넘기기(skipped) 전까지 pending 으로 남아 다음 룰렛을 막는다.
    await sql`
      create table if not exists missions (
        id serial primary key,
        user_id integer not null references users(id) on delete cascade,
        source text not null,
        menu_name text not null,
        region text,
        status text not null default 'pending',
        created_at timestamptz not null default now(),
        resolved_at timestamptz
      )`;
    // 회원마다 인증 대기는 하나만 있을 수 있다.
    await sql`create unique index if not exists missions_one_pending on missions (user_id) where status = 'pending'`;
    // 오늘의 도파민으로 뽑은 음식. 하루 3번 제한에서 빼려고 따로 표시한다.
    await sql`alter table missions add column if not exists daily boolean not null default false`;

    // 인증 게시판. 사진은 줄인 JPEG 를 원본(photo)과 목록용 정사각형(thumb)으로 나눠 둔다.
    await sql`
      create table if not exists posts (
        id serial primary key,
        user_id integer not null references users(id) on delete cascade,
        mission_id integer unique references missions(id) on delete set null,
        menu_name text not null,
        region text not null,
        store_name text not null,
        rating smallint not null check (rating between 1 and 5),
        content text not null,
        photo bytea not null,
        thumb bytea not null,
        hidden boolean not null default false,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists posts_created on posts (created_at desc)`;
    await sql`
      create table if not exists post_likes (
        post_id integer not null references posts(id) on delete cascade,
        user_id integer not null references users(id) on delete cascade,
        created_at timestamptz not null default now(),
        primary key (post_id, user_id)
      )`;
    await sql`
      create table if not exists post_comments (
        id serial primary key,
        post_id integer not null references posts(id) on delete cascade,
        user_id integer not null references users(id) on delete cascade,
        content text not null,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists post_comments_post on post_comments (post_id, created_at)`;
    await sql`
      create table if not exists post_reports (
        post_id integer not null references posts(id) on delete cascade,
        user_id integer not null references users(id) on delete cascade,
        created_at timestamptz not null default now(),
        primary key (post_id, user_id)
      )`;

    // 여행 룰렛으로 만든 일정. code 는 공유 주소와 같은 형식의 일정 문자열이다.
    await sql`
      create table if not exists trips (
        id serial primary key,
        user_id integer not null references users(id) on delete cascade,
        code text not null,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`;
    await sql`create index if not exists trips_user on trips (user_id, updated_at desc)`;
    // 여행 룰렛 게시판. 지역과 박 수는 목록에서 걸러 보려고 따로 둔다.
    await sql`
      create table if not exists trip_posts (
        id serial primary key,
        user_id integer not null references users(id) on delete cascade,
        code text not null,
        title text not null,
        content text not null default '',
        region text not null,
        nights integer not null,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists trip_posts_created on trip_posts (created_at desc)`;
    await sql`create index if not exists trip_posts_region on trip_posts (region, created_at desc)`;
    // 공유한 여행 일정의 칸마다 같이 가는 사람이 남기는 👍(1)·👎(-1).
    // plan_hash 는 일정 문자열의 해시, slot 은 일정 안에서 칸의 순서, voter_hash 는 브라우저마다 만든 표식의 해시다.
    await sql`
      create table if not exists trip_votes (
        plan_hash text not null,
        slot integer not null,
        voter_hash text not null,
        value smallint not null check (value in (-1, 1)),
        created_at timestamptz not null default now(),
        primary key (plan_hash, slot, voter_hash)
      )`;
  })().catch((e) => {
    globalForDb.schema = null;
    throw e;
  });
  return globalForDb.schema;
}

/** 스키마 준비가 끝난 DB 클라이언트를 돌려준다. */
export async function db(): Promise<Sql> {
  const sql = client();
  await ensureSchema(sql);
  return sql;
}

/** 같은 값이 이미 있어서(unique 제약) 저장이 거절됐는지 확인한다. */
export function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "23505";
}
