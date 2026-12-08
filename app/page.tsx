import Link from "next/link";
import type { HistoryEntry } from "./account";
import type { Category, PriceRange, Situation } from "./menus";
import { db } from "./_lib/db";
import { getViewer } from "./_lib/session";
import { kstDay } from "./regions";
import { loadWallet } from "./_lib/wallet";
import { dopamineLeft, loadPendingMission } from "./_lib/missions";
import { listStampedRegions } from "./_lib/board-data";
import { AuthScreen } from "./_components/AuthScreen";
import { RouletteApp } from "./_components/RouletteApp";
import { ChatWidget } from "./_components/ChatWidget";
import { HomeExplore } from "./_components/HomeExplore";

const HISTORY_LIMIT = 200;

async function loadHistory(userId: number): Promise<HistoryEntry[]> {
  const sql = await db();
  const rows = await sql<
    { at: Date; name: string; category: Category | null; price: number; situation: Situation; price_range: PriceRange; starve: boolean }[]
  >`
    select at, name, category, price, situation, price_range, starve
    from rolls where user_id = ${userId}
    order by at desc limit ${HISTORY_LIMIT}`;
  return rows.map((r) => ({
    at: r.at.getTime(),
    name: r.name,
    category: r.category,
    price: r.price,
    situation: r.situation,
    range: r.price_range,
    starve: r.starve,
  }));
}

export default async function Home() {
  const viewer = await getViewer();
  // 관리자는 손님과 같은 첫 화면을 보고, 위의 띠로 관리자 페이지에 간다.
  if (!viewer || viewer.kind === "admin") {
    return (
      <>
        {viewer?.kind === "admin" && (
          <Link
            href="/admin"
            className="fixed top-3 left-1/2 z-50 -translate-x-1/2 rounded-full bg-night px-4 py-2 text-sm font-semibold whitespace-nowrap text-chalk shadow-lg hover:bg-black"
          >
            🔐 관리자로 로그인 중 · 관리자 페이지로 →
          </Link>
        )}
        <AuthScreen today={kstDay()}>
          <HomeExplore />
        </AuthScreen>
        <ChatWidget />
      </>
    );
  }

  const sql = await db();
  const [wallet, history, pending, [account], stamps, dopLeft] = await Promise.all([
    loadWallet(sql, viewer.id),
    loadHistory(viewer.id),
    loadPendingMission(sql, viewer.id),
    sql<{ email: string | null }[]>`select email from users where id = ${viewer.id}`,
    listStampedRegions(viewer.id),
    dopamineLeft(sql, viewer.id),
  ]);
  return (
    <>
      <RouletteApp
        nickname={viewer.nickname}
        initialHistory={history}
        initialWallet={wallet}
        initialPending={pending}
        initialEmail={account?.email ?? null}
        stamps={stamps}
        dopamineLeft={dopLeft}
        today={kstDay()}
      />
      <ChatWidget />
    </>
  );
}
