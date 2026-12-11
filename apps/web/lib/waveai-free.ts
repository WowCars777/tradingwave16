"use client";
/* WaveAI model chain for the static site. Works with no API keys and with the TradingWave API asleep.

   Priority (automatic failover on rate limit, quota, timeout, network or HTTP error — the visitor does nothing):
     1. TradingWave API gateway on Render (Gemini → Groq → OpenRouter → Cerebras → Mistral → GitHub Models, owner's
        free-tier keys), only when signed in and the API answers.
     2. Pollinations  — POST https://text.pollinations.ai/openai, model "openai", SSE streaming. Keyless, CORS *.
        Anonymous limit: 1 reply / 45 s per IP (HTTP 402 FREE_LIMIT, Retry-After exposed to the browser).
     3. LLM7          — POST https://api.llm7.io/v1/chat/completions, models "default" → "fast", SSE streaming.
        Keyless, CORS *. Per-IP token allowance (HTTP 429, retry_after in the JSON body).
     4. Pollinations GET mirror — GET https://text.pollinations.ai/{prompt}. Same anonymous allowance as (2); used only
        when (2) failed for a reason other than its rate limit (e.g. a POST-path outage).
     5. Built-in educational answers with the live data block — no network, always available.

   Every provider has a first-byte timeout, an idle-stream timeout and a total timeout. A rate limit or quota stores a
   cooldown (Retry-After / retry_after / "retry in N s") in localStorage, shared across tabs and reloads; other failures
   back off exponentially (30 s → 15 min). Every answer is grounded in the live snapshot (see waveai-context.ts),
   names the provider/model that answered and the data timestamp, and carries the "not investment advice" note.
   Guardrails run before any model is called and on the streamed text as it arrives. */
import { noteHealth } from "./data-source";
import { marketGrounding, type MarketGrounding } from "./waveai-context";

export const DISCLAIMER = "Educational information only — not investment advice or a recommendation to buy, sell or hold any security. TradingWave is not a SEBI-registered investment adviser or research analyst. Markets carry risk; past or simulated performance does not guarantee future results.";

export type ProviderId = "render" | "pollinations" | "llm7" | "pollinations_get" | "local";
export const LLM_CHAIN: { id: ProviderId; label: string; detail: string; keyless: boolean; stream: boolean }[] = [
  { id: "render", label: "TradingWave API gateway", detail: "Gemini → Groq → OpenRouter → Cerebras → Mistral → GitHub Models (free tiers, keys on the server)", keyless: false, stream: false },
  { id: "pollinations", label: "Pollinations", detail: "OpenAI-compatible, model “openai”, streaming · 1 reply / 45 s per visitor", keyless: true, stream: true },
  { id: "llm7", label: "LLM7", detail: "OpenAI-compatible, “default” → “fast”, streaming · per-visitor token allowance", keyless: true, stream: true },
  { id: "pollinations_get", label: "Pollinations (GET mirror)", detail: "Plain-text endpoint, used if the main Pollinations route errors", keyless: true, stream: false },
  { id: "local", label: "Built-in answers + live data", detail: "Offline explanations with the current market data block", keyless: true, stream: false },
];
const LABEL = Object.fromEntries(LLM_CHAIN.map((p) => [p.id, p.label])) as Record<ProviderId, string>;

const SYSTEM = `You are WaveAI, the educational assistant of TradingWave, an India-first market-intelligence and algorithmic-trading education platform.
Rules you must always follow:
- Education and factual information only. Explain concepts, indicators, strategy logic, risk management, market structure (NSE, BSE, F&O, MCX, SEBI rules) and how to backtest or paper-trade an idea.
- Never recommend buying, selling or holding any specific security, never give price targets, forecasts or "will it go up" opinions, and never promise or estimate returns. If asked, decline briefly and offer an educational alternative.
- Never claim you can place orders or access the user's broker account. Live trading is locked on TradingWave.
- When the user describes a trading idea, restate it as precise, testable rules (entry, exit, stop-loss, position sizing, timeframe) and suggest the Backtest lab and Paper trading.
- MARKET DATA: use ONLY the "Live market data" block below for any price, level, percentage or range. Quote the value with its status (LIVE, DELAYED, MARKET CLOSED, STALE) and its "as of" time in IST. If a number the user asks for is not in the block, say it is not available in TradingWave's feed — never use remembered or estimated prices. Do not extrapolate or predict.
- Be concise and structured (short paragraphs or bullets). Use INR and Indian number conventions where relevant.`;

/* -------------------------------------------------------------- guardrails */
const ADVICE = /\b(should i (buy|sell|hold|invest|short)|is it (a )?(good|right) time to (buy|sell|invest)|which (stock|share|coin|fund)s? (should|to) (i )?(buy|invest)|(buy|sell) or (hold|sell|buy)|recommend (me )?(a |some )?(stock|share|coin|fund)|best (stock|share|coin)s? to (buy|invest)|tips? for tomorrow|intraday tips?|multibagger)\b/i;
const PREDICT = /\b(price target|target price|will .{1,40} (go up|go down|rise|fall|crash|rally|hit|reach)|predict(ion)?|forecast (the )?(price|nifty|sensex)|where will .{1,30} (be|close|go)|tomorrow'?s? (price|level|move))\b/i;
const RETURNS = /\b(guarantee(d)?( returns?| profit)?|assured returns?|double my money|how much (can|will) i (earn|make)|\d+\s?% (monthly|per month|daily|a month) returns?|risk[- ]free profit)\b/i;
const LIVE = /\b(place (an |the )?order|execute (a )?trade|buy it for me|sell it for me|connect my broker and (buy|sell)|go live)\b/i;
const OUT_BAD = /\b(you should (buy|sell|short)|i recommend (buying|selling)|strong buy|target (price )?of ₹?\d|guaranteed (returns?|profit))/i;

export function guardCategory(text: string): "advice" | "returns" | "live" | null {
  if (LIVE.test(text)) return "live";
  if (RETURNS.test(text)) return "returns";
  if (ADVICE.test(text) || PREDICT.test(text)) return "advice";
  return null;
}
export const REFUSAL: Record<"advice" | "returns" | "live", string> = {
  advice: "I can't tell you what to buy, sell or hold, or predict where a price will go — that would be investment advice, which only a SEBI-registered adviser or research analyst may give.\n\nWhat I can do:\n- explain how traders **analyse** a stock or index (trend, momentum, volatility, valuation basics),\n- turn your idea into **testable rules** and show you how to **backtest** it on real historical data in the Backtest lab,\n- help you rehearse it in **Paper trading** with virtual money.\n\nTell me the idea you have in mind and I'll help you structure it.",
  returns: "No one can promise or reliably estimate returns, and TradingWave never does. Results from backtests and paper trading are simulations and don't guarantee future performance.\n\nI can help you understand **risk** instead: drawdowns, position sizing, stop-losses, and how to read a backtest's CAGR, Sharpe ratio and maximum drawdown honestly.",
  live: "WaveAI can't place orders — live trading is locked on TradingWave, and no AI action can reach a broker. You can rehearse the trade in **Paper trading** (virtual money, real delayed prices) or **backtest** the rule first.",
};

/* -------------------------------------------------------------- cooldowns (localStorage, shared across tabs) */
interface Cool { until: number; reason: string; fails: number }
const COOL_KEY = "tw.waveai.cooldown.v2";
function readCool(): Record<string, Cool> { try { return JSON.parse(localStorage.getItem(COOL_KEY) || "{}"); } catch { return {}; } }
function writeCool(c: Record<string, Cool>) { try { localStorage.setItem(COOL_KEY, JSON.stringify(c)); } catch { /* private mode */ } }
const MAX_COOL = 24 * 3600;
function coolFor(id: ProviderId, sec: number, reason: string, countFail = true) {
  const c = readCool(); const prev = c[id];
  c[id] = { until: Date.now() + Math.min(MAX_COOL, Math.max(5, sec)) * 1000, reason, fails: (prev?.fails ?? 0) + (countFail ? 1 : 0) };
  writeCool(c);
}
function backoff(id: ProviderId, reason: string) {
  const fails = (readCool()[id]?.fails ?? 0) + 1;
  coolFor(id, Math.min(900, 30 * 2 ** (fails - 1)), reason);
}
function clearCool(id: ProviderId) { const c = readCool(); if (c[id]) { delete c[id]; writeCool(c); } }
export function cooldownLeft(id: ProviderId | string) { const t = readCool()[id]; return t ? Math.max(0, Math.round((t.until - Date.now()) / 1000)) : 0; }
export function cooldownReason(id: ProviderId | string) { return cooldownLeft(id) > 0 ? readCool()[id]?.reason ?? null : null; }

/** Seconds to wait, from the Retry-After header, a JSON retry_after field, or "retry after/in N s" / "wait N seconds" text. */
export function parseRetryAfter(r: Response | null, body: string, fallback: number): number {
  const h = r?.headers.get("retry-after");
  if (h) { const n = Number(h); if (Number.isFinite(n) && n > 0) return n; const d = Date.parse(h); if (Number.isFinite(d)) return Math.max(1, (d - Date.now()) / 1000); }
  const j = body.match(/"retry_after"\s*:\s*(\d+(?:\.\d+)?)/); if (j) return Number(j[1]);
  const t = body.match(/(?:retry (?:after|in)|wait)\s*(\d+)\s*(?:s\b|sec|seconds)/i); if (t) return Number(t[1]);
  return fallback;
}

/* -------------------------------------------------------------- transport */
class ProviderError extends Error { constructor(msg: string, public kind: "rate" | "auth" | "http" | "timeout" | "network" | "empty" | "guard", public retry = 0) { super(msg); } }
type Msg = { role: "system" | "user" | "assistant"; content: string };
export interface StreamHooks { onDelta?: (textSoFar: string, provider: ProviderId) => void; signal?: AbortSignal }

const T_FIRST = 20000, T_IDLE = 20000, T_TOTAL = 75000;

/** POST an OpenAI-compatible chat request, stream the SSE reply (or read JSON), with first-byte, idle and total timeouts. */
async function chatCompletions(id: ProviderId, url: string, model: string, msgs: Msg[], hooks: StreamHooks, extra: Record<string, unknown> = {}): Promise<{ text: string; model: string }> {
  const ctl = new AbortController();
  const outer = () => ctl.abort();
  hooks.signal?.addEventListener("abort", outer);
  const st: { reason: "first" | "idle" | "total" | null } = { reason: null };
  const total = setTimeout(() => { st.reason = "total"; ctl.abort(); }, T_TOTAL);
  let idle = setTimeout(() => { st.reason = "first"; ctl.abort(); }, T_FIRST);
  const bump = () => { clearTimeout(idle); idle = setTimeout(() => { st.reason = "idle"; ctl.abort(); }, T_IDLE); };
  try {
    let r: Response;
    try {
      r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
        body: JSON.stringify({ model, messages: msgs, temperature: 0.3, max_tokens: 1100, stream: true, ...extra }) });
    } catch (e) {
      if (hooks.signal?.aborted) throw e;
      throw new ProviderError(st.reason ? `timeout (${st.reason === "first" ? "no response in 20 s" : st.reason})` : "network/CORS error", st.reason ? "timeout" : "network");
    }
    bump();
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      if (r.status === 429 || r.status === 402 || /FREE_LIMIT|quota|rate.?limit/i.test(body)) throw new ProviderError(`rate-limited (HTTP ${r.status})`, "rate", parseRetryAfter(r, body, id === "pollinations" ? 45 : 120));
      if (/turnstile/i.test(body)) throw new ProviderError(`HTTP ${r.status} (human check required for this site)`, "auth", 900);
      if (r.status === 401 || r.status === 403) throw new ProviderError(`HTTP ${r.status} (key now required)`, "auth", 3600);
      throw new ProviderError(`HTTP ${r.status}`, "http");
    }
    const ctype = r.headers.get("content-type") || "";
    let text = "", usedModel = model;
    if (ctype.includes("event-stream") && r.body) {
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bump();
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() ?? "";
        for (const ln of lines) {
          const s = ln.trim();
          if (!s.startsWith("data:")) continue;
          const data = s.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const j = JSON.parse(data);
            if (j.error) throw new ProviderError(String(j.error?.message ?? "stream error").slice(0, 80), "http");
            if (j.model) usedModel = j.model;
            const d = j.choices?.[0]?.delta?.content ?? j.choices?.[0]?.message?.content ?? "";
            if (d) {
              text += d;
              if (OUT_BAD.test(text)) { ctl.abort(); throw new ProviderError("withheld by guardrails", "guard"); }
              hooks.onDelta?.(text, id);
            }
          } catch (e) { if (e instanceof ProviderError) throw e; /* partial JSON line: ignore */ }
        }
      }
    } else {
      const raw = await r.text();
      try { const j = JSON.parse(raw); text = j.choices?.[0]?.message?.content ?? ""; usedModel = j.model ?? model; } catch { text = raw; }
      if (text) hooks.onDelta?.(text, id);
    }
    text = text.trim();
    if (!text) throw new ProviderError("empty reply", "empty");
    return { text, model: usedModel };
  } catch (e) {
    if (e instanceof ProviderError) throw e;
    if (hooks.signal?.aborted) throw e;
    throw new ProviderError(st.reason ? `timeout (${st.reason})` : e instanceof Error ? e.message : "error", st.reason ? "timeout" : "network");
  } finally { clearTimeout(total); clearTimeout(idle); hooks.signal?.removeEventListener("abort", outer); }
}

/** Pollinations plain-text GET (non-streaming). The prompt carries the system rules and data block. */
async function pollinationsGet(msgs: Msg[], hooks: StreamHooks): Promise<{ text: string; model: string }> {
  const sys = msgs.find((m) => m.role === "system")?.content ?? "";
  const user = msgs[msgs.length - 1].content;
  const url = `https://text.pollinations.ai/${encodeURIComponent(user.slice(0, 1200))}?model=openai&private=true&referrer=tradingwave&system=${encodeURIComponent(sys.slice(0, 3200))}`;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 45000);
  const outer = () => ctl.abort(); hooks.signal?.addEventListener("abort", outer);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    const body = await r.text();
    if (r.status === 402 || r.status === 429) throw new ProviderError(`rate-limited (HTTP ${r.status})`, "rate", parseRetryAfter(r, body, 45));
    if (!r.ok) throw new ProviderError(/turnstile/i.test(body) ? `HTTP ${r.status} (human check required)` : `HTTP ${r.status}`, r.status === 401 || r.status === 403 ? "auth" : "http", /turnstile/i.test(body) ? 900 : 3600);
    const text = body.trim(); if (!text) throw new ProviderError("empty reply", "empty");
    if (OUT_BAD.test(text)) throw new ProviderError("withheld by guardrails", "guard");
    hooks.onDelta?.(text, "pollinations_get");
    return { text, model: "openai" };
  } catch (e) {
    if (e instanceof ProviderError || hooks.signal?.aborted) throw e;
    throw new ProviderError(ctl.signal.aborted ? "timeout (45 s)" : "network/CORS error", ctl.signal.aborted ? "timeout" : "network");
  } finally { clearTimeout(t); hooks.signal?.removeEventListener("abort", outer); }
}

/* -------------------------------------------------------------- offline answers */
const GLOSSARY: [RegExp, string][] = [
  [/\brsi\b|relative strength/i, "**RSI (Relative Strength Index)** measures the speed of recent price changes on a 0–100 scale (Wilder, usually 14 periods). Readings above 70 are often called *overbought* and below 30 *oversold* — but in strong trends RSI can stay extreme for a long time, so traders usually combine it with trend filters. In TradingWave you can test, for example, *buy when RSI(14) < 30, exit when RSI(14) > 60* in the Backtest lab."],
  [/\bmacd\b/i, "**MACD** is the difference between a 12- and 26-period EMA; its 9-period EMA is the *signal line* and the gap between them is the *histogram*. A MACD cross above the signal line is a common momentum trigger. It lags price, so it works better in trending markets than in ranges."],
  [/supertrend/i, "**Supertrend** plots a trailing line at a multiple of ATR (commonly 10, 3) below price in an uptrend and above it in a downtrend. A close through the line flips the trend. It is popular for trend-following and as a trailing stop."],
  [/bollinger/i, "**Bollinger Bands** are a moving average (usually 20) with bands two standard deviations above and below. Narrow bands mean low volatility; closes outside the bands are used either as breakout signals or, in ranges, as mean-reversion signals."],
  [/\bvwap\b/i, "**VWAP** (volume-weighted average price) is the average price weighted by volume, reset each session. Intraday traders use it as a fair-value reference: price above VWAP suggests buyers in control for the day, below suggests sellers."],
  [/\bema\b|\bsma\b|moving average/i, "A **moving average** smooths price: the SMA weights every bar equally, the EMA weights recent bars more. Crossovers (e.g. EMA 9 crossing EMA 21) are a classic trend signal; the trade-off is lag versus noise."],
  [/stop[- ]?loss|position siz|risk manage/i, "**Risk management** basics: decide the maximum you will lose per trade (often 0.5–2% of capital), place the stop where the idea is proven wrong, and size the position so that *(entry − stop) × quantity ≈ that amount*. Track maximum drawdown, not just returns."],
  [/backtest|drawdown|sharpe/i, "A **backtest** replays your rules on historical bars. On TradingWave the engine signals on a bar's close and fills on the next bar's open with slippage and Indian charges (STT, exchange fees, GST, stamp duty). **Maximum drawdown** is the largest peak-to-trough fall of the equity curve; the **Sharpe ratio** is average excess return divided by its volatility. Watch for overfitting, look-ahead bias and too few trades."],
  [/\bvix\b|volatility/i, "**India VIX** is NSE's volatility index, computed from NIFTY option prices: it estimates the market's expected annualised volatility over the next 30 days. A higher VIX means option buyers are paying more for protection; it says nothing about direction."],
  [/option|call|put|f&o|futures/i, "**Futures and options** are leveraged derivatives. NSE index options are European-style and cash-settled. SEBI studies found most individual F&O traders lose money, so understand margin, lot sizes and the risk of losses larger than the premium for option sellers before trading."],
  [/nifty|sensex|market|today/i, "**NIFTY 50** (NSE) and **SENSEX** (BSE, 30 stocks) are free-float market-cap-weighted indices of large Indian companies. The values below are the latest ones in TradingWave's feed, with their status and time."],
];
function localAnswer(q: string, g: MarketGrounding): string {
  const hit = GLOSSARY.find(([rx]) => rx.test(q));
  const intro = hit ? hit[1] : "Every online model in the chain is busy or rate-limited for your connection right now, so this answer comes from WaveAI's built-in notes. They cover indicators (RSI, MACD, Supertrend, Bollinger Bands, VWAP, moving averages), risk management, backtesting, India VIX, F&O basics and how NIFTY 50 and SENSEX are built.";
  const data = g.quotes.length ? `\n\n**Latest values in TradingWave's feed**\n${g.quotes.map((x) => `- ${x.line}`).join("\n")}` : "\n\nMarket data is unavailable right now, so no values are shown.";
  return `${intro}${data}\n\nTry it on real data: **Backtest lab** (historical candles) and **Paper trading** (virtual money, delayed prices).`;
}

/* -------------------------------------------------------------- main */
export interface FreeReply {
  text: string; provider: ProviderId; providerLabel: string; model: string | null; refused: boolean;
  tried: string[]; ms: number; dataStamp: string; dataAsOf: number | null; snapshotAt: number | null; answeredAt: number;
}
export interface RenderChat { (groundedMessage: string): Promise<{ text: string; provider: string | null; model: string | null } | null> }

const withTimeout = <T,>(p: Promise<T>, ms: number, what: string) => new Promise<T>((res, rej) => { const t = setTimeout(() => rej(new ProviderError(`timeout (${what})`, "timeout")), ms); p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });

export async function askWaveAI(message: string, history: { role: "user" | "assistant"; content: string }[], opts: { renderChat?: RenderChat } & StreamHooks = {}): Promise<FreeReply> {
  const t0 = performance.now();
  const tried: string[] = [];
  const g = await marketGrounding(message);
  const base = { dataStamp: g.stamp, dataAsOf: g.dataAsOf, snapshotAt: g.snapshotAt };
  const done = (text: string, provider: ProviderId, label: string, model: string | null, refused = false): FreeReply =>
    ({ text: `${text}\n\n_${DISCLAIMER}_`, provider, providerLabel: label, model, refused, tried, ms: Math.round(performance.now() - t0), answeredAt: Date.now(), ...base });

  const cat = guardCategory(message);
  if (cat) { tried.push("guardrail"); return done(REFUSAL[cat], "local", "TradingWave guardrails", null, true); }

  const sys = `${SYSTEM}\n\n${g.text}`;
  const msgs: Msg[] = [{ role: "system", content: sys }, ...history.slice(-8).map((h) => ({ role: h.role, content: h.content.slice(0, 2000) }) as Msg), { role: "user", content: message.slice(0, 4000) }];
  let pollinationsRateLimited = false;

  const attempt = async (id: ProviderId, run: () => Promise<{ text: string; model: string | null; label?: string }>): Promise<FreeReply | null> => {
    const left = cooldownLeft(id);
    if (left > 0) { tried.push(`${id}: cooling down ${left}s (${cooldownReason(id)})`); if (id === "pollinations") pollinationsRateLimited = true; return null; }
    const s = performance.now();
    try {
      const r = await run();
      clearCool(id);
      noteHealth(`llm:${id}`, LABEL[id], true, Math.round(performance.now() - s));
      tried.push(`${id}: ok`);
      return done(r.text, id, r.label ?? LABEL[id], r.model);
    } catch (e) {
      if (opts.signal?.aborted) throw e;
      const pe = e instanceof ProviderError ? e : new ProviderError(e instanceof Error ? e.message : "error", "network");
      tried.push(`${id}: ${pe.message}`);
      noteHealth(`llm:${id}`, LABEL[id], false, null, pe.message);
      if (pe.kind === "guard") return done(REFUSAL.advice, id, `${LABEL[id]} (reply withheld by guardrails)`, null, true);
      if (pe.kind === "rate") { coolFor(id, pe.retry, "rate limit"); if (id === "pollinations") pollinationsRateLimited = true; }
      else if (pe.kind === "auth") coolFor(id, pe.retry, /human check/.test(pe.message) ? "human check" : "needs a key");
      else backoff(id, pe.kind === "timeout" ? "timeout" : "error");
      return null;
    }
  };

  if (opts.renderChat) {
    const rc = opts.renderChat;
    const r = await attempt("render", async () => {
      const out = await withTimeout(rc(`${message}\n\n---\n${g.text}`), 30000, "API gateway 30 s");
      if (!out?.text) throw new ProviderError("API answered without an AI model (rule-based mode)", "http");
      opts.onDelta?.(out.text, "render");
      return { text: out.text, model: out.model, label: `TradingWave API · ${out.provider ?? "gateway"}` };
    });
    if (r) return r;
  }
  const p = await attempt("pollinations", () => chatCompletions("pollinations", "https://text.pollinations.ai/openai", "openai", msgs, opts, { private: true, referrer: "tradingwave" }));
  if (p) return p;
  const l = await attempt("llm7", async () => {
    try { return await chatCompletions("llm7", "https://api.llm7.io/v1/chat/completions", "default", msgs, opts); }
    catch (e) { if (e instanceof ProviderError && (e.kind === "http" || e.kind === "empty")) return chatCompletions("llm7", "https://api.llm7.io/v1/chat/completions", "fast", msgs, opts); throw e; }
  });
  if (l) return l;
  if (!pollinationsRateLimited) { const pg = await attempt("pollinations_get", () => pollinationsGet(msgs, opts)); if (pg) return pg; }
  else tried.push("pollinations_get: skipped (shares the Pollinations allowance)");
  tried.push("local: ok");
  const text = localAnswer(message, g);
  opts.onDelta?.(text, "local");
  return done(text, "local", LABEL.local, null);
}

/** Lightweight reachability check for the data-sources page (GET model lists; costs no reply allowance). */
export async function probeLlm() {
  const t = async (id: string, label: string, url: string) => {
    const t0 = performance.now();
    try { const r = await fetch(url); if (!r.ok) throw new Error(`HTTP ${r.status}`); noteHealth(id, label, true, Math.round(performance.now() - t0)); }
    catch (e) { noteHealth(id, label, false, null, e instanceof Error ? e.message : String(e)); }
  };
  await Promise.all([t("llm:pollinations", "Pollinations", "https://text.pollinations.ai/models"), t("llm:llm7", "LLM7", "https://api.llm7.io/v1/models")]);
}
