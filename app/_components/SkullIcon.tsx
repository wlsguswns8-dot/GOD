export function SkullIcon({ className = "h-28 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={`skull mx-auto ${className}`} role="img" aria-label="해골">
      <path
        d="M60 8C33 8 14 27 14 53c0 15 7 27 18 34v13c0 5 4 9 9 9h38c5 0 9-4 9-9V87c11-7 18-19 18-34C106 27 87 8 60 8Z"
        fill="#f4f4f5"
      />
      <ellipse cx="41" cy="55" rx="12" ry="13" fill="#18181b" />
      <ellipse cx="79" cy="55" rx="12" ry="13" fill="#18181b" />
      <path d="M60 68l-8 14h16l-8-14Z" fill="#18181b" />
      <path d="M38 92h44" stroke="#18181b" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 94v14M60 94v14M72 94v14" stroke="#18181b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
