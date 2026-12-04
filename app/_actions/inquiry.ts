"use server";

import { createHash, randomBytes } from "node:crypto";
import { db } from "../_lib/db";
import { getViewer } from "../_lib/session";
import { getLang, serverT } from "../_lib/lang";
import { clientIp, inquiryBlocked, recordInquiry } from "../_lib/login-guard";
import { emailError, normalizeEmail } from "../account";

const MAX_NAME = 50;
const MAX_MESSAGE = 2000;
/** 한 브라우저가 한 번에 물어볼 수 있는 문의 수 */
const MAX_TOKENS = 20;

/** 손님 화면에 보여 줄 문의 한 건 */
export type InquiryView = {
  id: number;
  message: string;
  answer: string | null;
  createdAt: number;
  answeredAt: number | null;
};

export type SendInquiryResult =
  | { ok: true; token: string; inquiry: InquiryView }
  | { ok: false; message: string };

// 비회원은 문의할 때 받은 무작위 토큰으로 자기 문의를 찾는다. DB 에는 토큰의 해시만 둔다.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function field(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

type Row = { id: number; message: string; answer: string | null; created_at: Date; answered_at: Date | null };

function toView(r: Row): InquiryView {
  return {
    id: r.id,
    message: r.message,
    answer: r.answer,
    createdAt: r.created_at.getTime(),
    answeredAt: r.answered_at ? r.answered_at.getTime() : null,
  };
}

/** 운영자에게 문의를 남긴다. 운영자가 관리자 페이지에서 답을 달면 문의 창에서 볼 수 있다. */
export async function sendInquiry(formData: FormData): Promise<SendInquiryResult> {
  const message = field(formData, "message").slice(0, MAX_MESSAGE);
  const rawEmail = field(formData, "contact");
  if (!message) return { ok: false, message: await serverT("chat.err.empty") };
  const contact = rawEmail ? normalizeEmail(rawEmail) : "";
  if (contact && emailError(contact)) return { ok: false, message: await serverT("err.email") };

  try {
    const viewer = await getViewer();
    const userId = viewer?.kind === "user" ? viewer.id : null;
    const name =
      field(formData, "name").slice(0, MAX_NAME) || (viewer?.kind === "user" ? viewer.nickname : "") || "손님";

    const sql = await db();
    const ip = await clientIp();
    if (await inquiryBlocked(sql, ip)) return { ok: false, message: await serverT("chat.err.limit") };

    const token = randomBytes(24).toString("base64url");
    const [row] = await sql<Row[]>`
      insert into inquiries (user_id, name, contact, message, lang, token_hash)
      values (${userId}, ${name}, ${contact}, ${message}, ${await getLang()}, ${hashToken(token)})
      returning id, message, answer, created_at, answered_at`;
    await recordInquiry(sql, ip);
    return { ok: true, token, inquiry: toView(row) };
  } catch (e) {
    console.error(e);
    return { ok: false, message: await serverT("chat.err.server") };
  }
}

/**
 * 내가 남긴 문의와 답변을 가져온다. 이 브라우저에 남겨 둔 토큰으로 찾고,
 * 로그인한 회원이면 다른 기기에서 남긴 문의도 함께 찾는다.
 */
export async function myInquiries(tokens: string[]): Promise<InquiryView[]> {
  const hashes = (Array.isArray(tokens) ? tokens : [])
    .filter((t): t is string => typeof t === "string" && t.length > 0 && t.length <= 100)
    .slice(-MAX_TOKENS)
    .map(hashToken);
  try {
    const viewer = await getViewer();
    const userId = viewer?.kind === "user" ? viewer.id : null;
    if (hashes.length === 0 && userId === null) return [];
    const sql = await db();
    const rows = await sql<Row[]>`
      select id, message, answer, created_at, answered_at from inquiries
      where token_hash in ${sql(hashes.length ? hashes : ["-"])}
        or (${userId}::int is not null and user_id = ${userId})
      order by created_at desc limit ${MAX_TOKENS}`;
    return rows.reverse().map(toView);
  } catch (e) {
    console.error(e);
    return [];
  }
}
