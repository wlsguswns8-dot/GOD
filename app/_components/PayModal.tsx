import { CHARGE_AMOUNT, MAX_PAID_ROLLS } from "../menus";
import { won } from "../format";

type Props = {
  credits: number;
  chargesLeft: number;
  paying: boolean;
  onPay: () => void;
  onClose: () => void;
};

export function PayModal({ credits, chargesLeft, paying, onPay, onClose }: Props) {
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
          크래딧 충전
        </h2>
        <p className="mt-2 text-sm break-keep text-zinc-600">
          무료 룰렛을 모두 썼어요. {won(CHARGE_AMOUNT)}원을 결제하면 {won(CHARGE_AMOUNT)} 크래딧이 충전되고, 1회 돌릴 수
          있어요.
        </p>
        <div className="mt-4 rounded-2xl bg-zinc-100 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">결제 금액</span>
            <span className="font-bold">{won(CHARGE_AMOUNT)}원</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-zinc-500">보유 크래딧</span>
            <span>{won(credits)}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-zinc-500">오늘 남은 결제 횟수</span>
            <span>
              {chargesLeft} / {MAX_PAID_ROLLS}
            </span>
          </div>
        </div>
        <p className="mt-3 text-xs text-red-500">테스트용 모의 결제예요. 실제로 돈이 나가지 않습니다.</p>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={paying}
            className="flex-1 rounded-full bg-zinc-100 px-4 py-3 font-medium hover:bg-zinc-200 disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onPay}
            disabled={paying || chargesLeft === 0}
            className="flex-1 rounded-full bg-zinc-900 px-4 py-3 font-semibold text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {paying ? "결제 중..." : chargesLeft === 0 ? "결제 한도 도달" : `${won(CHARGE_AMOUNT)}원 결제`}
          </button>
        </div>
      </div>
    </div>
  );
}
