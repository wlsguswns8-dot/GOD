"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";

export async function deleteUser(userId: number) {
  const viewer = await getViewer();
  if (viewer?.kind !== "admin") redirect("/");
  if (!Number.isInteger(userId)) return;

  // 세션과 룰렛 기록은 외래키로 함께 지워지고, 로그인 기록은 아이디만 남는다.
  const sql = await db();
  await sql`delete from users where id = ${userId}`;
  redirect("/admin");
}

/** 인증 게시판 글을 숨기거나 다시 보이게 한다. 다시 보이게 하면 쌓인 신고도 지운다. */
export async function setPostHidden(postId: number, hidden: boolean) {
  const viewer = await getViewer();
  if (viewer?.kind !== "admin") redirect("/");
  if (!Number.isInteger(postId)) return;

  const sql = await db();
  await sql`update posts set hidden = ${hidden === true} where id = ${postId}`;
  if (!hidden) await sql`delete from post_reports where post_id = ${postId}`;
  refresh();
}

export async function adminDeletePost(postId: number) {
  const viewer = await getViewer();
  if (viewer?.kind !== "admin") redirect("/");
  if (!Number.isInteger(postId)) return;

  const sql = await db();
  await sql`delete from posts where id = ${postId}`;
  refresh();
}
