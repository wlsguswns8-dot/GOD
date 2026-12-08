"use client";

import { useTransition } from "react";
import { deleteTripPost } from "../../_actions/trip-board";
import { useLang } from "../../_components/LangProvider";
import { tx } from "../../trip-text";

/** 글쓴이나 관리자에게만 보이는 삭제 버튼 */
export function DeleteTripPost({ id, back = "board" }: { id: number; back?: "board" | "admin" }) {
  const { lang } = useLang();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(tx(lang, "deletePostConfirm"))) return;
        startTransition(() => deleteTripPost(id, back));
      }}
      className="rounded-full px-3 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/10 disabled:opacity-50"
    >
      {tx(lang, "deletePost")}
    </button>
  );
}
