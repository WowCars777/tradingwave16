import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHero, PageShell } from "@/components/site/PageShell";
import { FEATURES, feature } from "@/lib/features";

export function generateStaticParams() { return FEATURES.map((f) => ({ slug: f.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = feature((await params).slug);
  return f ? { title: f.title, description: f.lead, alternates: { canonical: `/platform/${f.slug}/` }, openGraph: { title: `${f.title} · TradingWave`, description: f.lead } } : {};
}

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const f = feature((await params).slug);
  if (!f) notFound();
  const others = FEATURES.filter((x) => x.slug !== f.slug);
  return (
    <PageShell>
      <PageHero eyebrow={`Platform · ${f.eyebrow}`} title={f.title} sub={f.lead}>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/signup" className="btn-primary h-10 px-4">Create a free account <ArrowRight size={15} /></Link>
          <Link href={`/login?next=${encodeURIComponent(f.appHref)}`} className="btn-ghost h-10 px-4">{f.appLabel}</Link>
          <span className="text-[13px] text-subtle">Status: {f.status}</span>
        </div>
      </PageHero>
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="text-lg font-semibold">What works today</h2>
          <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
            {f.shipped.map((s) => (
              <li key={s.t} className="px-4 py-3.5">
                <h3 className="font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ul>
          {f.planned && (
            <div className="mt-6 rounded-md border border-dashed border-line p-4">
              <h2 className="text-sm font-semibold">Planned</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">{f.planned.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          )}
        </div>
        <aside className="space-y-5">
          <div className="card-premium p-5">
            <h2 className="text-sm font-semibold">How it works</h2>
            <ol className="mt-4 space-y-4">
              {f.steps.map((s, i) => (
                <li key={s} className="flex gap-3"><span className="num w-5 shrink-0 pt-px text-sm text-subtle">{i + 1}</span><span className="text-sm">{s}</span></li>
              ))}
            </ol>
          </div>
          {f.note && <p className="rounded-md border border-warn/40 p-4 text-xs leading-relaxed text-muted">{f.note}</p>}
          <Link href="/platform" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> Platform overview</Link>
        </aside>
      </section>
      <section className="border-t border-line py-10">
        <div className="mx-auto max-w-[1440px] px-5 md:px-8">
          <h2 className="text-sm font-semibold">Other tools</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {others.map((o) => <Link key={o.slug} href={`/platform/${o.slug}`} className="card-premium hoverable flex items-center justify-between gap-2 p-3.5 text-sm font-medium">{o.title}<ArrowRight size={14} className="shrink-0 text-subtle" /></Link>)}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
