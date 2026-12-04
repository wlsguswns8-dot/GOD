"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { myInquiries, sendInquiry, type InquiryView } from "../_actions/inquiry";
import { useLang } from "./LangProvider";

/** 이 브라우저에서 남긴 문의의 토큰. 비회원도 자기 문의와 답변을 다시 볼 수 있게 한다. */
const TOKENS_KEY = "inquiry-tokens";
/** 손님이 이미 읽은 답변의 문의 번호. 새 답변이 오면 버튼에 점을 띄운다. */
const SEEN_KEY = "inquiry-seen";

function readList<T>(key: string): T[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** 화면 오른쪽 아래 문의 창. 운영자가 관리자 페이지에서 답을 달면 이 창에 보인다. */
export function ChatWidget() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<InquiryView[]>([]);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [unread, setUnread] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    const list = await myInquiries(readList<string>(TOKENS_KEY));
    setItems(list);
    return list;
  }, []);

  // 예전에 문의를 남긴 브라우저만 새 답변이 왔는지 확인한다.
  useEffect(() => {
    if (readList<string>(TOKENS_KEY).length === 0) return;
    load().then((list) => {
      const seen = readList<number>(SEEN_KEY);
      setUnread(list.some((q) => q.answer && !seen.includes(q.id)));
    });
  }, [load]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    load().then((list) => {
      localStorage.setItem(SEEN_KEY, JSON.stringify(list.filter((q) => q.answer).map((q) => q.id)));
      setUnread(false);
    });
  }, [open, load]);

  // 목록이 바뀌면 맨 아래로 내린다.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [items, sent, error]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!message.trim() || sending) return;
    setSending(true);
    setError(null);
    setSent(false);
    try {
      const form = new FormData();
      form.set("message", message);
      form.set("contact", contact);
      const res = await sendInquiry(form);
      if (res.ok) {
        localStorage.setItem(TOKENS_KEY, JSON.stringify([...readList<string>(TOKENS_KEY), res.token].slice(-20)));
        setItems((list) => [...list.filter((q) => q.id !== res.inquiry.id), res.inquiry]);
        setMessage("");
        setSent(true);
      } else {
        setError(res.message);
      }
    } catch {
      setError(t("chat.err.server"));
    } finally {
      setSending(false);
    }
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
            <Bubble mine={false}>{t("chat.greeting")}</Bubble>
            {items.map((q) => (
              <div key={q.id} className="space-y-1.5">
                <Bubble mine>{q.message}</Bubble>
                {q.answer ? (
                  <div>
                    <p className="px-1 pb-0.5 text-xs text-chalk/70">{t("chat.answer")}</p>
                    <Bubble mine={false}>{q.answer}</Bubble>
                  </div>
                ) : (
                  <p className="px-1 text-xs text-bulb">{t("chat.waiting")}</p>
                )}
              </div>
            ))}
            {sent && <p className="rounded-xl bg-emerald-500/15 px-3 py-2 text-sm text-emerald-100">{t("chat.sent")}</p>}
            {error && (
              <p role="alert" className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={submit} className="grid gap-2 border-t border-black/25 bg-black/15 p-3">
            <textarea
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              maxLength={2000}
              placeholder={t("chat.placeholder")}
              aria-label={t("chat.placeholder")}
              className="max-h-28 min-h-16 resize-none rounded-xl bg-chalk px-3 py-2.5 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
            />
            <div className="flex gap-2">
              <input
                type="email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={254}
                placeholder={t("chat.contact")}
                aria-label={t("chat.contact")}
                className="h-11 min-w-0 flex-1 rounded-xl bg-chalk px-3 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
              />
              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="stool-button h-11 shrink-0 rounded-xl bg-stool px-4 pb-1 font-display text-white transition hover:brightness-110 disabled:opacity-50"
              >
                {sending ? t("chat.sending") : t("chat.send")}
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t("chat.close") : t("chat.open")}
        className="stool-button relative flex h-14 w-14 items-center justify-center rounded-full bg-stool text-2xl text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition hover:brightness-110"
      >
        <span aria-hidden="true">{open ? "×" : "💬"}</span>
        {unread && !open && (
          <span className="absolute top-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-bulb" aria-label={t("chat.newAnswer")} />
        )}
      </button>
    </div>
  );
}

function Bubble({ mine, children }: { mine: boolean; children: string }) {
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
