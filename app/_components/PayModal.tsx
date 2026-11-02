import { CHARGE_AMOUNT, MAX_PAID_ROLLS } from "../menus";
import { priceText, won } from "../format";
import { useLang } from "./LangProvider";

type Props = {
  credits: number;
  chargesLeft: number;
  paying: boolean;
  onPay: () => void;
  onClose: () => void;
};

export function PayModal({ credits, chargesLeft, paying, onPay, onClose }: Props) {
  const { lang, t } = useLang();
  const price = priceText(CHARGE_AMOUNT, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-title"
      onClick={() => {
        if (!paying) onClose();
      }}
    >
      <div
        className="menu-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center text-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-4xl">💳</p>
        <h2 id="pay-title" className="mt-3 text-xl font-bold">
          {t("pay.title")}
        </h2>
        <p className="mt-2 text-sm break-keep text-zinc-600">
          {t("pay.desc", { price, amount: won(CHARGE_AMOUNT) })}
        </p>
        <div className="mt-4 rounded-2xl bg-zinc-100 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">{t("pay.amount")}</span>
            <span className="font-bold">{price}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-zinc-500">{t("app.credits")}</span>
            <span>{won(credits)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-zinc-500">{t("pay.chargesLeft")}</span>
            <span>
              {chargesLeft} / {MAX_PAID_ROLLS}
            </span>
          </div>
        </div>
        <p className="mt-3 text-xs text-red-500">{t("pay.mock")}</p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={paying}
            className="flex-1 rounded-full bg-zinc-100 px-4 py-3 font-medium hover:bg-zinc-200 disabled:opacity-50"
          >
            {t("pay.cancel")}
          </button>
          <button
            type="button"
            onClick={onPay}
            disabled={paying || chargesLeft === 0}
            className="flex-1 rounded-full bg-zinc-900 px-4 py-3 font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {paying ? t("pay.paying") : chargesLeft === 0 ? t("pay.limit") : t("pay.pay", { price })}
          </button>
        </div>
      </div>
    </div>
  );
}
