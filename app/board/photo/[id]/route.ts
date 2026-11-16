import { db } from "../../../_lib/db";
import { getViewer } from "../../../_lib/session";

/**
 * 인증샷 사진. ?s=thumb 이면 목록용 정사각형 작은 사진을 준다.
 * 사진은 바뀌지 않으므로 캐시하지만, 신고로 숨긴 글이 오래 남지 않도록 CDN 캐시는 짧게 둔다.
 */
export async function GET(request: Request, ctx: RouteContext<"/board/photo/[id]">) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response(null, { status: 404 });
  const thumb = new URL(request.url).searchParams.get("s") === "thumb";

  const sql = await db();
  const [row] = thumb
    ? await sql<{ bytes: Buffer; hidden: boolean; user_id: number }[]>`
        select thumb as bytes, hidden, user_id from posts where id = ${id}`
    : await sql<{ bytes: Buffer; hidden: boolean; user_id: number }[]>`
        select photo as bytes, hidden, user_id from posts where id = ${id}`;
  if (!row) return new Response(null, { status: 404 });

  let cache = "public, max-age=3600, s-maxage=600";
  if (row.hidden) {
    // 숨긴 글은 쓴 사람과 관리자만 볼 수 있고, 어디에도 캐시하지 않는다.
    const viewer = await getViewer();
    const allowed = viewer?.kind === "admin" || (viewer?.kind === "user" && viewer.id === row.user_id);
    if (!allowed) return new Response(null, { status: 404 });
    cache = "private, no-store";
  }

  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
