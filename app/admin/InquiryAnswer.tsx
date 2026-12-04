"use client";

import { useState, useTransition } from "react";
import { answerInquiry, deleteInquiry } from "../_actions/admin";

/** 관리자 페이지에서 문의에 답을 쓰거나 고치고, 장난 문의는 지운다. */
export function InquiryAnswer({ id, answer }: { id: number; answer: string | null }) {
  const [text, setText] = useState(answer ?? "");
  const [pending, startTransition] = useTransition();
  const changed = text.trim() !== (answer ?? "");
  const button = "rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50";

  return (
    <div className="grid gap-1.5">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder="답변을 적고 저장하면 손님의 문의 창에 보여요."
        className="w-full min-w-64 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
      />
      <span className="flex justify-end gap-1">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`#${id} 문의를 삭제할까요? 되돌릴 수 없어요.`)) return;
            startTransition(() => deleteInquiry(id));
          }}
          className={`${button} text-red-500 hover:bg-red-50`}
        >
          삭제
        </button>
        <button
          type="button"
          disabled={pending || !changed || !text.trim()}
          onClick={() => startTransition(() => answerInquiry(id, text))}
          className={`${button} bg-zinc-900 text-white hover:bg-zinc-700`}
        >
          {pending ? "저장 중..." : answer ? "답변 고치기" : "답변 저장"}
        </button>
      </span>
    </div>
  );
}
