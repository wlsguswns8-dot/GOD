"use client";

import { adminLogin } from "../_actions/auth";
import { LoginForm } from "../_components/AuthScreen";
import { useLang } from "../_components/LangProvider";

/** /admin 주소로 직접 들어왔을 때만 보이는 관리자 로그인. 첫 화면에는 관리자 버튼을 두지 않는다. */
export function AdminLogin() {
  const { t } = useLang();
  return (
    <div className="mx-auto mt-4 max-w-md text-center">
      <LoginForm id="admin" title={t("auth.adminLogin")} action={adminLogin} />
    </div>
  );
}
