import "server-only";

// Resend 로 메일을 보낸다. 보내는 주소의 도메인은 Resend 에서 인증해야 아무에게나 보낼 수 있다.
// 도메인 인증 전에는 onboarding@resend.dev 로 Resend 가입 이메일에만 보낼 수 있다.
const DEFAULT_FROM = "오늘 저녁 뭐 먹지 <onboarding@resend.dev>";

export function mailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendMail(mail: { to: string; subject: string; html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY 환경변수가 없습니다.");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || DEFAULT_FROM,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  if (!res.ok) throw new Error(`메일 발송 실패 ${res.status}: ${await res.text()}`);
}
