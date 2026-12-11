"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketsInMotion } from "@/components/market/MarketsInMotion";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { PricingPlans } from "@/components/marketing/PricingPlans";

type Stage = { k: string; t: string; state: "available" | "read-only" | "planned" };
const flow: Stage[] = [
  { k: "Create", t: "Write rules as blocks, in plain English or as JSON. All three produce the same versioned strategy.", state: "available" },
  { k: "Backtest", t: "Replay the strategy bar by bar with Indian charges, slippage and session times.", state: "available" },
  { k: "Analyse", t: "CAGR, Sharpe, Sortino, drawdown, expectancy and the full trade ledger.", state: "available" },
  { k: "Paper trade", t: "Virtual capital, bar-by-bar fills, positions and P&L.", state: "available" },
  { k: "Connect a broker", t: "Angel One SmartAPI, read-only: funds, positions, holdings and order history.", state: "read-only" },
  { k: "Deploy", t: "Exchange-tagged algos with pre-trade risk checks, after regulatory approval.", state: "planned" },
  { k: "Monitor", t: "Audit trail today; live order management and kill switch arrive with live execution.", state: "planned" },
  { k: "Iterate", t: "Change parameters, compare versions and re-validate.", state: "available" },
];

const modules: [string, string, string][] = [
  ["Strategy builder", "Condition blocks with AND/OR groups, stop-loss, target, trailing stop and partial booking. Compiles to a versioned DSL.", "/platform/strategy-builder"],
  ["WaveAI drafts", "Describe an idea; WaveAI drafts the rules, lists what is missing and waits for you to confirm. It cannot place a trade.", "/platform/ai-strategy"],
  ["Backtesting", "Reproducible runs with a result hash. STT, GST and stamp-duty schedules for intraday, delivery and F&O.", "/platform/backtesting"],
  ["Paper trading", "Run a strategy version with virtual capital before any money is at risk.", "/platform/paper-trading"],
  ["Terminal", "Watchlists and candlestick charts for NIFTY, SENSEX, all NIFTY 50 stocks, global indices, futures, FX and live crypto.", "/app/terminal"],
  ["Risk and audit", "Per-strategy exits and sizing, TOTP two-factor, role-based access and a hash-chained audit log.", "/platform/risk-management"],
];

const markets: [string, string][] = [
  ["NSE equity", "India"], ["NSE F&O", "India"], ["BSE", "India"], ["MCX commodities", "India"], ["Currency derivatives", "India, permitted ETCD pairs"],
  ["US equities", "Later"], ["Europe and Asia", "Later"], ["Crypto and FX", "Per jurisdiction"],
];

const STATE: Record<Stage["state"], { label: string; cls: string }> = {
  available: { label: "Available", cls: "text-muted" },
  "read-only": { label: "Read-only", cls: "text-muted" },
  planned: { label: "After approval", cls: "text-warn" },
};

function Head({ label, title, sub, action }: { label: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <div className="text-[13px] text-subtle">{label}</div>
        <h2 className="mt-1 text-[1.375rem] font-semibold tracking-[-0.015em] md:text-[1.625rem]">{title}</h2>
        {sub && <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function PlatformOverview() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-[1440px] items-start gap-10 px-5 pb-12 pt-10 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-14">
            <div className="max-w-xl">
              <div className="text-[13px] text-subtle">Platform</div>
              <h1 className="mt-2 text-[1.875rem] font-semibold leading-[1.15] tracking-[-0.022em] md:text-[2.375rem]">Build a rule, backtest it on Indian charges, then paper trade it</h1>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Strategies are written visually, in plain English or in JSON, and saved as versions. Each version can be backtested and run in a paper account. Broker execution stays off until regulation allows it.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/signup" className="btn-primary h-10 px-4">Create a free account <ArrowRight size={15} /></Link>
                <Link href="/app/backtest" className="btn-ghost h-10 px-4">Try the backtest lab</Link>
              </div>
              <dl className="mt-8 border-t border-line text-[13px]">
                {[["Stages", "8, from create to iterate"], ["Backtest results", "SHA-256 hash on every run"], ["Live orders", "Locked until regulatory approval"]].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-line py-2.5"><dt className="font-medium">{k}</dt><dd className="text-muted">{v}</dd></div>
                ))}
              </dl>
            </div>
            <MarketsInMotion defaultId="BTCUSD" height={360} />
          </div>
        </section>

        <section id="flow" className="scroll-mt-20 border-b border-line py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <Head label="Workflow" title="Every strategy goes through the same stages"
              sub="Nothing reaches a broker without being backtested and run in paper trading first." />
            <ol className="mt-8 overflow-hidden rounded-md border border-line bg-surface">
              {flow.map((s, i) => (
                <li key={s.k} className="grid gap-1 border-t border-line px-4 py-3 first:border-t-0 md:grid-cols-[2.5rem_12rem_1fr_8rem] md:items-baseline md:gap-4">
                  <span className="num text-[13px] text-subtle">{i + 1}</span>
                  <span className="font-medium">{s.k}</span>
                  <span className="text-sm text-muted">{s.t}</span>
                  <span className={`text-[12px] md:text-right ${STATE[s.state].cls}`}>{STATE[s.state].label}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="modules" className="scroll-mt-20 border-b border-line py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <Head label="Modules" title="What is in the platform" />
            <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {modules.map(([t, d, href]) => (
                <Link key={t} href={href} className="group bg-surface p-5 hover:bg-raised">
                  <h3 className="font-semibold group-hover:text-accent">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-subtle">Indicators: EMA, SMA, RSI, MACD, Bollinger Bands, ATR, VWAP, Supertrend and more. Strategy DSL v1 is versioned JSON, so every backtest traces to the exact rules it ran. WaveAI output is not investment advice.</p>
          </div>
        </section>

        <section id="markets" className="scroll-mt-20 border-b border-line py-12 md:py-16">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-5 md:px-8 lg:grid-cols-[1fr_1.3fr]">
            <Head label="Markets" title="Indian markets first"
              sub="Jurisdiction, currency, trading calendar, charges and eligibility are configured per market. New markets are added after legal review." />
            <table className="w-full self-start overflow-hidden rounded-md border border-line bg-surface text-sm">
              <thead><tr className="border-b border-line text-left text-[12px] text-subtle"><th className="px-4 py-2 font-normal">Market</th><th className="px-4 py-2 font-normal">Coverage</th></tr></thead>
              <tbody>
                {markets.map(([n, s]) => (
                  <tr key={n} className="border-t border-line first:border-t-0"><td className="px-4 py-2.5 font-medium">{n}</td><td className="px-4 py-2.5 text-muted">{s}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-b border-line py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <Head label="Pricing" title="Free to start" sub="Prices in rupees before 18% GST. Pro and Elite include a 14-day free trial."
              action={<Link href="/pricing" className="btn-ghost h-9 shrink-0">Full pricing <ArrowRight size={14} /></Link>} />
            <div className="mt-8"><PricingPlans compact /></div>
          </div>
        </section>

        <section id="compliance" className="scroll-mt-20 py-12">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <div className="flex flex-col gap-4 rounded-md border border-warn/40 p-5 md:flex-row md:items-center md:p-6">
              <div className="flex-1">
                <h2 className="text-base font-semibold">Live trading is subject to SEBI regulations and broker approval</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Broker order placement and live deployment stay disabled until legal and compliance review under the SEBI retail algo framework, exchange procedures,
                  RBI/FEMA, FIU-IND and DPDP is complete. Backtests and paper trading are simulations and do not guarantee future results. WaveAI output is not investment advice.
                </p>
              </div>
              <Link href="/legal/regulatory" className="btn-ghost shrink-0">Regulatory disclosures</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
