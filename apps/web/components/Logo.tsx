import Link from "next/link";

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="rgb(var(--surface))" stroke="rgb(var(--accent) / 0.55)" strokeWidth="1.2" />
      <path d="M6 19 C 9 19, 10 11, 13 11 S 17 22, 20 22 S 24 13, 26 12" fill="none" stroke="rgb(var(--accent))" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="26" cy="12" r="1.8" fill="rgb(var(--fg))" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="TradingWave home">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.01em]">
        Trading<span className="text-accent">Wave</span>
      </span>
    </Link>
  );
}
