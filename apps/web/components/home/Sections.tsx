"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ARTICLES } from "@/lib/learn";
import { fmtPct, STATE_LABEL, useMarketFetch, type MoversResponse, type NewsResponse } from "@/lib/market";
import { useSessions } from "@/components/market/Sessions";
import { StatusBadge } from "@/components/market/Status";
import { SectionHead } from "./Kinetic";


export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return <section id={id} className={`relative scroll-mt-20 border-t border-line py-12 md:py-16 ${className}`}><div className="mx-auto max-w-[1440px] px-5 md:px-8">{children}</div></section>;
}

/* ---------------------------------------------------------------- Insights */
function FactCards() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const losers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=losers&limit=1", 120000);
  const news = useMarketFetch<NewsResponse>("/news?tags=economy&limit=1", 600000);
  const sess = useSessions();
  const open = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular" && s.state === "open");
  const total = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular").length;
  const g = movers.data?.rows[0], l = losers.data?.rows[0], n = news.data?.items[0];
  const facts = [
    { k: "Exchanges open now", v: sess.data ? `${open.length} of ${total}` : null, d: sess.data ? (open.map((s) => s.id).join(", ") || "None of the tracked exchanges is in its regular session") : null, s: "Exchange published hours" },
    { k: "Top NIFTY 50 gainer", v: g ? `${g.symbol} ${fmtPct(g.change_pct)}` : movers.data ? "—" : null, d: movers.data ? (g ? `${g.name} · vs previous close` : movers.data.note) : null, s: movers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Top NIFTY 50 decliner", v: l ? `${l.symbol} ${fmtPct(l.change_pct)}` : losers.data ? "—" : null, d: losers.data ? (l ? `${l.name} · vs previous close` : losers.data.note) : null, s: losers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Latest economy headline", v: n ? n.source : null, d: n ? n.title : null, s: n ? new Date(n.published_at * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }) + " IST" : "Publisher RSS", href: n?.url },
  ];
  return (
    <div className="grid sm:grid-cols-2 [&>*]:border-line max-sm:divide-y sm:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(odd)]:border-r">
      {facts.map((f) => (
        <div key={f.k} className="p-4">
          <div className="text-[13px] text-subtle">{f.k}</div>
          <div className="num mt-1.5 min-h-[1.75rem] text-lg font-semibold">{f.v ?? <span className="inline-block h-5 w-32 animate-pulse rounded-sm bg-raised" />}</div>
          <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-muted">{f.href ? <a href={f.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">{f.d}</a> : f.d}</p>
          <div className="mt-2 text-[11px] text-subtle">Source: {f.s}</div>
        </div>
      ))}
    </div>
  );
}

export function Insights() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const picks = ["backtesting-pitfalls", "options-basics", "position-sizing", "reading-rsi"].map((s) => ARTICLES.find((a) => a.slug === s)!);
  return (
    <Section id="insights">
      <SectionHead eyebrow="Facts and education" title="What the data says today, and how to read it"
        sub="Facts on the left are computed from the same feeds as the board above. The articles explain concepts. We do not publish buy or sell calls."
        action={<Link href="/learn" className="btn-ghost h-9 shrink-0">All articles <ArrowRight size={14} /></Link>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-md border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold">Today in the data</h3>
            {movers.data ? <StatusBadge status={movers.data.status} /> : null}
          </div>
          <FactCards />
        </div>
        <div className="flex flex-col gap-6">
          <div className="rounded-md border border-line bg-surface">
            <div className="border-b border-line px-4 py-2.5"><h3 className="text-[13px] font-semibold">Learning articles</h3></div>
            <ul className="divide-y divide-line">
              {picks.map((a) => (
                <li key={a.slug}>
                  <Link href={`/learn/${a.slug}`} className="group flex items-baseline justify-between gap-4 px-4 py-3 hover:bg-raised">
                    <span className="font-medium leading-snug group-hover:text-accent">{a.title}</span>
                    <span className="shrink-0 text-[12px] text-subtle">{a.category} · {a.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-dashed border-line px-4 py-3.5">
            <h3 className="text-[13px] font-semibold">Research and recommendations</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">TradingWave does not publish buy or sell calls, price targets or daily outlooks. If research appears here, it will come from SEBI-registered research analysts and carry their registration details.</p>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Platform intro */
const TOOLS: { href: string; name: string; what: string; status: string }[] = [
  { href: "/platform/strategy-builder", name: "Strategy builder", what: "Entry and exit rules as blocks, plain English or JSON. Each save is a new version that a validator checks before it can run.", status: "Available" },
  { href: "/platform/ai-strategy", name: "WaveAI drafts", what: "Describe an idea; WaveAI writes the rules, lists its assumptions and waits for you to confirm. It cannot place orders.", status: "Available" },
  { href: "/platform/backtesting", name: "Backtesting", what: "Replays a strategy version bar by bar on real historical data, with brokerage, STT, GST, stamp duty and slippage. Same inputs, same result.", status: "Available" },
  { href: "/platform/paper-trading", name: "Paper trading", what: "Run a strategy in a virtual account at delayed market prices and track orders, positions and P&L. Nothing is sent to a broker.", status: "Available" },
  { href: "/platform/brokers", name: "Broker link", what: "Connect Angel One SmartAPI to view funds, positions, holdings and order history next to your strategies.", status: "Read-only" },
  { href: "/platform/risk-management", name: "Risk controls", what: "Stops, targets and trailing exits in every strategy, risk-based sizing, TOTP sign-in and a hash-chained audit log.", status: "Available" },
];

export function PlatformIntro() {
  return (
    <Section id="platform">
      <SectionHead eyebrow="Platform" title="Write a rule, test it, then practise it"
        sub="The tools behind the market pages. Live order placement stays switched off until the SEBI retail-algo review, exchange approval and broker empanelment are complete."
        action={<Link href="/platform" className="btn-ghost h-9 shrink-0">Platform overview <ArrowRight size={14} /></Link>} />
      <div className="mt-8 overflow-hidden rounded-md border border-line bg-surface">
        <ul className="divide-y divide-line">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="group grid gap-1 px-4 py-3.5 hover:bg-raised md:grid-cols-[13rem_1fr_7rem_1rem] md:items-baseline md:gap-6">
                <span className="font-medium group-hover:text-accent">{t.name}</span>
                <span className="text-sm leading-relaxed text-muted">{t.what}</span>
                <span className="text-[12px] text-subtle md:text-right">{t.status}</span>
                <ArrowRight size={14} className="hidden self-center text-subtle group-hover:text-accent md:block" />
              </Link>
            </li>
          ))}
          <li className="grid gap-1 px-4 py-3.5 md:grid-cols-[13rem_1fr_7rem_1rem] md:items-baseline md:gap-6">
            <span className="font-medium">Live order placement</span>
            <span className="text-sm leading-relaxed text-muted">No API route places orders today. It will be enabled only after regulatory and broker approval.</span>
            <span className="text-[12px] text-warn md:text-right">Locked</span>
            <span />
          </li>
        </ul>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- How it is built */
const WHY: [string, string][] = [
  ["Data with provenance", "A scheduled pipeline fetches each instrument through a chain of free sources and records which one answered. Every price shows its source, status and update time."],
  ["Reproducible tests", "Backtests store their inputs and a result hash, and indicators are tested to use only bars up to their own. Indian charge schedules are versioned."],
  ["Account security", "TOTP two-factor sign-in, role-based access, broker credentials encrypted with AES-256-GCM, and an append-only audit log."],
];

export function WhyTradingWave() {
  return (
    <Section id="why">
      <SectionHead eyebrow="How it is built" title="Checks you can verify" />
      <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
        {WHY.map(([t, d]) => (
          <div key={t} className="bg-surface p-5">
            <h3 className="text-[15px] font-semibold">{t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-subtle">Backtests and paper trading are simulations and do not guarantee future results. <Link href="/data-sources" className="text-accent hover:underline">See every data source and its current status</Link>.</p>
    </Section>
  );
}

/* ---------------------------------------------------------------- CTA */
export function FinalCta() {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.015em]">Start with a free account</h2>
          <p className="mt-1 text-sm text-muted">Market pages, the backtest lab, paper trading and WaveAI. No card required; two-factor sign-in available.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link href="/signup" className="btn-primary h-10 px-4">Create a free account <ArrowRight size={15} /></Link>
          <Link href="/pricing" className="btn-ghost h-10 px-4">See pricing</Link>
        </div>
      </div>
    </section>
  );
}

export { STATE_LABEL };
