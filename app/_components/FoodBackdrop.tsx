import Image, { type StaticImageData } from "next/image";
import bibimbap from "../_assets/food/bibimbap.jpg";
import koreanTable from "../_assets/food/korean-table.jpg";
import skewers from "../_assets/food/skewers.jpg";
import ramen from "../_assets/food/ramen.jpg";
import sushi from "../_assets/food/sushi.jpg";
import dumplings from "../_assets/food/dumplings.jpg";
import burger from "../_assets/food/burger.jpg";
import pizza from "../_assets/food/pizza.jpg";
import pancakes from "../_assets/food/pancakes.jpg";
import cake from "../_assets/food/cake.jpg";
import thaiPlates from "../_assets/food/thai-plates.jpg";
import frenchToast from "../_assets/food/french-toast.jpg";
import saladBowl from "../_assets/food/salad-bowl.jpg";
import brownie from "../_assets/food/brownie.jpg";

// 사진 출처: Unsplash (https://unsplash.com/license). 세로·가로 사진이 번갈아 오도록 열을 짰다.
const COLUMNS: StaticImageData[][] = [
  [bibimbap, burger, cake, thaiPlates],
  [ramen, pizza, dumplings],
  [skewers, saladBowl, frenchToast],
  [koreanTable, pancakes, sushi, brownie],
];

// 열마다 속도와 방향을 다르게 해서 기계적으로 보이지 않게 한다.
const SPEEDS = [95, 120, 105, 130];
// 좁은 화면에서는 열 수를 줄인다. 숨긴 열의 사진은 지연 로딩이라 내려받지 않는다.
const VISIBILITY = ["flex", "flex", "hidden sm:flex", "hidden lg:flex"];

/** 첫 화면 뒤에 천천히 흐르는 음식 사진 콜라주. 장식용이라 스크린리더에서는 숨긴다. */
export function FoodBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#f3efe9]">
      <div className="absolute -inset-x-[12%] -inset-y-[20%] flex -rotate-6 gap-4 sm:gap-5">
        {COLUMNS.map((photos, i) => (
          <div key={i} className={`${VISIBILITY[i]} min-w-0 flex-1 flex-col`}>
            <div
              className={`food-scroll ${i % 2 === 1 ? "food-scroll-reverse" : ""}`}
              style={{ animationDuration: `${SPEEDS[i]}s` }}
            >
              {/* 같은 묶음을 두 번 이어 붙여서 -50%까지 움직이면 이음새 없이 반복된다. */}
              {[...photos, ...photos].map((photo, j) => (
                <div key={j} className="pb-4 sm:pb-5">
                  <div className="overflow-hidden rounded-[28px] shadow-[0_18px_40px_rgba(60,40,20,0.18)]">
                    <Image
                      src={photo}
                      alt=""
                      placeholder="blur"
                      sizes="(min-width: 1024px) 26vw, (min-width: 640px) 36vw, 56vw"
                      className="h-auto w-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 가운데 카드 뒤는 밝게, 가장자리는 사진이 살아 보이도록 은은하게 덮는다. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(243,239,233,0.78),rgba(243,239,233,0.35)_70%,rgba(243,239,233,0.2))]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#f3efe9]/40 via-transparent to-[#f3efe9]/50" />
    </div>
  );
}
