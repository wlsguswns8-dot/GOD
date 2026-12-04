"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { after } from "next/server";
import {
  ADMIN_USERNAME,
  emailError,
  nicknameError,
  normalizeEmail,
  normalizeNickname,
  normalizeUsername,
  passwordError,
  usernameError,
  type ActionResult,
} from "../account";
import { db, isUniqueViolation } from "../_lib/db";
import { clearFailures, clientIp, isLocked, recordFailure, recordSignup, signupBlocked } from "../_lib/login-guard";
import { hashPassword, verifyPassword } from "../_lib/password";
import { createSession, destroySession, getViewer } from "../_lib/session";
import { getLang, serverT } from "../_lib/lang";
import { mailConfigured, sendMail } from "../_lib/mail";
import { hashResetToken as hashToken } from "../_lib/reset-token";
import { SITE_URL } from "../site";
import { translate, type MessageKey } from "../i18n";

/** 재설정 링크가 살아 있는 시간 */
const RESET_MINUTES = 30;
/** 한 회원에게 하루에 보낼 수 있는 재설정 메일 수 */
const RESET_DAILY_LIMIT = 5;

// 관리자 비밀번호 해시. 환경변수 ADMIN_PASSWORD_HASH 와 아래 값 중 하나만 맞으면 들어갈 수 있다.
// 아래 값은 무작위 16자 비밀번호의 해시라 저장소에 공개돼도 원래 비밀번호를 알아낼 수 없다.
// Vercel 환경변수를 새 값으로 바꾸면 아래 값은 지워도 된다. 해시는 `npm run hash-password` 로 만든다.
const ADMIN_PASSWORD_HASHES = [
  process.env.ADMIN_PASSWORD_HASH ?? "",
  "scrypt$5c260f1e91b6d2e673be08d0941cdbc8$505fca2346cd1aa808acade30b3ec17e82606297187771dfa303c8fc86b5f40560be03de6aa1ea6db7d258c0a61e45b394ff367ab7908f684db4c1b010d7bb16",
].filter((h) => h.startsWith("scrypt$"));

async function isAdminPassword(password: string) {
  for (const hash of ADMIN_PASSWORD_HASHES) {
    if (await verifyPassword(password, hash)) return true;
  }
  return false;
}

// 안내 문구는 사용자가 고른 언어로 돌려준다.
async function fail(key: MessageKey): Promise<ActionResult> {
  return { ok: false, message: await serverT(key) };
}

async function pass(key: MessageKey): Promise<ActionResult> {
  return { ok: true, message: await serverT(key) };
}

function field(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

export async function checkUsername(raw: string): Promise<ActionResult> {
  const username = normalizeUsername(raw);
  const error = usernameError(username);
  if (error) return fail(error);
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where username = ${username}`;
    return row ? fail("err.usernameTaken") : pass("ok.username");
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
}

export async function checkNickname(raw: string): Promise<ActionResult> {
  const nickname = normalizeNickname(raw);
  const error = nicknameError(nickname);
  if (error) return fail(error);
  try {
    const sql = await db();
    const [row] = await sql`select 1 from users where lower(nickname) = lower(${nickname})`;
    return row ? fail("err.nicknameTaken") : pass("ok.nickname");
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
}

export async function signup(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const nickname = normalizeNickname(field(formData, "nickname"));
  const email = normalizeEmail(field(formData, "email"));
  const password = field(formData, "password");
  const error = usernameError(username) ?? nicknameError(nickname) ?? emailError(email) ?? passwordError(password);
  if (error) return fail(error);

  try {
    const sql = await db();
    const ip = await clientIp();
    if (await signupBlocked(sql, ip)) return fail("err.tooManySignups");
    const [taken] = await sql`select 1 from users where lower(email) = ${email}`;
    if (taken) return fail("err.emailTaken");
    await sql`
      insert into users (username, nickname, email, password_hash)
      values (${username}, ${nickname}, ${email}, ${await hashPassword(password)})`;
    await recordSignup(sql, ip);
    return { ok: true };
  } catch (e) {
    // 중복확인 뒤 그 사이에 다른 사람이 같은 값으로 가입한 경우
    if (isUniqueViolation(e)) return fail("err.race");
    console.error(e);
    return fail("err.server");
  }
}

export async function login(formData: FormData): Promise<ActionResult> {
  const username = normalizeUsername(field(formData, "username"));
  const password = field(formData, "password");
  if (!username || !password) return fail("err.login");

  try {
    const sql = await db();
    const ip = await clientIp();
    if (await isLocked(sql, username, ip)) return fail("err.tooManyLogins");
    const [user] = await sql<{ id: number; password_hash: string }[]>`
      select id, password_hash from users where username = ${username}`;
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      await recordFailure(sql, username, ip);
      return fail("err.login");
    }

    await clearFailures(sql, username);
    await sql`update users set last_login_at = now() where id = ${user.id}`;
    await sql`insert into login_logs (user_id, username, action) values (${user.id}, ${username}, 'login')`;
    await createSession({ userId: user.id });
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
  redirect("/");
}

export async function adminLogin(formData: FormData): Promise<ActionResult> {
  const username = field(formData, "username").trim();
  const password = field(formData, "password");

  if (ADMIN_PASSWORD_HASHES.length === 0) {
    console.error("ADMIN_PASSWORD_HASH 환경변수가 없거나 형식이 틀려서 관리자 로그인을 막았습니다.");
    return fail("err.adminNotSet");
  }

  try {
    const sql = await db();
    // 관리자는 아이디와 상관없이 하나의 계정으로 센다.
    const ip = await clientIp();
    if (await isLocked(sql, ADMIN_USERNAME, ip)) return fail("err.tooManyLogins");
    if (username !== ADMIN_USERNAME || !(await isAdminPassword(password))) {
      await recordFailure(sql, ADMIN_USERNAME, ip);
      return fail("err.adminLogin");
    }
    await clearFailures(sql, ADMIN_USERNAME);
    await sql`insert into login_logs (user_id, username, action) values (null, ${ADMIN_USERNAME}, 'login')`;
    await createSession({ admin: true });
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
  redirect("/admin");
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * 비밀번호 재설정 메일을 보낸다. 아이디나 이메일 중 하나를 받는다.
 * 가입한 사람인지 아닌지 알 수 없도록, 찾지 못해도 늘 같은 안내를 돌려준다.
 */
export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const identifier = field(formData, "identifier").trim();
  if (!identifier) return fail("err.resetIdentifier");
  if (!mailConfigured()) return fail("err.mailOff");

  try {
    const sql = await db();
    const [user] = identifier.includes("@")
      ? await sql<{ id: number; nickname: string; email: string | null }[]>`
          select id, nickname, email from users where lower(email) = ${normalizeEmail(identifier)}`
      : await sql<{ id: number; nickname: string; email: string | null }[]>`
          select id, nickname, email from users where username = ${normalizeUsername(identifier)}`;

    if (user?.email) {
      // 메일 폭탄을 막는다. 1분에 한 통, 하루 몇 통까지만 보낸다.
      const [recent] = await sql<{ last_minute: number; today: number }[]>`
        select
          count(*) filter (where created_at > now() - interval '1 minute')::int as last_minute,
          count(*) filter (where created_at > now() - interval '1 day')::int as today
        from password_resets where user_id = ${user.id}`;
      if (recent.last_minute === 0 && recent.today < RESET_DAILY_LIMIT) {
        const token = randomBytes(32).toString("base64url");
        await sql`
          insert into password_resets (token_hash, user_id, expires_at)
          values (${hashToken(token)}, ${user.id}, ${new Date(Date.now() + RESET_MINUTES * 60_000)})`;

        const lang = await getLang();
        const link = `${SITE_URL}/reset?token=${token}`;
        const to = user.email;
        const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
        const lines = [t("mail.hello", { name: user.nickname }), t("mail.body", { min: RESET_MINUTES }), t("mail.ignore")];
        // 메일은 응답을 보낸 뒤에 보낸다. 기다리는 시간으로 가입 여부를 짐작하지 못하게 하기 위해서다.
        after(() =>
          sendMail({
            to,
            subject: t("mail.subject"),
            text: `${lines[0]}\n\n${lines[1]}\n${link}\n\n${lines[2]}`,
            html: `<div style="font-family:sans-serif;line-height:1.6;color:#14183a">
<p>${escapeHtml(lines[0])}</p>
<p>${escapeHtml(lines[1])}</p>
<p><a href="${escapeHtml(link)}" style="display:inline-block;background:#d42a1f;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:bold">${escapeHtml(t("mail.button"))}</a></p>
<p style="color:#666;font-size:13px">${escapeHtml(lines[2])}</p>
</div>`,
          }).catch((e) => console.error("비밀번호 재설정 메일 발송 실패", e)),
        );
      }
    }
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
  return pass("ok.resetSent");
}

/** 메일로 받은 링크로 새 비밀번호를 정한다. 다른 기기의 로그인도 모두 끊는다. */
export async function resetPassword(formData: FormData): Promise<ActionResult> {
  const token = field(formData, "token");
  const password = field(formData, "password");
  const error = passwordError(password);
  if (error) return fail(error);
  if (!token) return fail("err.resetExpired");

  try {
    const sql = await db();
    const hash = await hashPassword(password);
    const done = await sql.begin(async (tx) => {
      const [row] = await tx<{ user_id: number; username: string }[]>`
        select r.user_id, u.username from password_resets r join users u on u.id = r.user_id
        where r.token_hash = ${hashToken(token)} and r.used_at is null and r.expires_at > now()
        for update of r`;
      if (!row) return false;
      await tx`update users set password_hash = ${hash} where id = ${row.user_id}`;
      // 이 회원에게 보낸 다른 링크도 함께 못 쓰게 한다.
      await tx`update password_resets set used_at = now() where user_id = ${row.user_id} and used_at is null`;
      await tx`delete from sessions where user_id = ${row.user_id}`;
      await tx`insert into login_logs (user_id, username, action) values (${row.user_id}, ${row.username}, 'reset')`;
      return true;
    });
    return done ? pass("ok.reset") : fail("err.resetExpired");
  } catch (e) {
    console.error(e);
    return fail("err.server");
  }
}

/** 로그인한 회원이 비밀번호 찾기용 이메일을 등록하거나 바꾼다. 남이 몰래 바꾸지 못하게 비밀번호를 다시 받는다. */
export async function updateEmail(formData: FormData): Promise<ActionResult> {
  const viewer = await getViewer();
  if (viewer?.kind !== "user") return fail("err.relogin");
  const email = normalizeEmail(field(formData, "email"));
  const password = field(formData, "password");
  const error = emailError(email);
  if (error) return fail(error);

  try {
    const sql = await db();
    const [user] = await sql<{ password_hash: string }[]>`select password_hash from users where id = ${viewer.id}`;
    if (!user || !(await verifyPassword(password, user.password_hash))) return fail("err.wrongPassword");
    const [taken] = await sql`select 1 from users where lower(email) = ${email} and id <> ${viewer.id}`;
    if (taken) return fail("err.emailTaken");
    await sql`update users set email = ${email} where id = ${viewer.id}`;
    return pass("ok.emailSaved");
  } catch (e) {
    if (isUniqueViolation(e)) return fail("err.emailTaken");
    console.error(e);
    return fail("err.server");
  }
}

export async function logout() {
  try {
    const viewer = await destroySession();
    if (viewer) {
      const sql = await db();
      const [userId, username] = viewer.kind === "user" ? [viewer.id, viewer.username] : [null, ADMIN_USERNAME];
      await sql`insert into login_logs (user_id, username, action) values (${userId}, ${username}, 'logout')`;
    }
  } catch (e) {
    console.error(e);
  }
  redirect("/");
}
