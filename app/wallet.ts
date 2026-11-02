import { useSyncExternalStore } from "react";

export const SERVER_SNAPSHOT = "__server__";

/** localStorage 한 칸을 React에서 구독할 수 있게 만든다. 값은 문자열 그대로 비교되므로 매 렌더 안정적이다. */
function createStore(key: string) {
  const listeners = new Set<() => void>();

  function read(): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // 저장이 막힌 브라우저에서는 무시한다.
    }
    listeners.forEach((l) => l());
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) cb();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useRaw() {
    return useSyncExternalStore(subscribe, read, () => SERVER_SNAPSHOT);
  }

  return { read, write, useRaw };
}

// 룰렛 횟수·크래딧과 룰렛 기록은 회원별로 DB에 저장한다. 여기에는 브라우저에만 두는 인증샷만 남았다.

/* ---------- 도파민 인증샷 ---------- */

export type Proof = {
  at: number;
  region: string;
  food: string;
  /** 줄인 JPEG 사진 (data URL) */
  photo: string;
};

// 사진은 용량이 커서 localStorage 한도(보통 5MB)를 넘지 않도록 최근 몇 장만 남긴다.
const MAX_PROOFS = 6;
const proofStore = createStore("dinner-proofs-v1");

export function parseProofs(raw: string | null): Proof[] {
  if (!raw || raw === SERVER_SNAPSHOT) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? (list as Proof[]) : [];
  } catch {
    return [];
  }
}

/** 저장에 성공하면 true. 저장 공간이 부족하면 false를 돌려준다. */
export function addProof(proof: Proof): boolean {
  const list = parseProofs(proofStore.read());
  const next = JSON.stringify([proof, ...list].slice(0, MAX_PROOFS));
  proofStore.write(next);
  return proofStore.read() === next;
}

export const useProofsRaw = proofStore.useRaw;
