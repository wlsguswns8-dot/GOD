"use server";

import { redirect } from "next/navigation";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { getLang } from "../_lib/lang";
import { decodePlan, encodePlan, planTitle } from "../trip";
import { tx } from "../trip-text";

const MAX_TITLE = 60;
const MAX_CONTENT = 1000;
/** 한 회원이 하루에 올릴 수 있는 글 수. 도배를 막는다. */
const DAILY_POSTS = 10;

export type PostTripResult = { ok: true; id: number } | { ok: false; message: string };

/** 여행 룰렛으로 만든 일정을 게시판에 올린다. 회원만 올릴 수 있다. */
export async function createTripPost(code: string, title: string, content: string): Promise<PostTripResult> {
  const lang = await getLang();
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return { ok: false, message: tx(lang, "postLogin") };
  const plan = typeof code === "string" ? decodePlan(code) : null;
  if (!plan) return { ok: false, message: tx(lang, "badLink") };
  const cleanTitle = (typeof title === "string" ? title.trim() : "").slice(0, MAX_TITLE) || planTitle(plan, "ko");
  const cleanContent = (typeof content === "string" ? content.trim() : "").slice(0, MAX_CONTENT);

  try {
    const sql = await db();
    const [{ n }] = await sql<{ n: number }[]>`
      select count(*)::int as n from trip_posts
      where user_id = ${viewer.id} and created_at > now() - interval '1 day'`;
    if (n >= DAILY_POSTS) return { ok: false, message: tx(lang, "postTooMany", { n: DAILY_POSTS }) };
    const [row] = await sql<{ id: number }[]>`
      insert into trip_posts (user_id, code, title, content, region, nights)
      values (${viewer.id}, ${encodePlan(plan)}, ${cleanTitle}, ${cleanContent}, ${plan.region}, ${plan.nights})
      returning id`;
    return { ok: true, id: row.id };
  } catch (e) {
    console.error(e);
    return { ok: false, message: tx(lang, "err") };
  }
}

/** 글쓴이나 관리자가 글을 지운다. */
export async function deleteTripPost(id: number, back: "board" | "admin" = "board") {
  const viewer = await getViewer();
  if (!viewer || !Number.isInteger(id)) return;
  const sql = await db();
  if (viewer.kind === "admin") await sql`delete from trip_posts where id = ${id}`;
  else await sql`delete from trip_posts where id = ${id} and user_id = ${viewer.id}`;
  redirect(back === "admin" ? "/admin#trip-posts" : "/trip/board");
}
