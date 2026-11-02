"use server";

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
