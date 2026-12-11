"use client";
import Link from "next/link";
import { memo } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";
import { fmtChange, fmtPct, fmtPrice, useMarketSubscription, useQuote } from "@/lib/market";
import { Ago, FlashNumber, StatusBadge } from "@/components/market/Status";
import { useSessions, SessionChip } from "@/components/market/Sessions";

const BOARD = ["NIFTY50", "SENSEX", "BANKNIFTY", "NIFTYFIN", "INDIAVIX", "USDINR", "GOLD", "BTCUSD"];
const NAMES: Record<string, string> = { NIFTY50: "NIFTY 50", SENSEX: "SENSEX", BANKNIFTY: "BANK NIFTY", NIFTYFIN: "FINNIFTY", INDIAVIX: "INDIA VIX", USDINR: "USD/INR", GOLD: "Gold", BTCUSD: "BTC/USD" };

const BoardRow = memo(function BoardRow({ id }: { id: string }) {
  const q = useQuote(id);
  const has = !!q && q.price !== null;
  const tone = !has ? "" : (q!.change ?? 0) > 0 ? "text-up" : (q!.change ?? 0) < 0 ? "text-down" : "text-muted";
  return (
    <tr className="border-t border-line first:border-t-0">
      <td className="py-2.5 pl-4 pr-2">
        <div className="text-[13px] font-medium text-fg">{q?.short ?? NAMES[id] ?? id}</div>
        <div className="truncate text-[11px] text-subtle sm:hidden">{q?.source ?? ""}</div>
      </td>
      <td className="px-2 py-2.5 text-right">
        {has ? <FlashNumber value={q!.price} text={fmtPrice(q!.price, q!.decimals)} className="text-[13px] font-medium" />
          : <span className="text-[12px] text-subtle">{q ? "Unavailable" : <span className="inline-block h-3.5 w-16 animate-pulse rounded-sm bg-raised align-middle" />}</span>}
      </td>
      <td className={cn("num hidden px-2 py-2.5 text-right text-[13px] md:table-cell", tone)}>{has ? fmtChange(q!.change, q!.decimals) : ""}</td>
      <td className={cn("num px-2 py-2.5 text-right text-[13px]", tone)}>{has ? fmtPct(q!.change_pct) : ""}</td>
      <td className="px-2 py-2.5">{q && <StatusBadge status={q.status} />}</td>
      <td className="hidden max-w-[220px] truncate py-2.5 pl-2 pr-4 text-[12px] text-subtle sm:table-cell" title={q?.source ?? undefined}>{q?.source ?? ""}</td>
    </tr>
  );
});

function MarketBoard() {
  useMarketSubscription(BOARD);
  const { data } = useSessions();
  const nifty = useQuote("NIFTY50");
  const ex = (data?.exchanges ?? []).filter((s) => ["NSE", "BSE", "NYSE", "LSE", "TSE", "HKEX", "CRYPTO"].includes(s.id));
  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <h2 className="text-[13px] font-semibold">Market board</h2>
        <div className="flex items-center gap-3 text-[12px] text-subtle">
          {nifty?.last_update ? <Ago ts={nifty.last_update} prefix="NIFTY updated " className="hidden sm:inline" /> : null}
          <Link href="/markets" className="inline-flex items-center gap-1 text-accent hover:underline">All markets <ArrowRight size={12} /></Link>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[340px] text-left">
          <thead>
            <tr className="border-b border-line text-[12px] text-subtle">
              <th className="py-2 pl-4 pr-2 font-normal">Instrument</th>
              <th className="px-2 py-2 text-right font-normal">Last</th>
              <th className="hidden px-2 py-2 text-right font-normal md:table-cell">Change</th>
              <th className="px-2 py-2 text-right font-normal">%</th>
              <th className="px-2 py-2 font-normal">Status</th>
              <th className="hidden py-2 pl-2 pr-4 font-normal sm:table-cell">Source</th>
            </tr>
          </thead>
          <tbody>{BOARD.map((id) => <BoardRow key={id} id={id} />)}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-2.5">
        <span className="mr-1 text-[12px] text-subtle">Sessions</span>
        {ex.length ? ex.map((s) => <SessionChip key={s.id} s={s} />) : Array.from({ length: 6 }).map((_, i) => <span key={i} className="h-5 w-20 animate-pulse rounded-[4px] bg-raised" />)}
      </div>
    </div>
  );
}

const FACTS: [string, string][] = [
  ["Indian markets", "NIFTY, SENSEX and all NIFTY 50 stocks, delayed, with the source and update time shown"],
  ["Crypto", "BTC, ETH, SOL and XRP streamed live from Coinbase, Kraken as fallback"],
  ["Backtesting", "Rules tested on real historical bars with Indian charges and slippage"],
  ["Paper trading", "Virtual money at delayed market prices; orders never reach a broker"],
  ["Live orders", "Locked pending SEBI review and broker approval. Angel One links read-only"],
];

export function Hero() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-12 pt-10 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-14 lg:pb-14 lg:pt-14">
        <div className="max-w-xl">
          <h1 className="text-[1.875rem] font-semibold leading-[1.15] tracking-[-0.022em] md:text-[2.375rem]">
            NSE, BSE and global markets, with the source on every price
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Follow Indian and world markets on delayed exchange data, then test trading rules on real historical bars and practise them with paper money. WaveAI answers questions about the same data.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/markets" className="btn-primary h-10 px-4">Open markets <ArrowRight size={15} /></Link>
            <Link href="/signup" className="btn-ghost h-10 px-4">Create a free account</Link>
          </div>
          <dl className="mt-8 border-t border-line text-[13px]">
            {FACTS.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="font-medium text-fg">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <MarketBoard />
      </div>
    </section>
  );
}
