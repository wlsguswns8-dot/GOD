import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { translate } from "../../../i18n";
import { getLang } from "../../../_lib/lang";
import { getViewer } from "../../../_lib/session";
import { BoardShell } from "../../../board/BoardShell";
import { TRIP_INDEX_MIN_CHARS, getTripPost, tripBoardIndexable } from "../../../_lib/trip-board";
import { decodePlan, findRegion, nightsLabel } from "../../../trip";
import { tx } from "../../../trip-text";
import { PlanView } from "../../PlanView";
import { DeleteTripPost } from "../DeleteTripPost";

export async function generateMetadata({ params }: PageProps<"/trip/board/[id]">): Promise<Metadata> {
  const { id } = await params;
  const [lang, post, indexable] = await Promise.all([getLang(), getTripPost(Number(id)).catch(() => null), tripBoardIndexable()]);
  if (!post) return { title: translate(lang, "site.name"), robots: { index: false, follow: false } };
  const region = findRegion(post.region);
  return {
    title: `${post.title} | ${translate(lang, "site.name")}`,
    description: post.content.slice(0, 120) || `${region?.name.ko ?? post.region} ${nightsLabel(post.nights, "ko")} 여행 일정`,
    alternates: { canonical: `/trip/board/${post.id}` },
    openGraph: { title: post.title, images: [{ url: `/trip/img?p=${post.code}`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: post.title, images: [`/trip/img?p=${post.code}`] },
    // 글이 짧거나 게시판 글이 아직 적으면 검색에 올리지 않는다.
    robots: indexable && post.content.length >= TRIP_INDEX_MIN_CHARS ? undefined : { index: false, follow: true },
  };
}

export default async function TripPostPage({ params }: PageProps<"/trip/board/[id]">) {
  const { id } = await params;
  const [lang, viewer, post] = await Promise.all([getLang(), getViewer(), getTripPost(Number(id))]);
  if (!post) notFound();
  const plan = decodePlan(post.code);
  if (!plan) notFound();
  const mine = viewer?.kind === "admin" || (viewer?.kind === "user" && viewer.id === post.userId);

  return (
    <BoardShell back={{ href: "/trip/board", label: `← ${tx(lang, "boardTitle")}` }}>
      <article>
        <h2 className="mt-3 font-display text-3xl break-keep">{post.title}</h2>
        <p className="mt-1 flex items-center gap-2 text-sm text-chalk/60">
          {post.nickname} ·{" "}
          {new Date(post.createdAt).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}
          {mine && <DeleteTripPost id={post.id} />}
        </p>
        {post.content && (
          <p className="mt-4 rounded-2xl bg-black/20 p-4 leading-7 whitespace-pre-wrap break-keep break-words">{post.content}</p>
        )}
        <div className="mt-6">
          <PlanView plan={plan} lang={lang} heading="h3" />
        </div>
      </article>
    </BoardShell>
  );
}
