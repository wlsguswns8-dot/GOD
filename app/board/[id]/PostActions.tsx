"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { COMMENT_MAX } from "../../board";
import { addComment, deleteComment, deletePost, reportPost, toggleLike } from "../../_actions/board";
import { useLang } from "../../_components/LangProvider";

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  loggedIn,
}: {
  postId: number;
  initialLiked: boolean;
  initialCount: number;
  loggedIn: boolean;
}) {
  const { t } = useLang();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function click() {
    if (!loggedIn) {
      setMessage(t("board.loginToComment"));
      return;
    }
    startTransition(async () => {
      try {
        const res = await toggleLike(postId);
        if (res.ok) {
          setLiked(res.liked);
          setCount(res.count);
          setMessage(null);
        } else setMessage(res.message);
      } catch {
        setMessage(t("err.network"));
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={click}
        disabled={pending}
        aria-pressed={liked}
        className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition disabled:opacity-60 ${
          liked ? "border-stool bg-stool text-white" : "border-chalk/30 hover:border-chalk/60"
        }`}
      >
        {liked ? "♥" : "♡"} {t("board.like")} {count}
      </button>
      {message && <span className="text-xs text-chalk/65">{message}</span>}
    </div>
  );
}

export function ReportButton({ postId }: { postId: number }) {
  const { t } = useLang();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      {message && <span className="text-xs text-chalk/65">{message}</span>}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(t("board.reportConfirm"))) return;
          startTransition(async () => {
            try {
              setMessage((await reportPost(postId)).message);
            } catch {
              setMessage(t("err.network"));
            }
          });
        }}
        className="rounded-full px-3 py-1.5 text-xs text-chalk/60 hover:bg-white/10 hover:text-chalk disabled:opacity-50"
      >
        {t("board.report")}
      </button>
    </>
  );
}

export function DeletePostButton({ postId }: { postId: number }) {
  const { t } = useLang();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(t("board.deleteConfirm"))) return;
        startTransition(async () => {
          const res = await deletePost(postId).catch(() => ({ ok: false }));
          if (res.ok) {
            router.push("/board");
            router.refresh();
          }
        });
      }}
      className="rounded-full px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/15 disabled:opacity-50"
    >
      {t("board.delete")}
    </button>
  );
}

export function DeleteCommentButton({ commentId }: { commentId: number }) {
  const { t } = useLang();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(t("board.commentDeleteConfirm"))) return;
        startTransition(() => deleteComment(commentId));
      }}
      className="text-red-300 hover:underline disabled:opacity-50"
    >
      {t("board.delete")}
    </button>
  );
}

export function CommentForm({ postId }: { postId: number }) {
  const { t } = useLang();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;
    startTransition(async () => {
      try {
        const res = await addComment(postId, text);
        if (res.ok) {
          setContent("");
          setError(null);
        } else setError(res.message);
      } catch {
        setError(t("err.network"));
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex items-end gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={COMMENT_MAX}
          rows={2}
          placeholder={t("board.commentPlaceholder")}
          aria-label={t("board.commentPlaceholder")}
          className="min-h-11 flex-1 resize-none rounded-xl bg-chalk px-3 py-2.5 text-sm text-night outline-none placeholder:text-night/45 focus:ring-2 focus:ring-bulb"
        />
        <button
          type="submit"
          disabled={pending || !content.trim()}
          className="stool-button h-11 shrink-0 rounded-xl bg-stool px-4 pb-1 font-display text-white hover:brightness-110 disabled:opacity-50"
        >
          {t("board.commentSend")}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
