"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLang } from "./LangProvider";

type Turn = { role: "user" | "assistant"; content: string };

/** 화면 오른쪽 아래 AI 상담원. 대화 기록은 이 창에만 두고, 보낼 때마다 /api/chat 에 함께 보낸다. */
export function ChatWidget() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // 새 말이 오면 맨 아래로 내린다.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [turns, sending, error]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending) return;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns(next);
    setInput("");
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (data.reply) setTurns([...next, { role: "assistant", content: data.reply }]);
      else setError(data.error ?? t("chat.err.server"));
    } catch {
      setError(t("chat.err.server"));
    } finally {
      setSending(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 flex flex-col items-end gap-3 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label={t("chat.title")}
          className="menu-pop flex h-[min(560px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border-[5px] border-[#0f2a20] bg-board text-chalk shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <header className="tarp-cloth flex items-start justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <h2 className="font-display text-xl leading-tight text-chalk">{t("chat.title")}</h2>
              <p className="mt-0.5 text-xs text-chalk/85">{t("chat.subtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("chat.close")}
              className="shrink-0 rounded-full px-2 text-2xl leading-none text-chalk hover:bg-black/15"
            >
              ×
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-4" aria-live="polite">
            <Bubble role="assistant">{t("chat.greeting")}</Bubble>
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(["chat.suggest1", "chat.suggest2"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => send(t(key))}
                    className="rounded-full border-2 border-dashed border-chalk/30 px-3 py-1.5 text-sm hover:border-bulb hover:text-bulb"
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            )}
            {turns.map((turn, i) => (
              <Bubble key={i} role={turn.role}>
                {turn.content}
              </Bubble>
            ))}
            {sending && <p className="animate-pulse px-1 font-hand text-xl text-bulb">{t("chat.thinking")}</p>}
            {error && (
              <p role="alert" className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={submit} className="flex items-end gap-2 border-t border-black/25 bg-black/15 p-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합 중 Enter 는 글자 확정이므로 보내지 않는다.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              maxLength={1000}
              placeholder={t("chat.placeholder")}
              aria-label={t("chat.placeholder")}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-xl bg-chalk px-3 py-2.5 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="stool-button h-11 shrink-0 rounded-xl bg-stool px-4 pb-1 font-display text-white transition hover:brightness-110 disabled:opacity-50"
            >
              {t("chat.send")}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t("chat.close") : t("chat.open")}
        className="stool-button flex h-14 w-14 items-center justify-center rounded-full bg-stool text-2xl text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition hover:brightness-110"
      >
        <span aria-hidden="true">{open ? "×" : "💬"}</span>
      </button>
    </div>
  );
}

function Bubble({ role, children }: { role: Turn["role"]; children: string }) {
  const mine = role === "user";
  return (
    <p
      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-keep break-words ${
        mine ? "ml-auto rounded-br-md bg-bulb text-night" : "rounded-bl-md bg-chalk text-night"
      }`}
    >
      {children}
    </p>
  );
}
