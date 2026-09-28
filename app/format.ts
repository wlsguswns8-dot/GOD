import { PRICE_RANGES, type PriceRange } from "./menus";

export function won(n: number) {
  return n.toLocaleString("ko-KR");
}

export function rangeLabel(id: PriceRange) {
  return PRICE_RANGES.find((r) => r.id === id)?.label ?? "상관없음";
}
