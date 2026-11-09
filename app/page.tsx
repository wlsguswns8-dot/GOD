import { redirect } from "next/navigation";
import type { HistoryEntry } from "./account";
import type { Category, PriceRange, Situation } from "./menus";
import { db } from "./_lib/db";
import { getViewer } from "./_lib/session";
import { loadWallet } from "./_lib/wallet";
import { AuthScreen } from "./_components/AuthScreen";
import { RouletteApp } from "./_components/RouletteApp";
import { ChatWidget } from "./_components/ChatWidget";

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
  if (viewer?.kind === "admin") redirect("/admin");
  if (!viewer) {
    return (
      <>
        <AuthScreen />
        <ChatWidget />
      </>
    );
  }

  const wallet = await loadWallet(await db(), viewer.id);
  return (
    <>
      <RouletteApp nickname={viewer.nickname} initialHistory={await loadHistory(viewer.id)} initialWallet={wallet} />
      <ChatWidget />
    </>
  );
}
