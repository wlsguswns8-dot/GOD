import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { foodInfo, regionLabel } from "../../board";
import { mapSearchUrl } from "../../format";
import { translate, type MessageKey } from "../../i18n";
import { getLang } from "../../_lib/lang";
import { getViewer, type Viewer } from "../../_lib/session";
import { boardIndexable, formatDate, getPost } from "../../_lib/board-data";
import { BoardShell } from "../BoardShell";
import { Stars } from "../Stars";
import { CommentForm, DeleteCommentButton, DeletePostButton, LikeButton, ReportButton } from "./PostActions";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** 숨긴 글은 쓴 사람과 관리자만 볼 수 있다. */
async function load(rawId: string) {
  const id = parseId(rawId);
  if (!id) return null;
  const viewer = await getViewer();
  const userId = viewer?.kind === "user" ? viewer.id : null;
  const data = await getPost(id, userId);
  if (!data) return null;
  const canSeeHidden = viewer?.kind === "admin" || userId === data.post.user_id;
  if (data.post.hidden && !canSeeHidden) return null;
  return { ...data, viewer };
}

export async function generateMetadata({ params }: PageProps<"/board/[id]">): Promise<Metadata> {
  const [lang, data, indexable] = await Promise.all([getLang(), load((await params).id), boardIndexable()]);
  if (!data) return {};
  const { post } = data;
  // 숨긴 글, 그리고 게시판 글이 아직 적을 때는 검색엔진에 올리지 않는다.
  // 후기가 짧은 글(50자 미만)도 빈약한 페이지로 보이기 쉬워 올리지 않는다.
  const noindex = post.hidden || !indexable || post.content.trim().length < 50;
  const food = foodInfo(post.menu_name, post.region).label[lang];
  const title = `${food} · ${post.store_name} | ${translate(lang, "site.name")}`;
  return {
    title,
    description: post.content.slice(0, 120),
    alternates: { canonical: `/board/${post.id}` },
    openGraph: post.hidden ? undefined : { title, images: [`/board/photo/${post.id}`] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export default async function PostPage({ params }: PageProps<"/board/[id]">) {
  const [lang, data] = await Promise.all([getLang(), load((await params).id)]);
  if (!data) notFound();
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
  const { post, comments, viewer } = data;
  const me: Viewer | null = viewer;
  const myId = me?.kind === "user" ? me.id : null;
  const isAdmin = me?.kind === "admin";
  const isOwner = myId === post.user_id;
  const food = foodInfo(post.menu_name, post.region);

  return (
    <BoardShell back={{ href: "/board", label: t("board.list") }}>
      <article className="mt-4">
        {post.hidden && (
          <p className="mb-3 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">{t("board.hidden")}</p>
        )}
        <div className="overflow-hidden rounded-2xl bg-black/30">
          {/* eslint-disable-next-line @next/next/no-img-element -- DB 에서 바로 내려주는 이미 줄인 사진 */}
          <img
            src={`/board/photo/${post.id}`}
            alt={t("board.photoAlt", { food: food.label[lang] })}
            className="mx-auto max-h-[70vh] w-auto"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {post.dopamine && (
              <span className="mb-1 inline-block rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                {t("board.dopamine")}
              </span>
            )}
            <h2 className="font-display text-3xl break-keep">
              {food.emoji} {food.label[lang]}
            </h2>
            {lang !== "ko" && (
              <p lang="ko" className="text-sm text-chalk/60">
                {post.menu_name}
              </p>
            )}
            <p className="mt-1 text-sm text-chalk/80">
              📍 {regionLabel(post.region, lang)} · <span className="font-semibold">{post.store_name}</span>
            </p>
            <Stars value={post.rating} label={t("board.rating", { n: post.rating })} caption={t("board.ratingBy")} className="mt-1 text-xl" />
          </div>
          <div className="text-right text-xs text-chalk/60">
            <p className="font-semibold text-chalk/85">{post.nickname}</p>
            <time dateTime={post.created_at.toISOString()}>{formatDate(post.created_at, lang, true)}</time>
          </div>
        </div>

        <p className="mt-4 rounded-2xl bg-black/20 px-4 py-4 text-base leading-relaxed whitespace-pre-wrap break-words">
          {post.content}
        </p>

        <a
          href={mapSearchUrl(`${post.region} ${post.store_name}`, lang)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm text-chalk/70 underline underline-offset-4 hover:text-chalk"
        >
          {t("board.map")}
        </a>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <LikeButton postId={post.id} initialLiked={post.liked} initialCount={post.likes} loggedIn={myId !== null} />
          <div className="ml-auto flex items-center gap-2">
            {myId !== null && !isOwner && !post.hidden && <ReportButton postId={post.id} />}
            {(isOwner || isAdmin) && <DeletePostButton postId={post.id} />}
          </div>
        </div>
      </article>

      <section className="mt-8 border-t border-chalk/15 pt-5">
        <h3 className="font-display text-xl">{t("board.commentsTitle", { n: comments.length })}</h3>
        {comments.length === 0 ? (
          <p className="mt-3 text-sm text-chalk/55">{t("board.noComments")}</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl bg-black/20 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-chalk/60">
                  <span className="font-semibold text-chalk/85">{c.nickname}</span>
                  <span className="flex items-center gap-2">
                    <time dateTime={c.created_at.toISOString()}>{formatDate(c.created_at, lang, true)}</time>
                    {(isAdmin || myId === c.user_id) && <DeleteCommentButton commentId={c.id} />}
                  </span>
                </div>
                <p className="mt-1 text-sm whitespace-pre-wrap break-words">{c.content}</p>
              </li>
            ))}
          </ul>
        )}
        {myId !== null && !post.hidden ? (
          <CommentForm postId={post.id} />
        ) : (
          !isAdmin && <p className="mt-4 text-sm text-chalk/60">{t("board.loginToComment")}</p>
        )}
      </section>
    </BoardShell>
  );
}
