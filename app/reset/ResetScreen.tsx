"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { passwordError, type ActionResult } from "../account";
import { resetPassword } from "../_actions/auth";
import { Footer } from "../_components/Footer";
import { LanguageSwitcher } from "../_components/LanguageSwitcher";
import { Tarp } from "../_components/Tarp";
import { useLang } from "../_components/LangProvider";

const input =
  "w-full rounded-xl border-2 border-transparent bg-chalk px-4 py-3 text-base text-night outline-none transition placeholder:text-night/45 focus:border-bulb";
const primary =
  "stool-button block w-full rounded-2xl bg-stool px-6 pt-3.5 pb-4.5 font-display text-xl text-white transition hover:brightness-110 disabled:opacity-50";

export function ResetScreen({ token, valid }: { token: string; valid: boolean }) {
  const { t } = useLang();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const pwError = password ? passwordError(password) : null;
  const mismatch = confirm.length > 0 && confirm !== password;
  const done = result?.ok === true;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (pwError || mismatch || !password) return;
    const formData = new FormData();
    formData.set("token", token);
    formData.set("password", password);
    startTransition(async () => {
      try {
        setResult(await resetPassword(formData));
      } catch {
        setResult({ ok: false, message: t("err.network") });
      }
    });
  }

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center pb-10">
      <Tarp />
      <LanguageSwitcher dark />
      <section className="relative z-10 mx-4 mt-6 grid w-[calc(100%-2rem)] max-w-md gap-4 rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-center text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-9">
        <h2 className="font-display text-2xl">{t("reset.title")}</h2>

        {!valid && !done ? (
          <>
            <p className="text-sm break-keep text-red-300">{t("err.resetExpired")}</p>
            <Link href="/" className={primary}>
              {t("reset.again")}
            </Link>
          </>
        ) : done ? (
          <>
            <p className="rounded-xl bg-emerald-400/15 px-4 py-3 text-sm font-semibold text-emerald-200">
              {result.message}
            </p>
            <Link href="/" className={primary}>
              {t("reset.toLogin")}
            </Link>
          </>
        ) : (
          <form onSubmit={submit} className="grid gap-4 text-left">
            <label className="grid gap-1.5 text-sm font-semibold">
              {t("reset.new")}
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("auth.pwPlaceholder")}
                required
                className={input}
              />
            </label>
            {pwError && <p className="-mt-2 text-sm text-red-300">{t(pwError)}</p>}
            <label className="grid gap-1.5 text-sm font-semibold">
              {t("reset.confirm")}
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className={input}
              />
            </label>
            {mismatch && <p className="-mt-2 text-sm text-red-300">{t("reset.mismatch")}</p>}
            {result && !result.ok && (
              <p role="alert" className="text-sm text-red-300">
                {result.message}
              </p>
            )}
            <button type="submit" disabled={pending || !!pwError || mismatch || !confirm} className={primary}>
              {pending ? t("reset.saving") : t("reset.submit")}
            </button>
          </form>
        )}
      </section>
      <Footer />
    </main>
  );
}
