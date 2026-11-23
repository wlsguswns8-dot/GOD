import type { GuideBlock } from "../guides";

/** 가이드 글과 안내 페이지 본문. 글은 한국어로만 쓰므로 lang 을 ko 로 고정한다. */
export function Prose({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <div lang="ko" className="mt-6 space-y-4 text-left text-[15px] leading-7 text-chalk/90 break-keep">
      {blocks.map((b, i) => {
        if ("h" in b) {
          return (
            <h3 key={i} className="pt-3 font-display text-xl text-chalk">
              {b.h}
            </h3>
          );
        }
        if ("ul" in b) {
          return (
            <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-bulb">
              {b.ul.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        if ("tip" in b) {
          return (
            <p key={i} className="rounded-2xl border border-bulb/40 bg-bulb/10 px-4 py-3 text-sm text-bulb">
              💡 {b.tip}
            </p>
          );
        }
        return <p key={i}>{b.p}</p>;
      })}
    </div>
  );
}
