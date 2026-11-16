"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionResult } from "../account";
import { updateEmail } from "../_actions/auth";
import { useLang } from "./LangProvider";

const input =
  "w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 outline-none focus:border-zinc-900";

/** 비밀번호 찾기용 이메일을 등록하거나 바꾸는 창 */
export function AccountModal({
  email,
  onSaved,
  onClose,
}: {
  email: string | null;
  onSaved: (email: string) => void;
  onClose: () => void;
}) {
  const { t } = useLang();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      try {
        const res = await updateEmail(formData);
        setResult(res);
        if (res.ok) {
          onSaved(String(formData.get("email")).trim().toLowerCase());
          form.reset();
        }
      } catch {
        setResult({ ok: false, message: t("err.network") });
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-title"
      onClick={() => {
        if (!pending) onClose();
      }}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="menu-pop grid w-full max-w-sm gap-3 rounded-3xl bg-white p-6 text-left text-zinc-900 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="account-title" className="text-xl font-bold">
            {t("acct.title")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-zinc-500 hover:bg-zinc-100"
          >
            {t("hist.close")}
          </button>
        </div>
        <div className="rounded-2xl bg-zinc-50 p-3 text-sm">
          <p className="text-xs text-zinc-500">{t("acct.current")}</p>
          <p className="mt-1 font-semibold break-all">{email ?? t("acct.none")}</p>
        </div>
        {!email && <p className="text-sm text-amber-700">{t("acct.nudge")}</p>}
        <label className="grid gap-1 text-sm font-semibold">
          {t("acct.newEmail")}
          <input name="email" type="email" autoComplete="email" required className={input} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          {t("acct.password")}
          <input name="password" type="password" autoComplete="current-password" required className={input} />
        </label>
        {result?.message && (
          <p role="status" className={`text-sm ${result.ok ? "text-emerald-600" : "text-red-500"}`}>
            {result.message}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="mt-1 rounded-full bg-zinc-900 px-4 py-3 font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? t("acct.saving") : t("acct.save")}
        </button>
      </form>
    </div>
  );
}
