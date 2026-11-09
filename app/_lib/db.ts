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
    // AI 상담원이 받은 문의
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
    // AI 상담원 하루 사용 횟수. 손님 키는 회원이면 user:아이디, 아니면 ip:주소
    await sql`
      create table if not exists chat_usage (
        guest_key text not null,
        day date not null,
        count integer not null default 0,
        primary key (guest_key, day)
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
