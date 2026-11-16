import type { Metadata } from "next";
import { isResetTokenValid } from "../_lib/reset-token";
import { ResetScreen } from "./ResetScreen";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  // 주소에 재설정 토큰이 들어 있으니 다른 사이트로 주소를 넘기지 않는다.
  referrer: "no-referrer",
};

/** 메일로 받은 비밀번호 재설정 링크가 여는 화면 */
export default async function ResetPage({ searchParams }: PageProps<"/reset">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  let valid = false;
  try {
    valid = await isResetTokenValid(value);
  } catch (e) {
    console.error("재설정 링크 확인 실패", e);
  }
  return <ResetScreen token={value} valid={valid} />;
}
