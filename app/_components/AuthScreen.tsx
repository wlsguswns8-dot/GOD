"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import {
  emailError,
  nicknameError,
  normalizeEmail,
  normalizeNickname,
  normalizeUsername,
  passwordError,
  usernameError,
  type ActionResult,
} from "../account";
import { checkNickname, checkUsername, login, requestPasswordReset, signup } from "../_actions/auth";
import { DopamineFlow } from "./DopamineFlow";
import { TripCard } from "./TripCard";
import { ModeBar, ModePicker, useHomeMode } from "./HomeModes";
import { Footer } from "./Footer";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Tarp } from "./Tarp";
import { useLang } from "./LangProvider";

type Mode = "home" | "login" | "signup" | "forgot";
/** 중복확인 결과. 확인한 값과 지금 입력값이 다르면 다시 확인해야 한다. */
type Check = { value: string; result: ActionResult };

const input =
  "w-full rounded-xl border-2 border-transparent bg-chalk px-4 py-3 text-base text-night outline-none transition placeholder:text-night/45 focus:border-bulb";
const primary =
  "stool-button w-full rounded-2xl bg-stool px-6 pt-3.5 pb-4.5 font-display text-xl text-white transition hover:brightness-110 disabled:opacity-50";

function Message({ result }: { result: ActionResult | null | undefined }) {
  if (!result?.message) return null;
  return (
    <p className={`mt-2 text-left text-sm ${result.ok ? "text-emerald-300" : "text-red-300"}`} role="status">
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

/** children 은 로그인 창 아래에 놓는 사이트 소개(서버에서 그린다) */
export function AuthScreen({ children, today }: { children?: ReactNode; today: string }) {
  const { t } = useLang();
  const [mode, setMode] = useState<Mode>("home");
  const [signedUp, setSignedUp] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [homeMode, setHomeMode] = useHomeMode();

  function open(next: Mode) {
    setSignedUp(false);
    setMode(next);
  }

  return (
    <main className="relative isolate flex min-h-screen flex-col items-center pb-10">
      <Tarp
        onHome={() => {
          open("home");
          setHomeMode(null);
        }}
      />
      <LanguageSwitcher dark />

      {mode === "home" ? (
        // 로그인은 한 줄로 작게. 첫 화면의 주인공은 아래 도파민 룰렛이다.
        <section className="relative z-10 mx-4 mt-6 flex w-[calc(100%-2rem)] max-w-xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border-4 border-[#0f2a20] bg-board px-4 py-3 text-chalk shadow-[0_16px_30px_rgba(0,0,0,0.35)]">
          <p className="text-sm text-chalk/80 break-keep">{t("auth.intro")}</p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => open("login")}
              className="stool-button rounded-xl bg-stool px-4 pt-1 pb-1.5 font-display text-base text-white hover:brightness-110"
            >
              {t("auth.login")}
            </button>
            <button
              type="button"
              onClick={() => open("signup")}
              className="rounded-xl border-2 border-chalk/35 px-3 py-1 font-display text-base transition hover:border-chalk hover:bg-white/5"
            >
              {t("auth.signup")}
            </button>
          </div>
        </section>
      ) : (
        <section className="relative z-10 mx-4 mt-6 w-[calc(100%-2rem)] max-w-md rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-5 text-center text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-9">
          {mode === "login" && (
            <LoginForm
              key="login"
              id="login"
              title={t("auth.login")}
              action={login}
              notice={signedUp ? t("auth.signupDone") : null}
              initialId={loginId}
              onForgot={() => open("forgot")}
              onBack={() => open("home")}
            />
          )}

          {mode === "forgot" && <ForgotForm onBack={() => open("login")} />}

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
      )}

      {/* 첫 화면은 도파민과 여행 룰렛 중 하나를 고르고, 고른 화면만 보여 준다. */}
      {!homeMode && <ModePicker onPick={setHomeMode} />}
      {homeMode && <ModeBar mode={homeMode} onMode={setHomeMode} />}
      {homeMode === "dop" && (
        <section className="relative z-10 mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl rounded-[28px] border border-red-600/50 bg-zinc-950 p-5 text-center text-zinc-100 shadow-[0_0_80px_rgba(220,38,38,0.35)] sm:p-8">
          <p className="text-sm font-bold text-red-300">{t("home.dopTitle")}</p>
          <DopamineFlow
            guest={{
              onLogin: () => {
                open("login");
                window.scrollTo({ top: 0, behavior: "smooth" });
              },
            }}
          />
        </section>
      )}
      {homeMode === "trip" && (
        <div className="relative z-10 mx-4 mt-3 w-[calc(100%-2rem)] max-w-xl">
          <TripCard today={today} />
        </div>
      )}

      {children}

      <Footer />
    </main>
  );
}

/** 로그인 창. 관리자 로그인(/admin)에서도 같이 쓴다. */
export function LoginForm({
  id,
  title,
  action,
  notice,
  initialId = "",
  onForgot,
  onBack,
}: {
  id: string;
  title: string;
  action: (formData: FormData) => Promise<ActionResult>;
  notice?: string | null;
  initialId?: string;
  /** 있으면 "비밀번호를 잊으셨나요?" 링크를 보여준다. 관리자 로그인에는 없다. */
  onForgot?: () => void;
  /** 있으면 아래에 "돌아가기" 링크를 보여준다. 위에 돌아가기 링크가 따로 있는 화면에서는 뺀다. */
  onBack?: () => void;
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
    <form onSubmit={submit} className="menu-pop grid gap-4">
      <h2 className="font-display text-2xl">{title}</h2>
      {notice && (
        <p className="rounded-xl bg-emerald-400/15 px-4 py-3 text-sm font-semibold text-emerald-200">{notice}</p>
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
      {onForgot && (
        <button type="button" onClick={onForgot} className="text-sm font-semibold text-bulb hover:underline">
          {t("auth.forgot")}
        </button>
      )}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk"
        >
          {t("auth.back")}
        </button>
      )}
    </form>
  );
}

function SignupForm({ onDone, onBack }: { onDone: (username: string) => void; onBack: () => void }) {
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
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
  const mail = normalizeEmail(email);
  const mailError = mail ? emailError(mail) : null;
  const pwError = password ? passwordError(password) : null;
  const canSubmit = idOk && nickOk && !!mail && !mailError && !!password && !pwError && !pending;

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
    "shrink-0 rounded-xl bg-bulb px-4 text-sm font-bold text-night transition hover:brightness-105 disabled:opacity-50";

  return (
    <form onSubmit={submit} className="menu-pop grid gap-4">
      <h2 className="font-display text-2xl">{t("auth.signup")}</h2>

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
          id && <p className="mt-2 text-left text-xs text-chalk/60">{t("auth.pressCheck")}</p>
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
          nick && <p className="mt-2 text-left text-xs text-chalk/60">{t("auth.pressCheck")}</p>
        )}
      </Field>

      <Field label={t("auth.email")} htmlFor="signup-email">
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("auth.emailPlaceholder")}
          required
          className={input}
        />
        {mailError && <Message result={{ ok: false, message: t(mailError) }} />}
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
      {(!idOk || !nickOk) && <p className="-mt-2 text-xs text-chalk/60">{t("auth.needChecks")}</p>}
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk"
      >
        {t("auth.back")}
      </button>
    </form>
  );
}

/** 아이디나 이메일을 받아 비밀번호 재설정 메일을 보낸다. */
function ForgotForm({ onBack }: { onBack: () => void }) {
  const { t } = useLang();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        setResult(await requestPasswordReset(formData));
      } catch {
        setResult({ ok: false, message: t("err.network") });
      }
    });
  }

  return (
    <form onSubmit={submit} className="menu-pop grid gap-4">
      <h2 className="font-display text-2xl">{t("auth.forgotTitle")}</h2>
      <p className="text-sm break-keep text-chalk/70">{t("auth.forgotDesc")}</p>
      <Field label={t("auth.identifier")} htmlFor="forgot-id">
        <input id="forgot-id" name="identifier" autoComplete="username" required className={input} />
      </Field>
      <Message result={result} />
      <button type="submit" disabled={pending || result?.ok === true} className={primary}>
        {pending ? t("auth.sending") : t("auth.sendLink")}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk"
      >
        {t("auth.back")}
      </button>
    </form>
  );
}
