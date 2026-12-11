"use client";
/* Live-data grounding for WaveAI. Picks the instruments a question is about (indices, commodities, FX, crypto and every
   NIFTY 50 stock by symbol, name or common alias), always adds NIFTY 50, SENSEX and India VIX, and renders them as a
   factual block with value, change, range, status (LIVE / DELAYED / MARKET CLOSED / STALE), as-of time and source.
   Live crypto WebSocket ticks already in the page's quote store win over the snapshot. Nothing is estimated. */
import { loadSnapshot, peekQuote, quoteFromRaw, STATUS_LABEL, type QuoteItem } from "./market";

const DEFAULT_IDS = ["NIFTY50", "SENSEX", "INDIAVIX"];
const MAX_IDS = 12;

/** Lower-case phrase → instrument id. Matched on word boundaries. */
const ALIASES: [string, string][] = [
  ["nifty 50", "NIFTY50"], ["nifty50", "NIFTY50"], ["nifty", "NIFTY50"], ["bank nifty", "BANKNIFTY"], ["banknifty", "BANKNIFTY"], ["nifty bank", "BANKNIFTY"],
  ["finnifty", "NIFTYFIN"], ["fin nifty", "NIFTYFIN"], ["nifty financial", "NIFTYFIN"], ["sensex", "SENSEX"], ["india vix", "INDIAVIX"], ["vix", "INDIAVIX"],
  ["nifty it", "NIFTYIT"], ["midcap", "NIFTYMIDCAP"], ["s&p 500", "SPX"], ["s&p", "SPX"], ["sp500", "SPX"], ["nasdaq 100", "NDX"], ["nasdaq", "IXIC"],
  ["dow", "DJI"], ["dow jones", "DJI"], ["ftse", "FTSE"], ["dax", "DAX"], ["cac", "CAC"], ["stoxx", "STOXX600"], ["nikkei", "N225"], ["hang seng", "HSI"],
  ["shanghai", "SSEC"], ["kospi", "KOSPI"], ["gold", "GOLD"], ["silver", "SILVER"], ["crude", "WTI"], ["oil", "WTI"], ["wti", "WTI"], ["brent", "BRENT"],
  ["natural gas", "NATGAS"], ["copper", "COPPER"], ["rupee", "USDINR"], ["usd/inr", "USDINR"], ["usdinr", "USDINR"], ["dollar", "USDINR"], ["euro", "EURUSD"],
  ["eur/usd", "EURUSD"], ["pound", "GBPUSD"], ["yen", "USDJPY"], ["bitcoin", "BTCUSD"], ["btc", "BTCUSD"], ["ethereum", "ETHUSD"], ["eth", "ETHUSD"],
  ["solana", "SOLUSD"], ["xrp", "XRPUSD"], ["ripple", "XRPUSD"],
  ["infosys", "NSE:INFY"], ["sbi", "NSE:SBIN"], ["state bank", "NSE:SBIN"], ["airtel", "NSE:BHARTIARTL"], ["l&t", "NSE:LT"], ["larsen", "NSE:LT"],
  ["mahindra", "NSE:M&M"], ["m&m", "NSE:M&M"], ["hul", "NSE:HINDUNILVR"], ["hindustan unilever", "NSE:HINDUNILVR"], ["reliance", "NSE:RELIANCE"],
  ["hdfc bank", "NSE:HDFCBANK"], ["icici", "NSE:ICICIBANK"], ["kotak", "NSE:KOTAKBANK"], ["axis bank", "NSE:AXISBANK"], ["maruti", "NSE:MARUTI"],
  ["tata steel", "NSE:TATASTEEL"], ["tata motors", "NSE:TMPV"], ["zomato", "NSE:ETERNAL"], ["eternal", "NSE:ETERNAL"], ["bajaj finance", "NSE:BAJFINANCE"],
  ["sun pharma", "NSE:SUNPHARMA"], ["asian paints", "NSE:ASIANPAINT"], ["titan", "NSE:TITAN"], ["wipro", "NSE:WIPRO"], ["indigo", "NSE:INDIGO"], ["itc", "NSE:ITC"], ["tcs", "NSE:TCS"], ["hcl", "NSE:HCLTECH"], ["ntpc", "NSE:NTPC"], ["ongc", "NSE:ONGC"],
];
const MARKET_WIDE = /\b(market|markets|today|moved?|movers?|gainers?|losers?|rally|sell-?off|session|close[ds]?)\b/i;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (phrase: string, flags = "i") => new RegExp(`(^|[^A-Za-z0-9&])${esc(phrase)}(?=$|[^A-Za-z0-9&])`, flags);
const clean = (n: string) => n.toLowerCase().replace(/\b(ltd|limited|the|india|of|and)\b\.?/g, "").replace(/[^a-z0-9& ]/g, " ").replace(/\s+/g, " ").trim();

export interface GroundedQuote { id: string; name: string; status: string; line: string; asOf: number | null }
export interface MarketGrounding { text: string; quotes: GroundedQuote[]; snapshotAt: number | null; dataAsOf: number | null; stamp: string }

const istFmt = (ts: number) => new Date(ts * 1000).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const num = (v: number, d: number) => v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Which instrument ids does the question mention? Defaults first, then mentions in order of appearance. */
export function pickIds(question: string, available: string[]): string[] {
  const have = new Set(available);
  const hits: { id: string; at: number }[] = [];
  const add = (id: string, at: number) => { if (have.has(id) && !hits.some((h) => h.id === id)) hits.push({ id, at }); };
  for (const [phrase, id] of [...ALIASES].sort((a, b) => b[0].length - a[0].length)) {
    const m = question.match(word(phrase));
    if (m && m.index !== undefined) add(id, m.index);
  }
  for (const id of available.filter((x) => x.startsWith("NSE:"))) {
    const sym = id.slice(4);
    // short symbols (LT, ITC, BEL, TCS, BSE) only in capitals, so "lt" in a sentence doesn't match
    const m = question.match(word(sym, sym.length <= 4 ? "" : "i"));
    if (m && m.index !== undefined) add(id, m.index);
  }
  hits.sort((a, b) => a.at - b.at);
  return [...new Set([...DEFAULT_IDS.filter((d) => have.has(d)), ...hits.map((h) => h.id)])].slice(0, MAX_IDS);
}

/** Name matches need the snapshot's names, so they run separately. */
function nameHits(question: string, quotes: QuoteItem[]): string[] {
  const q = ` ${clean(question)} `;
  return quotes.filter((x) => x.group === "india_stock").filter((x) => { const n = clean(x.name); return n.length >= 5 && q.includes(` ${n} `); }).map((x) => x.id);
}

function line(q: QuoteItem): string {
  const d = q.decimals ?? 2;
  const parts = [`${q.name} (${q.id})`];
  if (q.price === null) return `${parts[0]}: no value from any source right now (OFFLINE).`;
  parts.push(`${num(q.price, d)} ${q.kind === "index" ? "points" : q.currency}`);
  if (q.change_pct !== null) parts.push(`${q.change_pct >= 0 ? "+" : ""}${q.change_pct.toFixed(2)}% ${q.change_basis ?? "vs previous close"}`);
  if (q.low !== null && q.high !== null) parts.push(`day range ${num(q.low, d)}–${num(q.high, d)}`);
  parts.push(`status ${STATUS_LABEL[q.status] ?? q.status}`);
  const ts = q.as_of ?? q.last_update ?? q.fetched_at;
  if (ts) parts.push(`as of ${istFmt(ts)} IST`);
  if (q.source) parts.push(`source ${q.source}`);
  return parts.join("; ");
}

/** Build the grounding block for one question. Never throws: on failure the block says the data is unavailable. */
export async function marketGrounding(question: string): Promise<MarketGrounding> {
  let snap;
  try { snap = await loadSnapshot(); } catch {
    return { text: "Live market data: unavailable right now (every data mirror failed). Do not quote any price, level or percentage.", quotes: [], snapshotAt: null, dataAsOf: null, stamp: "market data unavailable" };
  }
  const all = Object.values(snap.quotes).map(quoteFromRaw);
  const ids = pickIds(question, Object.keys(snap.quotes));
  for (const id of nameHits(question, all)) if (!ids.includes(id) && ids.length < MAX_IDS) ids.push(id);
  const chosen = ids.map((id) => {
    const live = peekQuote(id);
    const base = all.find((x) => x.id === id)!;
    return live && live.status === "live" && (live.as_of ?? 0) >= (base.as_of ?? 0) ? live : base;
  }).filter(Boolean);
  const out: string[] = chosen.map(line);
  if (MARKET_WIDE.test(question)) {
    const st = all.filter((x) => x.group === "india_stock" && x.change_pct !== null).sort((a, b) => (b.change_pct ?? 0) - (a.change_pct ?? 0));
    if (st.length >= 6) {
      const f = (x: QuoteItem) => `${x.short} ${x.change_pct! >= 0 ? "+" : ""}${x.change_pct!.toFixed(2)}%`;
      out.push(`NIFTY 50 constituents, largest gains: ${st.slice(0, 3).map(f).join(", ")}; largest declines: ${st.slice(-3).reverse().map(f).join(", ")} (each vs its previous close).`);
      const adv = st.filter((x) => (x.change_pct ?? 0) > 0).length, dec = st.filter((x) => (x.change_pct ?? 0) < 0).length;
      out.push(`Breadth across ${st.length} NIFTY 50 stocks: ${adv} advanced, ${dec} declined.`);
    }
  }
  const asOfs = chosen.map((q) => q.as_of ?? q.last_update ?? 0).filter(Boolean) as number[];
  const dataAsOf = asOfs.length ? Math.max(...asOfs) : null;
  const head = `Live market data from TradingWave's feed (snapshot built ${istFmt(snap.generated_at)} IST; current time ${istFmt(Date.now() / 1000)} IST). Non-crypto values are exchange data delayed at the source; MARKET CLOSED means the value is the last print of the session.`;
  const nifty = chosen.find((q) => q.id === "NIFTY50");
  const stamp = `snapshot ${istFmt(snap.generated_at)} IST${nifty ? ` · NIFTY 50 ${STATUS_LABEL[nifty.status] ?? nifty.status}` : ""}`;
  return {
    text: `${head}\n${out.map((l) => `- ${l}`).join("\n")}`,
    quotes: chosen.map((q) => ({ id: q.id, name: q.name, status: q.status, line: line(q), asOf: q.as_of ?? q.last_update ?? null })),
    snapshotAt: snap.generated_at, dataAsOf, stamp,
  };
}
