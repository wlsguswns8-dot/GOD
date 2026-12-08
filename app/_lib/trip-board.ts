import "server-only";
import { cache } from "react";
import { db } from "./db";

/** 여행 룰렛 게시판 한 쪽에 보여줄 글 수 */
export const TRIP_PAGE_SIZE = 20;
/** 글이 이만큼 모이기 전에는 게시판을 검색엔진에 올리지 않는다(빈약한 페이지로 보이지 않게). */
export const TRIP_INDEX_MIN_POSTS = 10;
/** 글 본문이 이보다 짧으면 그 글은 검색에 올리지 않는다. */
export const TRIP_INDEX_MIN_CHARS = 50;

export type TripPostSummary = {
  id: number;
  title: string;
  region: string;
  nights: number;
  excerpt: string;
  nickname: string;
  createdAt: number;
};

export type TripPost = TripPostSummary & { code: string; content: string; userId: number };

export async function listTripPosts(page: number, region: string | null) {
  const sql = await db();
  const offset = (Math.max(1, page) - 1) * TRIP_PAGE_SIZE;
  // 같은 조건 조각을 두 쿼리에 쓰므로 쓸 때마다 새로 만든다.
  const where = () => (region ? sql`where t.region = ${region}` : sql``);
  const rows = await sql<
    { id: number; title: string; region: string; nights: number; content: string; nickname: string; created_at: Date }[]
  >`
    select t.id, t.title, t.region, t.nights, t.content, u.nickname, t.created_at
    from trip_posts t join users u on u.id = t.user_id
    ${where()}
    order by t.created_at desc
    limit ${TRIP_PAGE_SIZE} offset ${offset}`;
  const [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total from trip_posts t ${where()}`;
  const posts: TripPostSummary[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    region: r.region,
    nights: r.nights,
    excerpt: r.content.slice(0, 80),
    nickname: r.nickname,
    createdAt: r.created_at.getTime(),
  }));
  return { posts, total };
}

export async function getTripPost(id: number): Promise<TripPost | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  const sql = await db();
  const [r] = await sql<
    {
      id: number;
      title: string;
      region: string;
      nights: number;
      content: string;
      code: string;
      user_id: number;
      nickname: string;
      created_at: Date;
    }[]
  >`
    select t.id, t.title, t.region, t.nights, t.content, t.code, t.user_id, u.nickname, t.created_at
    from trip_posts t join users u on u.id = t.user_id
    where t.id = ${id}`;
  if (!r) return null;
  return {
    id: r.id,
    title: r.title,
    region: r.region,
    nights: r.nights,
    excerpt: r.content.slice(0, 80),
    content: r.content,
    code: r.code,
    userId: r.user_id,
    nickname: r.nickname,
    createdAt: r.created_at.getTime(),
  };
}

/** 게시판 전체 글 수. 한 요청 안에서는 한 번만 센다. */
export const countTripPosts = cache(async () => {
  const sql = await db();
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from trip_posts`;
  return n;
});

export async function tripBoardIndexable() {
  try {
    return (await countTripPosts()) >= TRIP_INDEX_MIN_POSTS;
  } catch {
    return false;
  }
}
