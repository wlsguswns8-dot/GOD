import { CATEGORY_EMOJI } from "../menus";
import { rangeLabel, won } from "../format";
import type { HistoryEntry } from "../account";
import { SkullIcon } from "./SkullIcon";

type Props = {
  history: HistoryEntry[];
  onClear: () => void;
  onClose: () => void;
};

function formatTime(at: number) {
  return new Date(at).toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryModal({ history, onClear, onClose }: Props) {
  const starveCount = history.filter((h) => h.starve).length;
  const total = history.reduce((sum, h) => sum + h.price, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
      onClick={onClose}
    >
      <div
        className="menu-pop flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl bg-white text-zinc-900 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-zinc-100 p-5">
          <div className="flex items-center justify-between">
            <h2 id="history-title" className="text-lg font-bold">
              📜 내 룰렛 기록
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-sm text-zinc-500 hover:bg-zinc-100"
              aria-label="닫기"
            >
              닫기
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-zinc-50 p-3 text-center text-sm">
            <div>
              <p className="text-xs text-zinc-500">총 룰렛</p>
              <p className="mt-1 font-bold">{history.length}회</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">굶는다 당첨</p>
              <p className="mt-1 font-bold">{starveCount}회</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">예상 금액 합계</p>
              <p className="mt-1 font-bold">{won(total)}원</p>
            </div>
          </div>
        </div>

        <ul className="flex-1 overflow-y-auto p-3">
          {history.length === 0 && (
            <li className="py-12 text-center text-sm text-zinc-500">아직 돌린 룰렛이 없어요.</li>
          )}
          {history.map((h) => (
            <li
              key={h.at}
              className={`mb-2 flex items-center gap-3 rounded-2xl p-3 ${h.starve ? "bg-zinc-900 text-zinc-100" : "bg-zinc-50"}`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center text-3xl">
                {h.starve ? <SkullIcon className="h-10 w-10" /> : h.category ? CATEGORY_EMOJI[h.category] : "🍽️"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{h.name}</p>
                <p className={`truncate text-xs ${h.starve ? "text-zinc-400" : "text-zinc-500"}`}>
                  {h.starve ? "보너스 크래딧 당첨" : h.category} · {h.situation} · {rangeLabel(h.range)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold">{h.starve ? "0원" : `약 ${won(h.price)}원`}</p>
                <p className={`text-xs ${h.starve ? "text-zinc-400" : "text-zinc-500"}`}>{formatTime(h.at)}</p>
              </div>
            </li>
          ))}
        </ul>

        {history.length > 0 && (
          <div className="border-t border-zinc-100 p-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("룰렛 기록을 모두 지울까요?")) onClear();
              }}
              className="w-full rounded-full py-2 text-sm text-red-500 hover:bg-red-50"
            >
              기록 모두 지우기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
