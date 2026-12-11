import Link from "next/link";

export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="0" y="0" width="32" height="32" rx="6" fill="rgb(var(--accent))" />
      <path d="M5 19.5 C 8.5 19.5, 9.5 11, 13 11 S 17.5 22, 21 22 S 25 13.5, 27 12.5" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2" aria-label="TradingWave home">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.015em]">TradingWave</span>
    </Link>
  );
}
