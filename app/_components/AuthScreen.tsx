"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import {
  nicknameError,
  normalizeNickname,
  normalizeUsername,
  passwordError,
  usernameError,
  type ActionResult,
} from "../account";
import { adminLogin, checkNickname, checkUsername, login, signup } from "../_actions/auth";
import { FoodBackdrop } from "./FoodBackdrop";
import { Footer } from "./Footer";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLang } from "./LangProvider";

type Mode = "home" | "login" | "signup" | "admin";
/** 중복확인 결과. 확인한 값과 지금 입력값이 다르면 다시 확인해야 한다. */
type Check = { value: string; result: ActionResult };

const input =
  "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-base outline-none transition focus:border-zinc-900";
const primary =
  "w-full rounded-full bg-zinc-900 px-6 py-4 text-lg font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-50";

function Message({ result }: { result: ActionResult | null | undefined }) {
  if (!result?.message) return null;
  return (
    <p className={`mt-2 text-left text-sm ${result.ok ? "text-emerald-600" : "text-red-500"}`} role="status">
      {result.message}
    </p>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="text-left">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function AuthScreen() {
  const { t } = useLang();
  const [mode, setMode] = useState<Mode>("home");
  const [signedUp, setSignedUp] = useState(false);
  const [loginId, setLoginId] = useState("");

  function open(next: Mode) {
    setSignedUp(false);
    setMode(next);
  }

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center p-4 pt-20 sm:p-6 sm:pt-20">
      <FoodBackdrop />
      <LanguageSwitcher />

      <section className="relative z-10 w-full max-w-md rounded-[32px] border border-white/70 bg-white/85 p-5 text-center text-zinc-900 shadow-[0_30px_80px_rgba(60,40,20,0.25)] backdrop-blur-xl sm:p-10">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">today&apos;s dinner</p>
        <h1 className="mt-3 text-2xl font-bold leading-snug break-keep sm:text-3xl">{t("site.name")}</h1>

        {mode === "home" && (
          <div className="menu-pop mt-8 grid gap-3">
            <p className="mb-2 text-sm text-zinc-500 break-keep">{t("auth.intro")}</p>
            <button type="button" onClick={() => open("login")} className={primary}>
              {t("auth.login")}
            </button>
            <button
              type="button"
              onClick={() => open("signup")}
              className="w-full rounded-full border border-zinc-900/15 bg-white px-6 py-4 text-lg font-semibold transition hover:bg-black/5"
            >
              {t("auth.signup")}
            </button>
            <button
              type="button"
              onClick={() => open("admin")}
              className="mt-2 text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
            >
              {t("auth.admin")}
            </button>
          </div>
        )}

        {mode === "login" && (
          <LoginForm
            key="login"
            id="login"
            title={t("auth.login")}
            action={login}
            notice={signedUp ? t("auth.signupDone") : null}
            initialId={loginId}
            onBack={() => open("home")}
          />
        )}

        {mode === "admin" && (
          <LoginForm key="admin" id="admin" title={t("auth.adminLogin")} action={adminLogin} onBack={() => open("home")} />
        )}

        {mode === "signup" && (
          <SignupForm
            onDone={(username) => {
              // 가입이 끝나면 첫 화면으로 돌아가 로그인 창을 띄운다.
              setLoginId(username);
              setMode("login");
              setSignedUp(true);
            }}
            onBack={() => open("home")}
          />
        )}
      </section>

      <Footer dark={false} />
    </main>
  );
}

function LoginForm({
  id,
  title,
  action,
  notice,
  initialId = "",
  onBack,
}: {
  id: string;
  title: string;
  action: (formData: FormData) => Promise<ActionResult>;
  notice?: string | null;
  initialId?: string;
  onBack: () => void;
}) {
  const { t } = useLang();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      // 성공하면 서버가 페이지를 옮기므로 돌아오는 값은 실패했을 때만 쓴다.
      setResult(await action(formData));
    });
  }

  return (
    <form onSubmit={submit} className="menu-pop mt-8 grid gap-4">
      <h2 className="text-lg font-bold">{title}</h2>
      {notice && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</p>
      )}
      <Field label={t("auth.id")} htmlFor={`${id}-id`}>
        <input
          id={`${id}-id`}
          name="username"
          autoComplete="username"
          defaultValue={initialId}
          required
          className={input}
        />
      </Field>
      <Field label={t("auth.password")} htmlFor={`${id}-pw`}>
        <input
          id={`${id}-pw`}
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus={!!initialId}
          required
          className={input}
        />
      </Field>
      <Message result={result} />
      <button type="submit" disabled={pending} className={primary}>
        {pending ? t("auth.checking") : t("auth.login")}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
      >
        {t("auth.back")}
      </button>
    </form>
  );
}

function SignupForm({ onDone, onBack }: { onDone: (username: string) => void; onBack: () => void }) {
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [idCheck, setIdCheck] = useState<Check | null>(null);
  const [nickCheck, setNickCheck] = useState<Check | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [checking, startCheck] = useTransition();
  const [pending, startSubmit] = useTransition();

  const id = normalizeUsername(username);
  const nick = normalizeNickname(nickname);
  // 확인한 뒤에 입력을 바꾸면 결과를 무효로 본다.
  const idStatus = idCheck?.value === id ? idCheck.result : null;
  const nickStatus = nickCheck?.value === nick ? nickCheck.result : null;
  const idOk = idStatus?.ok === true;
  const nickOk = nickStatus?.ok === true;
  const pwError = password ? passwordError(password) : null;
  const canSubmit = idOk && nickOk && !!password && !pwError && !pending;

  function check(kind: "id" | "nick") {
    const value = kind === "id" ? id : nick;
    const localError = kind === "id" ? usernameError(value) : nicknameError(value);
    const set = kind === "id" ? setIdCheck : setNickCheck;
    if (localError) {
      set({ value, result: { ok: false, message: t(localError) } });
      return;
    }
    startCheck(async () => {
      const res = kind === "id" ? await checkUsername(value) : await checkNickname(value);
      set({ value, result: res });
    });
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;
    const formData = new FormData(e.currentTarget);
    startSubmit(async () => {
      const res = await signup(formData);
      if (res.ok) onDone(id);
      else setResult(res);
    });
  }

  const checkButton =
    "shrink-0 rounded-2xl bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-50";

  return (
    <form onSubmit={submit} className="menu-pop mt-8 grid gap-4">
      <h2 className="text-lg font-bold">{t("auth.signup")}</h2>

      <Field label={t("auth.id")} htmlFor="signup-id">
        <div className="flex gap-2">
          <input
            id="signup-id"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t("auth.idPlaceholder")}
            required
            className={input}
          />
          <button type="button" onClick={() => check("id")} disabled={checking || !id} className={checkButton}>
            {t("auth.checkDup")}
          </button>
        </div>
        {idStatus ? (
          <Message result={idStatus} />
        ) : (
          id && <p className="mt-2 text-left text-xs text-zinc-500">{t("auth.pressCheck")}</p>
        )}
      </Field>

      <Field label={t("auth.nickname")} htmlFor="signup-nick">
        <div className="flex gap-2">
          <input
            id="signup-nick"
            name="nickname"
            autoComplete="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={t("auth.nickPlaceholder")}
            required
            className={input}
          />
          <button type="button" onClick={() => check("nick")} disabled={checking || !nick} className={checkButton}>
            {t("auth.checkDup")}
          </button>
        </div>
        {nickStatus ? (
          <Message result={nickStatus} />
        ) : (
          nick && <p className="mt-2 text-left text-xs text-zinc-500">{t("auth.pressCheck")}</p>
        )}
      </Field>

      <Field label={t("auth.password")} htmlFor="signup-pw">
        <input
          id="signup-pw"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("auth.pwPlaceholder")}
          required
          className={input}
        />
        {pwError && <Message result={{ ok: false, message: t(pwError) }} />}
      </Field>

      <Message result={result} />
      <button type="submit" disabled={!canSubmit} className={primary}>
        {pending ? t("auth.signingUp") : t("auth.signup")}
      </button>
      {(!idOk || !nickOk) && <p className="-mt-2 text-xs text-zinc-500">{t("auth.needChecks")}</p>}
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900"
      >
        {t("auth.back")}
      </button>
    </form>
  );
}
