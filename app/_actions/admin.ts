"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { mailConfigured, sendMail } from "../_lib/mail";
import { SITE_URL } from "../site";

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

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * 문의에 답을 단다. 손님은 사이트의 문의 창에서 답을 본다.
 * 손님이 이메일을 남겼고 메일 설정이 돼 있으면 답을 메일로도 보낸다.
 */
export async function answerInquiry(inquiryId: number, answer: string) {
  const viewer = await getViewer();
  if (viewer?.kind !== "admin") redirect("/");
  if (!Number.isInteger(inquiryId) || typeof answer !== "string") return;
  const text = answer.trim().slice(0, 2000);

  const sql = await db();
  const [row] = await sql<{ contact: string; message: string; name: string }[]>`
    update inquiries
    set answer = ${text || null}, answered_at = ${text ? new Date() : null}
    where id = ${inquiryId}
    returning contact, message, name`;

  if (row && text && row.contact.includes("@") && mailConfigured()) {
    const to = row.contact;
    after(() =>
      sendMail({
        to,
        subject: "[랜덤 맛 여행] 문의하신 내용에 답변드립니다",
        text: `${row.name}님, 남겨 주신 문의에 답변드립니다.\n\n[문의]\n${row.message}\n\n[답변]\n${text}\n\n${SITE_URL}`,
        html: `<div style="font-family:sans-serif;line-height:1.6;color:#14183a">
<p>${escapeHtml(row.name)}님, 남겨 주신 문의에 답변드립니다.</p>
<p style="color:#666;white-space:pre-wrap">${escapeHtml(row.message)}</p>
<p style="white-space:pre-wrap;background:#f3efe9;padding:12px 16px;border-radius:12px">${escapeHtml(text)}</p>
<p><a href="${SITE_URL}">${SITE_URL}</a></p>
</div>`,
      }).catch((e) => console.error("문의 답변 메일 발송 실패", e)),
    );
  }
  refresh();
}

/** 장난·광고 문의를 지운다. */
export async function deleteInquiry(inquiryId: number) {
  const viewer = await getViewer();
  if (viewer?.kind !== "admin") redirect("/");
  if (!Number.isInteger(inquiryId)) return;

  const sql = await db();
  await sql`delete from inquiries where id = ${inquiryId}`;
  refresh();
}
