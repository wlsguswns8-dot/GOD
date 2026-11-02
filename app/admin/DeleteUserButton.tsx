"use client";

import { useTransition } from "react";
import { deleteUser } from "../_actions/admin";

export function DeleteUserButton({ id, username }: { id: number; username: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(`${username} 회원을 삭제할까요? 룰렛 기록도 함께 지워지고 되돌릴 수 없어요.`)) return;
        startTransition(() => deleteUser(id));
      }}
      className="rounded-full px-3 py-1 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? "삭제 중..." : "삭제"}
    </button>
  );
}
