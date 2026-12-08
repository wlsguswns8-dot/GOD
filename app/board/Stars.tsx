/** 인증 글을 쓴 사람이 직접 고른 별점. caption 을 주면 별 앞에 "작성자 별점"처럼 작게 붙인다. */
export function Stars({ value, label, caption, className = "" }: { value: number; label: string; caption?: string; className?: string }) {
  return (
    <p className={`tracking-tight ${className}`} role="img" aria-label={label}>
      {caption && <span className="mr-1 align-middle text-[11px] tracking-normal text-chalk/55">{caption}</span>}
      <span className="text-bulb">{"★".repeat(value)}</span>
      <span className="text-chalk/25">{"★".repeat(Math.max(0, 5 - value))}</span>
    </p>
  );
}
