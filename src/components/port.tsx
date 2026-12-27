const cables = ["bg-cyan", "bg-blue", "bg-dot"];

/** 랜 케이블이 꽂힌 포트. 케이블은 아래에 붙는 이름표까지 이어집니다. */
export function Port({ index }: { index: number }) {
  return (
    <span aria-hidden className="relative block h-[4.375rem] w-16">
      <svg viewBox="0 0 64 56" aria-hidden="true" className="w-16">
        <rect width="64" height="56" rx="4" fill="#07090a" />
        <path
          d="M15 6v13M20 6v13M25 6v13M30 6v13M35 6v13M40 6v13M45 6v13M50 6v13"
          stroke="#d8a93f"
          strokeWidth="2.6"
        />
      </svg>
      <span
        className={`absolute top-6 bottom-0 left-[1.375rem] w-5 rounded-t ${cables[index % cables.length]}`}
      />
    </span>
  );
}
