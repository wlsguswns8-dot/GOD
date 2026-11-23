"use server";

import { refresh } from "next/cache";
import {
  COMMENT_MAX,
  CONTENT_MAX,
  PHOTO_MAX_BYTES,
  REPORT_HIDE_AT,
  STORE_MAX,
  THUMB_MAX_BYTES,
  isRegionId,
} from "../board";
import type { MessageKey } from "../i18n";
import { db } from "../_lib/db";
import { loadWallet } from "../_lib/wallet";
import { PROOF_BONUS_DAILY_MAX } from "../menus";
import { getViewer } from "../_lib/session";
import { serverT } from "../_lib/lang";

type Fail = { ok: false; message: string };

async function fail(key: MessageKey): Promise<Fail> {
  return { ok: false, message: await serverT(key) };
}

function text(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

/** 브라우저가 줄여 보낸 JPEG 인지 확인하고 바이트로 꺼낸다. 아니면 null. */
async function jpeg(formData: FormData, name: string, maxBytes: number) {
  const file = formData.get(name);
  if (!(file instanceof File) || file.size === 0 || file.size > maxBytes) return null;
  const bytes = Buffer.from(await file.arrayBuffer());
  // JPEG 파일은 FF D8 FF 로 시작한다. 확장자나 type 은 보내는 쪽이 마음대로 바꿀 수 있어서 내용으로 본다.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  return bytes;
}

async function currentUser() {
  const viewer = await getViewer();
  return viewer?.kind === "user" ? viewer : null;
}

/** 인증샷 올리기. 인증 대기 중인 음식이 있어야 올릴 수 있고, 올리면 대기가 풀린다. */
export async function createPost(formData: FormData): Promise<{ ok: true; postId: number; bonus: boolean } | Fail> {
  const user = await currentUser();
  if (!user) return fail("err.relogin");

  const missionId = Number(text(formData, "missionId"));
  const store = text(formData, "store");
  const region = text(formData, "region");
  const content = text(formData, "content");
  const rating = Number(text(formData, "rating"));

  if (!store || store.length > STORE_MAX) return fail("err.store");
  if (!isRegionId(region)) return fail("err.region");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("err.rating");
  if (!content || content.length > CONTENT_MAX) return fail("err.content");

  const [photo, thumb] = await Promise.all([
    jpeg(formData, "photo", PHOTO_MAX_BYTES),
    jpeg(formData, "thumb", THUMB_MAX_BYTES),
  ]);
  if (!photo || !thumb) return fail("err.photo");

  try {
    const sql = await db();
    const result = await sql.begin(async (tx) => {
      const [mission] = await tx<{ id: number; menu_name: string; region: string | null }[]>`
        select id, menu_name, region from missions
        where id = ${Number.isInteger(missionId) ? missionId : 0} and user_id = ${user.id} and status = 'pending'
        for update`;
      if (!mission) return null;
      // 도파민 모드는 룰렛이 고른 지역에서 먹어야 한다.
      const postRegion = mission.region ?? region;
      const [post] = await tx<{ id: number }[]>`
        insert into posts (user_id, mission_id, menu_name, region, store_name, rating, content, photo, thumb)
        values (${user.id}, ${mission.id}, ${mission.menu_name}, ${postRegion}, ${store}, ${rating}, ${content},
                ${photo}, ${thumb})
        returning id`;
      await tx`update missions set status = 'done', resolved_at = now() where id = ${mission.id}`;

      // 인증샷을 올리면 일반 룰렛 보너스 +1. 한국 날짜로 하루 PROOF_BONUS_DAILY_MAX 번까지만 준다.
      const [{ today }] = await tx<{ today: number }[]>`
        select count(*)::int as today from posts
        where user_id = ${user.id}
          and (created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date`;
      const bonus = today <= PROOF_BONUS_DAILY_MAX;
      if (bonus) {
        await loadWallet(tx, user.id, true);
        await tx`update wallets set bonus = bonus + 1 where user_id = ${user.id}`;
      }
      return { postId: post.id, bonus };
    });
    if (result === null) return fail("err.missionGone");
    return { ok: true, ...result };
  } catch (e) {
    console.error("인증샷 저장 실패", e);
    return fail("err.server");
  }
}

/** 좋아요를 누르거나 취소한다. 바뀐 상태와 개수를 돌려준다. */
export async function toggleLike(postId: number): Promise<{ ok: true; liked: boolean; count: number } | Fail> {
  const user = await currentUser();
  if (!user) return fail("err.needLogin");
  if (!Number.isInteger(postId)) return fail("err.postGone");

  const sql = await db();
  const [post] = await sql`select 1 from posts where id = ${postId} and not hidden`;
  if (!post) return fail("err.postGone");
  const removed = await sql`delete from post_likes where post_id = ${postId} and user_id = ${user.id} returning 1`;
  if (removed.length === 0) {
    await sql`insert into post_likes (post_id, user_id) values (${postId}, ${user.id}) on conflict do nothing`;
  }
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from post_likes where post_id = ${postId}`;
  return { ok: true, liked: removed.length === 0, count };
}

export async function addComment(postId: number, raw: string): Promise<{ ok: true } | Fail> {
  const user = await currentUser();
  if (!user) return fail("err.needLogin");
  const content = typeof raw === "string" ? raw.trim() : "";
  if (!content || content.length > COMMENT_MAX) return fail("err.comment");
  if (!Number.isInteger(postId)) return fail("err.postGone");

  const sql = await db();
  const [post] = await sql`select 1 from posts where id = ${postId} and not hidden`;
  if (!post) return fail("err.postGone");
  await sql`insert into post_comments (post_id, user_id, content) values (${postId}, ${user.id}, ${content})`;
  refresh();
  return { ok: true };
}

/** 댓글은 쓴 사람과 관리자만 지울 수 있다. */
export async function deleteComment(commentId: number): Promise<void> {
  const viewer = await getViewer();
  if (!viewer || !Number.isInteger(commentId)) return;
  const sql = await db();
  if (viewer.kind === "admin") await sql`delete from post_comments where id = ${commentId}`;
  else await sql`delete from post_comments where id = ${commentId} and user_id = ${viewer.id}`;
  refresh();
}

/** 신고. 한 회원은 한 글에 한 번만 신고할 수 있고, 여러 명이 신고하면 글을 자동으로 숨긴다. */
export async function reportPost(postId: number): Promise<{ ok: true; message: string } | Fail> {
  const user = await currentUser();
  if (!user) return fail("err.needLogin");
  if (!Number.isInteger(postId)) return fail("err.postGone");

  const sql = await db();
  const [post] = await sql<{ user_id: number }[]>`select user_id from posts where id = ${postId} and not hidden`;
  if (!post) return fail("err.postGone");
  if (post.user_id === user.id) return fail("err.reportOwn");
  const inserted = await sql`
    insert into post_reports (post_id, user_id) values (${postId}, ${user.id})
    on conflict do nothing returning 1`;
  if (inserted.length === 0) return fail("err.reportDup");
  await sql`
    update posts set hidden = true
    where id = ${postId} and (select count(*) from post_reports where post_id = ${postId}) >= ${REPORT_HIDE_AT}`;
  return { ok: true, message: await serverT("ok.reported") };
}

/** 글은 쓴 사람과 관리자만 지울 수 있다. */
export async function deletePost(postId: number): Promise<{ ok: boolean }> {
  const viewer = await getViewer();
  if (!viewer || !Number.isInteger(postId)) return { ok: false };
  const sql = await db();
  const deleted =
    viewer.kind === "admin"
      ? await sql`delete from posts where id = ${postId} returning 1`
      : await sql`delete from posts where id = ${postId} and user_id = ${viewer.id} returning 1`;
  return { ok: deleted.length > 0 };
}
