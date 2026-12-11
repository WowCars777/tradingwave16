import {
  BarChart3, Bitcoin, Blocks, BookOpen, CalendarDays, CandlestickChart, Coins, FlaskConical, Gem, Globe2, Layers, LineChart, Newspaper,
  MessageSquareText, PlugZap, ShieldCheck, Wallet,
} from "lucide-react";

export const MARKET_LINKS = [
  { href: "/markets", label: "Markets overview", desc: "Indian and global indices, sessions, movers", icon: BarChart3 },
  { href: "/stocks", label: "Stocks", desc: "All NIFTY 50 stocks, gainers & losers", icon: LineChart },
  { href: "/derivatives", label: "Derivatives", desc: "Underlyings, India VIX, F&O basics", icon: Layers },
  { href: "/commodities", label: "Commodities", desc: "Gold, silver, crude, gas, copper futures", icon: Gem },
  { href: "/global-markets", label: "Global markets", desc: "US, Europe, Asia-Pacific indices", icon: Globe2 },
  { href: "/crypto", label: "Crypto", desc: "Live BTC, ETH, SOL, XRP", icon: Bitcoin },
  { href: "/forex", label: "Forex", desc: "USD/INR and major pairs", icon: Coins },
  { href: "/calendar", label: "Economic calendar", desc: "Fed, ECB, CPI, jobs, PMI this week", icon: CalendarDays },
  { href: "/data-sources", label: "Data sources & status", desc: "Every provider, its chain and live health", icon: ShieldCheck },
];

export const PLATFORM_LINKS = [
  { href: "/platform/strategy-builder", label: "Strategy builder", desc: "Rules as blocks, plain English or JSON", icon: Blocks },
  { href: "/platform/ai-strategy", label: "WaveAI drafts", desc: "WaveAI drafts rules you approve", icon: MessageSquareText },
  { href: "/platform/backtesting", label: "Backtesting", desc: "Real historical bars, Indian charges", icon: FlaskConical },
  { href: "/platform/paper-trading", label: "Paper trading", desc: "Virtual money at delayed prices", icon: Wallet },
  { href: "/platform/brokers", label: "Broker link", desc: "Angel One, read-only", icon: PlugZap },
  { href: "/platform/risk-management", label: "Risk controls", desc: "Exits, risk sizing, two-factor, audit log", icon: ShieldCheck },
];

export const PRIMARY_NAV: { href: string; label: string; menu?: "markets" | "platform"; wide?: boolean }[] = [
  { href: "/", label: "Home" },
  { href: "/markets", label: "Markets", menu: "markets" },
  { href: "/stocks", label: "Stocks", wide: true },
  { href: "/derivatives", label: "Derivatives", wide: true },
  { href: "/commodities", label: "Commodities", wide: true },
  { href: "/global-markets", label: "Global", wide: true },
  { href: "/crypto", label: "Crypto", wide: true },
  { href: "/forex", label: "Forex", wide: true },
  { href: "/news", label: "News" },
  { href: "/platform", label: "Platform", menu: "platform" },
  { href: "/about", label: "About" },
];

export const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Company", links: [["About TradingWave", "/about"], ["Contact", "/contact"], ["Careers", "/careers"], ["Blog", "/blog"]] },
  { title: "Markets", links: [["Indian stocks", "/stocks"], ["Global markets", "/global-markets"], ["Forex", "/forex"], ["Crypto", "/crypto"], ["Commodities", "/commodities"]] },
  { title: "Platform", links: [["Backtest lab (free)", "/app/backtest"], ["Paper trading (free)", "/app/paper"], ["WaveAI (free)", "/app/waveai"], ["Strategy builder", "/platform/strategy-builder"], ["Broker link", "/platform/brokers"], ["Pricing", "/pricing"]] },
  { title: "Resources", links: [["Learn", "/learn"], ["News", "/news"], ["Economic calendar", "/calendar"], ["Data sources and status", "/data-sources"], ["API documentation", "/developers"], ["FAQ", "/faq"]] },
  { title: "Legal", links: [["Terms", "/legal/terms"], ["Privacy", "/legal/privacy"], ["Risk disclosure", "/legal/risk-disclosure"], ["Regulatory disclosures", "/legal/regulatory"], ["Cookies", "/legal/cookies"]] },
];

export const Icons = { BookOpen, Newspaper, CandlestickChart };
