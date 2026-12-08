import type { Metadata } from "next";
import Link from "next/link";
import { rangeLabel, won } from "../format";
import type { PriceRange } from "../menus";
import { logout } from "../_actions/auth";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { BoardShell } from "../board/BoardShell";
import { AdminLogin } from "./AdminLogin";
import { DeleteUserButton } from "./DeleteUserButton";
import { PostButtons } from "./PostButtons";
import { InquiryAnswer } from "./InquiryAnswer";
import { DeleteTripPost } from "../trip/board/DeleteTripPost";
import { foodInfo, regionLabel } from "../board";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

const LOG_LIMIT = 100;
const ROLL_LIMIT = 200;
const INQUIRY_LIMIT = 100;
const POST_LIMIT = 100;

const LOG_ACTIONS: Record<string, { label: string; className: string }> = {
  login: { label: "로그인", className: "bg-emerald-50 text-emerald-700" },
  logout: { label: "로그아웃", className: "bg-zinc-100 text-zinc-600" },
  reset: { label: "비번 재설정", className: "bg-amber-50 text-amber-700" },
};

// 서버는 UTC로 돌기 때문에 시간을 한국 시간으로 맞춰 보여준다.
function formatTime(d: Date | null) {
  if (!d) return "-";
  return d.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "2-digit",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type UserRow = {
  id: number;
  username: string;
  nickname: string;
  email: string | null;
  created_at: Date;
  last_login_at: Date | null;
  roll_count: number;
  bonus: number;
};
type InquiryRow = {
  id: number;
  created_at: Date;
  name: string;
  contact: string;
  message: string;
  lang: string;
  username: string | null;
  answer: string | null;
  answered_at: Date | null;
};
type PostRow = {
  id: number;
  menu_name: string;
  region: string;
  store_name: string;
  hidden: boolean;
  created_at: Date;
  username: string;
  nickname: string;
  reports: number;
};
type TripPostRow = { id: number; title: string; region: string; created_at: Date; username: string; nickname: string };
type LogRow = { id: number; at: Date; username: string; nickname: string | null; action: string };
type RollRow = {
  id: number;
  at: Date;
  name: string;
  category: string | null;
  price: number;
  situation: string;
  price_range: PriceRange;
  starve: boolean;
};

const card = "rounded-3xl border border-black/5 bg-white p-5 shadow-[0_12px_40px_rgba(60,40,20,0.1)]";
const th = "whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-zinc-500";
const td = "whitespace-nowrap px-3 py-2.5";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const viewer = await getViewer();
  // 관리자가 아니면 로그인 창만 보여준다. 첫 화면에는 관리자 버튼이 없다.
  if (viewer?.kind !== "admin") {
    return (
      <BoardShell back={{ href: "/", label: "← 처음으로" }}>
        <AdminLogin />
      </BoardShell>
    );
  }

  const params = await searchParams;
  const selectedId = Number(typeof params.user === "string" ? params.user : NaN);

  const sql = await db();
  const users = await sql<UserRow[]>`
    select u.id, u.username, u.nickname, u.email, u.created_at, u.last_login_at,
      (select count(*)::int from rolls r where r.user_id = u.id) as roll_count,
      coalesce(w.bonus, 0) as bonus
    from users u left join wallets w on w.user_id = u.id
    order by u.created_at desc`;
  const logs = await sql<LogRow[]>`
    select l.id, l.at, l.username, u.nickname, l.action
    from login_logs l left join users u on u.id = l.user_id
    order by l.at desc limit ${LOG_LIMIT}`;
  const [totals] = await sql<{ rolls: number; today_logins: number }[]>`
    select
      (select count(*)::int from rolls) as rolls,
      (select count(*)::int from login_logs
        where action = 'login' and at >= date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
      ) as today_logins`;

  const inquiries = await sql<InquiryRow[]>`
    select i.id, i.created_at, i.name, i.contact, i.message, i.lang, u.username, i.answer, i.answered_at
    from inquiries i left join users u on u.id = i.user_id
    order by (i.answer is null) desc, i.created_at desc limit ${INQUIRY_LIMIT}`;
  // 답을 기다리는 문의 수. 목록 상한과 상관없이 전부 센다.
  const [{ waiting }] = await sql<{ waiting: number }[]>`
    select count(*)::int as waiting from inquiries where answer is null`;
  const tripPosts = await sql<TripPostRow[]>`
    select t.id, t.title, t.region, t.created_at, u.username, u.nickname
    from trip_posts t join users u on u.id = t.user_id
    order by t.created_at desc limit ${POST_LIMIT}`;

  // 숨긴 글과 신고가 많은 글을 먼저 보여준다.
  const posts = await sql<PostRow[]>`
    select p.id, p.menu_name, p.region, p.store_name, p.hidden, p.created_at, u.username, u.nickname,
      (select count(*)::int from post_reports r where r.post_id = p.id) as reports
    from posts p join users u on u.id = p.user_id
    order by p.hidden desc, reports desc, p.created_at desc
    limit ${POST_LIMIT}`;

  const selected = users.find((u) => u.id === selectedId) ?? null;
  const rolls = selected
    ? await sql<RollRow[]>`
        select id, at, name, category, price, situation, price_range, starve
        from rolls where user_id = ${selected.id}
        order by at desc limit ${ROLL_LIMIT}`
    : [];

  return (
    <main className="min-h-screen bg-[#f3efe9] px-4 py-6 text-zinc-900 sm:px-6 sm:py-10">
      <div className="mx-auto grid max-w-5xl gap-5">
        <header className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">admin</p>
            <h1 className="mt-1 text-2xl font-bold">🔐 관리자 페이지</h1>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-zinc-900/15 px-4 py-2 text-sm font-semibold hover:bg-black/5"
            >
              로그아웃
            </button>
          </form>
        </header>

        <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          {[
            ["회원 수", `${users.length}명`],
            ["전체 룰렛", `${won(totals.rolls)}회`],
            ["오늘 로그인", `${totals.today_logins}회`],
            ["답변 기다리는 문의", `${waiting}건`],
          ].map(([label, value]) => (
            <div key={label} className={card}>
              <p className="text-xs text-zinc-500">{label}</p>
              <p className="mt-1 text-xl font-bold">{value}</p>
            </div>
          ))}
        </section>

        <section id="inquiries" className={card}>
          <h2 className="text-lg font-bold">💬 문의</h2>
          <p className="mt-1 text-xs text-zinc-500">
            답을 기다리는 문의 먼저, 최근 {INQUIRY_LIMIT}건. 답을 저장하면 손님이 사이트의 💬 문의 창에서 볼 수 있고, 이메일을
            남긴 손님에게는 메일로도 보내요.
          </p>
          <div className="mt-3 grid gap-3">
            {inquiries.length === 0 && <p className="py-10 text-center text-sm text-zinc-500">아직 받은 문의가 없어요.</p>}
            {inquiries.map((q) => (
              <article
                key={q.id}
                className={`rounded-2xl border p-4 text-sm ${q.answer ? "border-zinc-100" : "border-amber-300 bg-amber-50/50"}`}
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                  <span className="font-semibold text-zinc-900">#{q.id}</span>
                  <span>{formatTime(q.created_at)}</span>
                  <span className="font-semibold text-zinc-900">{q.name}</span>
                  <span>{q.username ? `회원 ${q.username}` : "비회원"}</span>
                  {q.contact && <span>{q.contact}</span>}
                  <span className="rounded bg-zinc-100 px-1.5">{q.lang}</span>
                  <span className={q.answer ? "text-emerald-600" : "font-semibold text-amber-700"}>
                    {q.answer ? `답변함 ${formatTime(q.answered_at)}` : "답변 기다림"}
                  </span>
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">{q.message}</p>
                <div className="mt-3">
                  <InquiryAnswer id={q.id} answer={q.answer} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">👥 회원 목록</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr>
                  <th className={th}>아이디</th>
                  <th className={th}>닉네임</th>
                  <th className={th}>이메일</th>
                  <th className={th}>가입일</th>
                  <th className={th}>최근 로그인</th>
                  <th className={th}>룰렛</th>
                  <th className={th}>보너스 횟수</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-zinc-500">
                      아직 가입한 회원이 없어요.
                    </td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className={`border-b border-zinc-50 ${u.id === selected?.id ? "bg-amber-50" : ""}`}
                  >
                    <td className={`${td} font-semibold`}>{u.username}</td>
                    <td className={td}>{u.nickname}</td>
                    <td className={td}>{u.email ?? <span className="text-zinc-400">없음</span>}</td>
                    <td className={td}>{formatTime(u.created_at)}</td>
                    <td className={td}>{formatTime(u.last_login_at)}</td>
                    <td className={td}>{u.roll_count}회</td>
                    <td className={td}>{u.bonus}</td>
                    <td className={`${td} text-right`}>
                      <Link
                        href={`/admin?user=${u.id}#rolls`}
                        className="rounded-full px-3 py-1 text-xs font-semibold hover:bg-zinc-100"
                      >
                        기록 보기
                      </Link>
                      <DeleteUserButton id={u.id} username={u.username} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {selected && (
          <section id="rolls" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                🎡 {selected.nickname}
                <span className="ml-1 text-sm font-normal text-zinc-500">({selected.username})</span>님의 룰렛 기록
              </h2>
              <Link href="/admin" className="text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900">
                닫기
              </Link>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-zinc-100">
                  <tr>
                    <th className={th}>시간</th>
                    <th className={th}>결과</th>
                    <th className={th}>카테고리</th>
                    <th className={th}>상황</th>
                    <th className={th}>가격대</th>
                    <th className={th}>예상 가격</th>
                  </tr>
                </thead>
                <tbody>
                  {rolls.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-zinc-500">
                        아직 돌린 룰렛이 없어요.
                      </td>
                    </tr>
                  )}
                  {rolls.map((r) => (
                    <tr key={r.id} className={`border-b border-zinc-50 ${r.starve ? "bg-zinc-900 text-zinc-100" : ""}`}>
                      <td className={td}>{formatTime(r.at)}</td>
                      <td className={`${td} font-semibold`}>{r.starve ? "💀 " : ""}{r.name}</td>
                      <td className={td}>{r.category ?? "-"}</td>
                      <td className={td}>{r.situation}</td>
                      <td className={td}>{rangeLabel(r.price_range)}</td>
                      <td className={td}>{won(r.price)}원</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section id="trip-posts" className={card}>
          <h2 className="text-lg font-bold">🗺️ 여행 룰렛 게시판</h2>
          <p className="mt-1 text-xs text-zinc-500">최근 {POST_LIMIT}건. 장난·광고 글은 삭제하세요.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr>
                  <th className={th}>제목</th>
                  <th className={th}>지역</th>
                  <th className={th}>작성자</th>
                  <th className={th}>올린 날</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody>
                {tripPosts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-zinc-500">
                      아직 올라온 여행 일정이 없어요.
                    </td>
                  </tr>
                )}
                {tripPosts.map((p) => (
                  <tr key={p.id} className="border-b border-zinc-50">
                    <td className={`${td} font-semibold`}>
                      <a href={`/trip/board/${p.id}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {p.title}
                      </a>
                    </td>
                    <td className={td}>{p.region}</td>
                    <td className={td}>
                      {p.nickname} <span className="text-zinc-400">({p.username})</span>
                    </td>
                    <td className={td}>{formatTime(p.created_at)}</td>
                    <td className={`${td} text-right`}>
                      <DeleteTripPost id={p.id} back="admin" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">📸 인증 게시판</h2>
          <p className="mt-1 text-xs text-zinc-500">
            숨김·신고 많은 글 먼저, 최근 {POST_LIMIT}건. 신고가 쌓이면 자동으로 숨겨지니 확인 후 삭제하거나 다시 보이게
            하세요.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr>
                  <th className={th}>사진</th>
                  <th className={th}>음식 · 가게</th>
                  <th className={th}>작성자</th>
                  <th className={th}>신고</th>
                  <th className={th}>상태</th>
                  <th className={th}>올린 날</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody>
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-zinc-500">
                      아직 올라온 인증샷이 없어요.
                    </td>
                  </tr>
                )}
                {posts.map((p) => (
                  <tr key={p.id} className={`border-b border-zinc-50 ${p.hidden ? "bg-red-50/60" : ""}`}>
                    <td className="px-3 py-2">
                      <a href={`/board/${p.id}`} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element -- 관리자 확인용 작은 사진 */}
                        <img
                          src={`/board/photo/${p.id}?s=thumb`}
                          alt={`#${p.id}`}
                          width={48}
                          height={48}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      </a>
                    </td>
                    <td className={td}>
                      <span className="font-semibold">{foodInfo(p.menu_name, p.region).label.ko}</span>
                      <span className="ml-1 text-zinc-500">
                        {regionLabel(p.region, "ko")} · {p.store_name}
                      </span>
                    </td>
                    <td className={td}>
                      {p.nickname} <span className="text-zinc-400">({p.username})</span>
                    </td>
                    <td className={`${td} ${p.reports > 0 ? "font-bold text-red-600" : ""}`}>{p.reports}</td>
                    <td className={td}>{p.hidden ? "🚫 숨김" : "공개"}</td>
                    <td className={td}>{formatTime(p.created_at)}</td>
                    <td className={`${td} text-right`}>
                      <PostButtons id={p.id} hidden={p.hidden} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">📋 로그인 기록</h2>
          <p className="mt-1 text-xs text-zinc-500">최근 {LOG_LIMIT}건</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-100">
                <tr>
                  <th className={th}>시간</th>
                  <th className={th}>아이디</th>
                  <th className={th}>닉네임</th>
                  <th className={th}>구분</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-zinc-500">
                      아직 기록이 없어요.
                    </td>
                  </tr>
                )}
                {logs.map((l) => (
                  <tr key={l.id} className="border-b border-zinc-50">
                    <td className={td}>{formatTime(l.at)}</td>
                    <td className={`${td} font-semibold`}>{l.username}</td>
                    <td className={td}>{l.nickname ?? (l.username === "admin" ? "관리자" : "(삭제된 회원)")}</td>
                    <td className={td}>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          (LOG_ACTIONS[l.action] ?? LOG_ACTIONS.logout).className
                        }`}
                      >
                        {LOG_ACTIONS[l.action]?.label ?? l.action}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
