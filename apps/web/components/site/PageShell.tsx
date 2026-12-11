import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (<><SiteHeader /><main id="main">{children}</main><SiteFooter /></>);
}

/** Page title block: section name as a quiet breadcrumb, one plain headline, one paragraph of what the page shows. */
export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-10 md:px-8 md:pb-10 md:pt-12">
        <div className="text-[13px] text-subtle">{eyebrow}</div>
        <h1 className="mt-2 max-w-4xl text-[1.875rem] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[2.25rem]">{title}</h1>
        {sub && <p className="mt-3 max-w-3xl text-[0.9375rem] leading-relaxed text-muted md:text-base">{sub}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}

export function Block({ eyebrow, title, sub, children, id }: { eyebrow?: string; title: string; sub?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-line py-10 md:py-14">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        {eyebrow && <div className="text-[13px] text-subtle">{eyebrow}</div>}
        <h2 className="mt-1 text-xl font-semibold tracking-[-0.015em] md:text-[1.5rem]">{title}</h2>
        {sub && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted md:text-[0.9375rem]">{sub}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}
