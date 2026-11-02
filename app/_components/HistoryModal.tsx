import { CATEGORY_EMOJI, CATEGORY_LABEL, SITUATIONS, menuLabel } from "../menus";
import { priceText, rangeLabel } from "../format";
import { DATE_LOCALE, type Lang } from "../i18n";
import type { HistoryEntry } from "../account";
import { SkullIcon } from "./SkullIcon";
import { useLang } from "./LangProvider";

type Props = {
  history: HistoryEntry[];
  onClear: () => void;
  onClose: () => void;
};

function formatTime(at: number, lang: Lang) {
  return new Date(at).toLocaleString(DATE_LOCALE[lang], {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function HistoryModal({ history, onClear, onClose }: Props) {
  const { lang, t } = useLang();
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
              {t("hist.title")}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-sm text-zinc-500 hover:bg-zinc-100"
            >
              {t("hist.close")}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-zinc-50 p-3 text-center text-sm">
            <div>
              <p className="text-xs text-zinc-500">{t("hist.total")}</p>
              <p className="mt-1 font-bold">{t("hist.times", { n: history.length })}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("hist.starveCount")}</p>
              <p className="mt-1 font-bold">{t("hist.times", { n: starveCount })}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">{t("hist.sum")}</p>
              <p className="mt-1 font-bold">{priceText(total, lang)}</p>
            </div>
          </div>
        </div>

        <ul className="flex-1 overflow-y-auto p-3">
          {history.length === 0 && <li className="py-12 text-center text-sm text-zinc-500">{t("hist.empty")}</li>}
          {history.map((h) => (
            <li
              key={h.at}
              className={`mb-2 flex items-center gap-3 rounded-2xl p-3 ${h.starve ? "bg-zinc-900 text-zinc-100" : "bg-zinc-50"}`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center text-3xl">
                {h.starve ? <SkullIcon className="h-10 w-10" /> : h.category ? CATEGORY_EMOJI[h.category] : "🍽️"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{h.starve ? t("starve") : menuLabel(h.name, lang)}</p>
                <p className={`truncate text-xs ${h.starve ? "text-zinc-400" : "text-zinc-500"}`}>
                  {h.starve ? t("hist.bonus") : h.category ? CATEGORY_LABEL[h.category][lang] : ""} ·{" "}
                  {SITUATIONS.find((s) => s.id === h.situation)?.label[lang] ?? h.situation} · {rangeLabel(h.range, lang)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold">
                  {h.starve ? priceText(0, lang) : t("hist.approx", { price: priceText(h.price, lang) })}
                </p>
                <p className={`text-xs ${h.starve ? "text-zinc-400" : "text-zinc-500"}`}>{formatTime(h.at, lang)}</p>
              </div>
            </li>
          ))}
        </ul>

        {history.length > 0 && (
          <div className="border-t border-zinc-100 p-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t("hist.confirm"))) onClear();
              }}
              className="w-full rounded-full py-2 text-sm text-red-500 hover:bg-red-50"
            >
              {t("hist.clear")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
