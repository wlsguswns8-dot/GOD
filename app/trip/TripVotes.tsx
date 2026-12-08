"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadTripVotes, voteTripSlot, type SlotVotes } from "../_actions/trip-votes";
import { tx } from "../trip-text";
import { useLang } from "../_components/LangProvider";

/** 이 브라우저의 투표 표식. 로그인 없이 칸마다 한 표만 누르게 하는 데 쓴다. */
const TOKEN_KEY = "trip-voter";

function voterToken() {
  try {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved && /^[A-Za-z0-9_-]{16,64}$/.test(saved)) return saved;
    const bytes = crypto.getRandomValues(new Uint8Array(18));
    const token = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 32);
    localStorage.setItem(TOKEN_KEY, token);
    return token;
  } catch {
    return "";
  }
}

type Ctx = {
  votes: SlotVotes[] | null;
  vote: (slot: number, value: -1 | 1) => void;
  busy: boolean;
};

const VoteContext = createContext<Ctx | null>(null);

/** 공유 일정 화면을 감싸서 칸별 투표를 한 번에 읽어 온다. code 는 일정 문자열이다. */
export function TripVotes({ code, children }: { code: string; children: ReactNode }) {
  const { lang } = useLang();
  const [votes, setVotes] = useState<SlotVotes[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    loadTripVotes(code, voterToken())
      .then((v) => alive && setVotes(v))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [code]);

  function vote(slot: number, value: -1 | 1) {
    if (busy || !votes) return;
    const current = votes[slot]?.mine ?? 0;
    const next = current === value ? 0 : value;
    setBusy(true);
    setError(false);
    voteTripSlot(code, slot, next, voterToken())
      .then((res) => {
        if (res.ok) setVotes(res.votes);
        else setError(true);
      })
      .catch(() => setError(true))
      .finally(() => setBusy(false));
  }

  return (
    <VoteContext.Provider value={{ votes, vote, busy }}>
      <div className="mt-4 rounded-2xl border border-bulb/30 bg-bulb/10 px-4 py-3 text-sm break-keep">
        <p className="font-bold text-bulb">{tx(lang, "voteTitle")}</p>
        <p className="mt-1 text-xs leading-5 text-chalk/75">{tx(lang, "voteHelp")}</p>
        {error && (
          <p role="alert" className="mt-1 text-xs text-red-300">
            {tx(lang, "voteErr")}
          </p>
        )}
      </div>
      {children}
    </VoteContext.Provider>
  );
}

/** 일정 한 칸 옆의 👍·👎 버튼. slot 은 일정 안에서 칸의 순서다. */
export function SlotVote({ slot }: { slot: number }) {
  const { lang } = useLang();
  const ctx = useContext(VoteContext);
  if (!ctx) return null;
  const v = ctx.votes?.[slot] ?? { up: 0, down: 0, mine: 0 };
  const btn = (on: boolean) =>
    `rounded-full px-2 py-1 text-xs font-semibold transition disabled:opacity-50 ${
      on ? "bg-bulb text-night" : "bg-white/10 text-chalk/80 hover:bg-white/20"
    }`;
  return (
    <span className="flex shrink-0 gap-1">
      <button
        type="button"
        onClick={() => ctx.vote(slot, 1)}
        disabled={ctx.busy || !ctx.votes}
        aria-pressed={v.mine === 1}
        aria-label={tx(lang, "voteUp")}
        className={btn(v.mine === 1)}
      >
        👍 {v.up}
      </button>
      <button
        type="button"
        onClick={() => ctx.vote(slot, -1)}
        disabled={ctx.busy || !ctx.votes}
        aria-pressed={v.mine === -1}
        aria-label={tx(lang, "voteDown")}
        className={btn(v.mine === -1)}
      >
        👎 {v.down}
      </button>
    </span>
  );
}
