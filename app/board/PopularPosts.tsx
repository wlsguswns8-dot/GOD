import Link from "next/link";
import { foodInfo, regionLabel } from "../board";
import { translate, type Lang } from "../i18n";
import { listPopularPosts, type PostSummary } from "../_lib/board-data";

const MEDALS = ["🥇", "🥈", "🥉"];

/** 이번 주 인기 인증 1~3위. 해당하는 글이 없으면 아무것도 그리지 않는다. */
export async function PopularPosts({ lang }: { lang: Lang }) {
  let posts: PostSummary[] = [];
  try {
    posts = await listPopularPosts(3);
  } catch (e) {
    console.error("인기 인증 불러오기 실패", e);
  }
  if (posts.length === 0) return null;

  return (
    <div className="mt-4 rounded-2xl border-2 border-bulb/50 bg-black/20 p-3">
      <h3 className="font-display text-lg text-bulb">{translate(lang, "popular.title")}</h3>
      <ol className="mt-2 grid gap-2">
        {posts.map((p, i) => {
          const food = foodInfo(p.menu_name, p.region);
          return (
            <li key={p.id}>
              <Link
                href={`/board/${p.id}`}
                className="flex items-center gap-3 rounded-xl bg-black/20 p-2 transition hover:bg-black/35"
              >
                <span className="w-6 shrink-0 text-center text-xl" aria-label={`${i + 1}`}>
                  {MEDALS[i]}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- DB 에서 바로 내려주는 이미 줄인 사진 */}
                <img
                  src={`/board/photo/${p.id}?s=thumb`}
                  alt={translate(lang, "board.photoAlt", { food: food.label[lang] })}
                  width={56}
                  height={56}
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate font-display text-base">
                    {food.emoji} {food.label[lang]}
                  </span>
                  <span className="block truncate text-xs text-chalk/70">
                    📍 {regionLabel(p.region, lang)} · {p.store_name}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold text-red-300">♥ {p.likes}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
