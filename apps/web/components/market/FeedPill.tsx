"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/format";
import { loadSnapshot } from "@/lib/market";
import { Ago } from "./Status";

/** Header trust signal: when TradingWave's data snapshot was last built, ticking, linked to the public status page. */
export function FeedPill({ className, compactUntil }: { className?: string; compactUntil?: "min-[1600px]" }) {
  const [at, setAt] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => loadSnapshot().then((s) => { if (alive) { setAt(s.generated_at); setFailed(false); } }).catch(() => { if (alive) setFailed(true); });
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 60000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const age = at ? Date.now() / 1000 - at : null;
  const tone = failed ? "down" : age === null ? "idle" : age < 45 * 60 ? "ok" : age < 120 * 60 ? "warn" : "down";
  return (
    <Link href="/data-sources" title="Market-data pipeline: when the snapshot was last built. Open the public status page."
      className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line/80 bg-surface/60 px-2.5 text-[11px] text-muted transition hover:border-accent/50 hover:text-fg", className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", tone === "ok" && "bg-up animate-pulse-dot", tone === "warn" && "bg-warn", tone === "down" && "bg-down", tone === "idle" && "bg-subtle")} aria-hidden />
      <span className={cn("hidden", compactUntil === "min-[1600px]" ? "min-[1600px]:inline" : "sm:inline")}>Data feed</span>
      {failed ? <span>offline</span> : at ? <Ago ts={at} /> : <span>…</span>}
    </Link>
  );
}
