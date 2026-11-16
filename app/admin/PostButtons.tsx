"use client";

import { useTransition } from "react";
import { adminDeletePost, setPostHidden } from "../_actions/admin";

/** 관리자 페이지의 게시글 숨기기·다시 보이기·삭제 버튼 */
export function PostButtons({ id, hidden }: { id: number; hidden: boolean }) {
  const [pending, startTransition] = useTransition();
  const button = "rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50";

  return (
    <span className="inline-flex gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => setPostHidden(id, !hidden))}
        className={`${button} hover:bg-zinc-100`}
      >
        {hidden ? "다시 보이기" : "숨기기"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`#${id} 글을 삭제할까요? 댓글·좋아요도 함께 지워지고 되돌릴 수 없어요.`)) return;
          startTransition(() => adminDeletePost(id));
        }}
        className={`${button} text-red-500 hover:bg-red-50`}
      >
        삭제
      </button>
    </span>
  );
}
