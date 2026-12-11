"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { Hero } from "@/components/home/Hero";
import { SectionHead } from "@/components/home/Kinetic";
import { FinalCta, Insights, PlatformIntro, Section, WhyTradingWave } from "@/components/home/Sections";
import { MarketTicker, TickerLegend } from "@/components/market/Ticker";
import { MarketsInMotion } from "@/components/market/MarketsInMotion";
import { GlobalOverview } from "@/components/market/Overview";
import { MoversScanner } from "@/components/market/Movers";
import { NewsGrid } from "@/components/market/News";
import { EconomicCalendar } from "@/components/market/EconomicCalendar";
import { ConnectionNotice } from "@/components/market/Status";
import { Lazy } from "@/components/site/Lazy";

export function HomePage() {
  const [chartId, setChartId] = useState<string | undefined>(undefined);
  const [chartKey, setChartKey] = useState(0);
  const openChart = (id: string) => {
    setChartId(id); setChartKey((k) => k + 1);
    document.getElementById("markets-in-motion")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <>
      <SiteHeader />
      <main id="main">
        <MarketTicker />
        <Hero />
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 md:px-8"><TickerLegend /><ConnectionNotice className="!py-1.5" /></div>

        <Section id="markets-in-motion">
          <SectionHead eyebrow="Chart" title="Candles for any instrument on the board"
            sub="NIFTY 50, SENSEX, every NIFTY 50 stock, global indices, futures, FX and crypto, from the source named under the chart. Add volume, EMA, SMA, VWAP, Bollinger Bands, Supertrend, RSI or MACD." />
          <div className="mt-6"><MarketsInMotion key={chartKey} defaultId={chartId} /></div>
        </Section>

        <Section id="overview">
          <SectionHead eyebrow="Overview" title="Indices, currencies and crypto by region"
            sub="Exchange sessions are shown in local time. Select an instrument to load it in the chart above."
            action={<Link href="/markets" className="btn-ghost h-9 shrink-0">Markets dashboard <ArrowRight size={14} /></Link>} />
          <div className="mt-6"><Lazy minHeight={900}><GlobalOverview onPick={openChart} /></Lazy></div>
        </Section>

        <Section id="movers">
          <SectionHead eyebrow="Movers" title="NIFTY 50 gainers, losers and most active" sub="Computed from delayed quotes for the 50 constituents; crypto movers from live exchange data. Select a symbol to chart it." />
          <div className="mt-6"><Lazy minHeight={520}><MoversScanner onPick={openChart} /></Lazy></div>
        </Section>

        <Section id="news">
          <SectionHead eyebrow="News" title="Headlines from Indian business publishers" sub="Economic Times, Mint, Business Standard, BusinessLine and Google News, deduplicated. Each headline links to the publisher; we do not republish articles."
            action={<Link href="/news" className="btn-ghost h-9 shrink-0">All news <ArrowRight size={14} /></Link>} />
          <div className="mt-6"><Lazy minHeight={600}><NewsGrid limit={6} /></Lazy></div>
        </Section>

        <Section id="calendar">
          <SectionHead eyebrow="Economic calendar" title="Rate decisions and data releases this week" sub="Central-bank decisions, inflation, GDP, jobs and PMI with previous, forecast and actual values. Times in IST."
            action={<Link href="/calendar" className="btn-ghost h-9 shrink-0">Full calendar <ArrowRight size={14} /></Link>} />
          <div className="mt-6"><Lazy minHeight={420}><EconomicCalendar compact /></Lazy></div>
        </Section>

        <Lazy minHeight={700}><Insights /></Lazy>
        <PlatformIntro />
        <WhyTradingWave />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
