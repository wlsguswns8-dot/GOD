import { useSyncExternalStore } from "react";

export type Wallet = {
  date: string;
  freeUsed: number;
  paidUsed: number;
  charges: number;
  credits: number;
};

const KEY = "dinner-wallet-v1";
export const SERVER_SNAPSHOT = "__server__";
const listeners = new Set<() => void>();

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function parseWallet(raw: string | null): Wallet {
  const fresh: Wallet = { date: today(), freeUsed: 0, paidUsed: 0, charges: 0, credits: 0 };
  if (!raw || raw === SERVER_SNAPSHOT) return fresh;
  try {
    const w = JSON.parse(raw) as Partial<Wallet>;
    // 날짜가 바뀌면 무료·유료 횟수와 결제 횟수는 초기화하고 크래딧은 유지한다.
    if (w.date !== fresh.date) return { ...fresh, credits: w.credits ?? 0 };
    return { ...fresh, ...w };
  } catch {
    return fresh;
  }
}

export function saveWallet(w: Wallet) {
  try {
    localStorage.setItem(KEY, JSON.stringify(w));
  } catch {
    // 저장이 막힌 브라우저에서는 무시한다.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useWalletRaw() {
  return useSyncExternalStore(subscribe, read, () => SERVER_SNAPSHOT);
}
