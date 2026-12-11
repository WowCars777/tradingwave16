import { cn } from "@/lib/format";

const EASE = [0.22, 1, 0.36, 1] as const;

export const reveal = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.4, ease: EASE },
} as const;

/** Section heading: quiet label, plain headline, optional one-paragraph description and a link on the right. */
export function SectionHead({ eyebrow, title, sub, align = "left", action }: { eyebrow: string; title: string; sub?: string; align?: "left" | "center"; action?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", align === "center" && "md:flex-col md:items-start")}>
      <div className="max-w-3xl">
        <div className="text-[13px] text-subtle">{eyebrow}</div>
        <h2 className="mt-1 text-[1.375rem] font-semibold leading-tight tracking-[-0.015em] md:text-[1.625rem]">{title}</h2>
        {sub && <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
