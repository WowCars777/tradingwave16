"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Bot, Clock3, Cpu, Database, Info, Loader2, ShieldCheck, Square, Trash2, User } from "lucide-react";
import { cn } from "@/lib/format";
import { api, onApiStatus } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtPct, fmtPrice, useMarketSubscription, useQuote } from "@/lib/market";
import { askWaveAI, cooldownLeft, cooldownReason, DISCLAIMER, LLM_CHAIN, type FreeReply, type ProviderId } from "@/lib/waveai-free";
import { Ago, StatusBadge } from "@/components/market/Status";
import { Markdown } from "./Markdown";

type Msg = { id: number; role: "user" | "assistant"; text: string; meta?: FreeReply; streaming?: boolean; via?: ProviderId };
const KEY = "tw.waveai.free.v2";
const STARTERS = [
  "Where did NIFTY 50, SENSEX and India VIX close today? Quote the feed's values and times.",
  "Explain RSI and how traders use it, in simple terms",
  "Turn this into testable rules: buy NIFTY when the 20 EMA crosses above the 50 EMA, exit on the reverse cross",
  "How do I read a backtest's maximum drawdown and Sharpe ratio?",
  "What are the risks of trading index options as a beginner?",
];
const GROUND = ["NIFTY50", "SENSEX", "INDIAVIX", "BTCUSD"];
const LIVE_CRYPTO = ["BTCUSD", "ETHUSD", "SOLUSD", "XRPUSD"];

function GroundRow({ id }: { id: string }) {
  const q = useQuote(id);
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <div className="truncate text-[12.5px] font-medium text-fg">{q?.short ?? id}</div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-subtle">{q ? <StatusBadge status={q.status} className="!px-1.5 !py-0 !text-[9px]" /> : null}{q?.last_update ? <Ago ts={q.last_update} /> : null}</div>
      </div>
      <div className="text-right">
        {q && q.price !== null ? <>
          <div className="num text-[12.5px] text-fg">{fmtPrice(q.price, q.decimals)}</div>
          <div className={cn("num text-[10.5px]", (q.change_pct ?? 0) >= 0 ? "text-up" : "text-down")}>{fmtPct(q.change_pct)}</div>
        </> : <span className="inline-block h-3.5 w-14 animate-pulse rounded bg-raised" />}
      </div>
    </li>
  );
}

/** WaveAI on the static site: free model chain with automatic failover, live-data grounding and guardrails. */
export function FreeWaveAI({ note }: { note?: string }) {
  useMarketSubscription([...new Set([...GROUND, ...LIVE_CRYPTO])]);
  const { status } = useAuth();
  const [apiDown, setApiDown] = useState(false);
  useEffect(() => onApiStatus(setApiDown), []);
  const renderAvailable = status === "authed" && !apiDown;

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [, tick] = useState(0);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { try { setMsgs((JSON.parse(sessionStorage.getItem(KEY) || "[]") as Msg[]).filter((m) => !m.streaming)); } catch { /* ignore */ } }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.filter((m) => !m.streaming).slice(-30))); } catch { /* ignore */ } const el = scroller.current; if (msgs.length && el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [msgs]);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t); }, []);

  const send = useCallback(async (text: string) => {
    const m = text.trim(); if (!m || busy) return;
    const history = msgs.filter((x) => !x.streaming).map((x) => ({ role: x.role, content: x.text.replace(`_${DISCLAIMER}_`, "").trim() }));
    const aid = Date.now() + 1;
    setMsgs((s) => [...s, { id: Date.now(), role: "user", text: m }, { id: aid, role: "assistant", text: "", streaming: true }]);
    setInput(""); setBusy(true);
    const ctl = new AbortController(); abort.current = ctl;
    const renderChat = renderAvailable ? async (grounded: string) => {
      const t = await api.ai.chat({ agent: "research", message: grounded, history });
      return t.llm_used && t.reply ? { text: t.reply, provider: t.provider, model: t.model } : null;
    } : undefined;
    try {
      const r = await askWaveAI(m, history, {
        renderChat, signal: ctl.signal,
        onDelta: (soFar, via) => setMsgs((s) => s.map((x) => (x.id === aid ? { ...x, text: soFar, via } : x))),
      });
      setMsgs((s) => s.map((x) => (x.id === aid ? { ...x, text: r.text, meta: r, streaming: false } : x)));
    } catch {
      setMsgs((s) => s.map((x) => (x.id === aid ? { ...x, text: x.text ? `${x.text}\n\n_(stopped)_` : "_Stopped._", streaming: false } : x)));
    } finally { setBusy(false); abort.current = null; }
  }, [busy, msgs, renderAvailable]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="card-premium flex h-[min(80vh,860px)] min-h-[520px] flex-col overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line/60 px-4 py-3">
          <span className="grid h-7 w-7 place-items-center rounded-lg border border-accent/40 bg-accent/10 text-accent"><Bot size={14} /></span>
          <span className="text-sm font-semibold tracking-tight">WaveAI</span>
          <span className="chip !border-accent/30 !text-accent"><Cpu size={11} /> Free model chain · automatic failover</span>
          <span className="chip"><Database size={11} /> Grounded in live data</span>
          {msgs.length > 0 && !busy && <button onClick={() => setMsgs([])} className="ml-auto inline-flex items-center gap-1 text-xs text-subtle hover:text-fg"><Trash2 size={12} /> Clear</button>}
        </div>
        <div ref={scroller} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 md:p-5" aria-live="polite">
          {!msgs.length && (
            <div className="mx-auto max-w-xl py-6 text-center">
              <h2 className="font-display text-[1.9rem] leading-tight tracking-[-0.01em]">Learn markets. Structure ideas. Test them.</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">Ask about indicators, risk, F&amp;O basics or today&apos;s moves. Every answer is grounded in TradingWave&apos;s live feed with its status and time, names the model that answered — and never tells you what to buy or sell.</p>
              <div className="mt-6 grid gap-2 text-left">{STARTERS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-xl border border-line/70 bg-bg/40 px-3.5 py-2.5 text-sm text-muted transition hover:border-accent/50 hover:text-fg">{s}</button>)}</div>
            </div>
          )}
          {msgs.map((m) => (
            <div key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg border", m.role === "user" ? "border-line bg-raised" : "border-accent/40 bg-accent/10 text-accent")}>{m.role === "user" ? <User size={14} /> : <Bot size={14} />}</span>
              <div className={cn("min-w-0 max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed", m.role === "user" ? "bg-accent/[0.12] text-fg" : "border border-line/60 bg-bg/40")}>
                {m.role === "assistant" ? (m.text ? <Markdown text={m.text.replace(`\n\n_${DISCLAIMER}_`, "")} /> : <span className="inline-flex items-center gap-2 text-xs text-muted"><Loader2 size={13} className="animate-spin" /> Reading the live feed and asking the first available model…</span>) : <p className="whitespace-pre-wrap">{m.text}</p>}
                {m.streaming && m.text && <span className="mt-1 inline-flex items-center gap-1.5 text-[10.5px] text-subtle"><Loader2 size={11} className="animate-spin" /> streaming from {LLM_CHAIN.find((p) => p.id === m.via)?.label ?? "model"}…</span>}
                {m.meta && <div className="mt-3 space-y-1.5 border-t border-line/50 pt-2.5 text-[10.5px] text-subtle">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded-full border px-2 py-0.5 font-medium", m.meta.refused ? "border-warn/40 text-warn" : "border-accent/40 text-accent")}>Answered by {m.meta.providerLabel}{m.meta.model ? ` · ${m.meta.model}` : ""}</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5"><Database size={10} /> Data: {m.meta.dataStamp}</span>
                    <span className="num">{(m.meta.ms / 1000).toFixed(1)} s</span>
                  </div>
                  <p className="leading-relaxed">{DISCLAIMER}</p>
                  <details className="group"><summary className="cursor-pointer select-none hover:text-fg">Failover path</summary><div className="num mt-1 break-words">{m.meta.tried.join(" → ")}</div></details>
                </div>}
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-line/60 p-3">
          <div className="flex items-end gap-2">
            <label htmlFor="wa-in" className="sr-only">Message WaveAI</label>
            <textarea id="wa-in" rows={2} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder="Ask about a concept, today's market, or describe a strategy idea…" className="input min-h-[44px] flex-1 resize-none py-2.5" maxLength={4000} />
            {busy
              ? <button type="button" onClick={() => abort.current?.abort()} className="btn-ghost h-11 w-11 !p-0" aria-label="Stop"><Square size={14} /></button>
              : <button disabled={!input.trim()} className="btn-primary h-11 w-11 !p-0" aria-label="Send"><ArrowUp size={16} /></button>}
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-subtle">{DISCLAIMER}</p>
        </form>
      </div>
      <aside className="space-y-3 text-[12px]">
        <div className="card-premium p-4">
          <div className="mb-1 flex items-center gap-1.5 font-semibold"><Database size={13} className="text-accent" /> Grounding data</div>
          <p className="text-[11px] text-subtle">Injected into every prompt, with symbols you mention added.</p>
          <ul className="mt-1 divide-y divide-line/50">{GROUND.map((id) => <GroundRow key={id} id={id} />)}</ul>
        </div>
        <div className="card-premium p-4">
          <div className="mb-2 flex items-center gap-1.5 font-semibold"><Cpu size={13} className="text-accent" /> Model chain</div>
          <ol className="space-y-2 text-muted">{LLM_CHAIN.map((p, i) => {
            const left = cooldownLeft(p.id);
            const off = p.id === "render" && !renderAvailable;
            return (
              <li key={p.id} className="flex gap-2">
                <span className="num mt-0.5 text-subtle">{i + 1}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-1.5 text-fg">{p.label}
                    {off ? <span className="chip !py-0 !text-[9.5px]">sign in</span> : left > 0 ? <span className="chip !border-warn/40 !py-0 !text-[9.5px] !text-warn"><Clock3 size={9} /> {cooldownReason(p.id)} · {left}s</span> : <span className="chip !border-up/40 !py-0 !text-[9.5px] !text-up">ready</span>}
                  </span>
                  <span className="block text-[11px] text-subtle">{p.detail}</span>
                </span>
              </li>
            );
          })}</ol>
          {note && <p className="mt-3 text-[11px] text-subtle">{note}</p>}
        </div>
        <div className="card-premium p-4">
          <div className="mb-2 flex items-center gap-1.5 font-semibold"><ShieldCheck size={13} className="text-accent" /> Guardrails</div>
          <ul className="space-y-1.5 text-muted">
            <li>Education only — no buy/sell/hold calls, price targets or predictions</li>
            <li>No return promises; simulated results are labelled as such</li>
            <li>Cannot place orders — live trading is locked</li>
            <li>Replies that break these rules are withheld, even mid-stream</li>
          </ul>
        </div>
        <div className="card-premium p-4 text-muted"><Info size={13} className="mb-1 text-accent" />Test what you learn: <Link href="/app/backtest" className="text-accent hover:underline">Backtest lab</Link> on real history, then <Link href="/app/paper" className="text-accent hover:underline">Paper trading</Link> with virtual money.</div>
      </aside>
    </div>
  );
}

