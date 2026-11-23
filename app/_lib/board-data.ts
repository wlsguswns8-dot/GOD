import "server-only";
import { cache } from "react";
import { PAGE_SIZE, searchKeys } from "../board";
import { DATE_LOCALE, type Lang } from "../i18n";
import { db } from "./db";

export type PostSummary = {
  id: number;
  menu_name: string;
  region: string;
  store_name: string;
  rating: number;
  created_at: Date;
  nickname: string;
  dopamine: boolean;
  likes: number;
  comments: number;
};

export type PostDetail = PostSummary & {
  user_id: number;
  content: string;
  hidden: boolean;
  liked: boolean;
};

export type CommentRow = { id: number; user_id: number; nickname: string; content: string; created_at: Date };

/** LIKE 검색에서 % _ \ 를 글자 그대로 찾게 한다. */
function likePattern(q: string) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

/**
 * 게시판 목록. 검색어는 음식 이름(세 언어 모두), 가게 이름, 지역, 후기에서 찾는다.
 * 다음 쪽이 있는지 알려고 한 개 더 읽는다.
 */
export async function listPosts(query: string, page: number) {
  const sql = await db();
  let filter = sql``;
  if (query) {
    const { names, regions } = searchKeys(query);
    const like = likePattern(query);
    filter = sql`and (
      p.store_name ilike ${like} or p.content ilike ${like} or p.menu_name ilike ${like}
      ${names.length ? sql`or p.menu_name in ${sql(names)}` : sql``}
      ${regions.length ? sql`or p.region in ${sql(regions)}` : sql``}
    )`;
  }
  const rows = await sql<PostSummary[]>`
    select p.id, p.menu_name, p.region, p.store_name, p.rating, p.created_at, u.nickname,
      coalesce(m.source = 'dopamine', false) as dopamine,
      (select count(*)::int from post_likes l where l.post_id = p.id) as likes,
      (select count(*)::int from post_comments c where c.post_id = p.id) as comments
    from posts p
      join users u on u.id = p.user_id
      left join missions m on m.id = p.mission_id
    where not p.hidden ${filter}
    order by p.created_at desc, p.id desc
    limit ${PAGE_SIZE + 1} offset ${(page - 1) * PAGE_SIZE}`;
  return { posts: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE };
}

/** 이번 주 인기 인증. 최근 7일 글 가운데 좋아요가 1개 이상인 글을 좋아요 순으로. */
export async function listPopularPosts(limit = 3) {
  const sql = await db();
  return sql<PostSummary[]>`
    select * from (
      select p.id, p.menu_name, p.region, p.store_name, p.rating, p.created_at, u.nickname,
        coalesce(m.source = 'dopamine', false) as dopamine,
        (select count(*)::int from post_likes l where l.post_id = p.id) as likes,
        (select count(*)::int from post_comments c where c.post_id = p.id) as comments
      from posts p
        join users u on u.id = p.user_id
        left join missions m on m.id = p.mission_id
      where not p.hidden and p.created_at > now() - interval '7 days'
    ) t
    where likes > 0
    order by likes desc, created_at desc, id desc
    limit ${limit}`;
}

/** 지역 정복 도장판. 회원이 인증샷을 올린 지역들. */
export async function listStampedRegions(userId: number) {
  const sql = await db();
  const rows = await sql<{ region: string }[]>`select distinct region from posts where user_id = ${userId}`;
  return rows.map((r) => r.region);
}

/** 글 하나. 숨긴 글도 돌려주니 보여줄지는 부르는 쪽에서 정한다. 메타데이터와 화면이 한 번만 읽도록 요청 안에서 재사용한다. */
export const getPost = cache(async (id: number, viewerId: number | null) => {
  const sql = await db();
  const [post] = await sql<PostDetail[]>`
    select p.id, p.user_id, p.menu_name, p.region, p.store_name, p.rating, p.content, p.hidden, p.created_at,
      u.nickname,
      coalesce(m.source = 'dopamine', false) as dopamine,
      (select count(*)::int from post_likes l where l.post_id = p.id) as likes,
      (select count(*)::int from post_comments c where c.post_id = p.id) as comments,
      exists (select 1 from post_likes l where l.post_id = p.id and l.user_id = ${viewerId ?? 0}) as liked
    from posts p
      join users u on u.id = p.user_id
      left join missions m on m.id = p.mission_id
    where p.id = ${id}`;
  if (!post) return null;
  const comments = await sql<CommentRow[]>`
    select c.id, c.user_id, u.nickname, c.content, c.created_at
    from post_comments c join users u on u.id = c.user_id
    where c.post_id = ${id}
    order by c.created_at, c.id`;
  return { post, comments };
});

/** 서버는 UTC 로 도니까 한국 시간 기준으로 날짜를 쓴다. */
export function formatDate(d: Date, lang: Lang, withTime = false) {
  return d.toLocaleString(DATE_LOCALE[lang], {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
