/** 별점 표시. 화면 읽기 프로그램에는 label 을 읽어 준다. */
export function Stars({ value, label, className = "" }: { value: number; label: string; className?: string }) {
  return (
    <p className={`tracking-tight ${className}`} role="img" aria-label={label}>
      <span className="text-bulb">{"★".repeat(value)}</span>
      <span className="text-chalk/25">{"★".repeat(Math.max(0, 5 - value))}</span>
    </p>
  );
}
