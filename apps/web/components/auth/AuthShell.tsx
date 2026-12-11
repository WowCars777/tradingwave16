"use client";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ApiBanner } from "@/components/ApiBanner";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ApiBanner />
      <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col px-6 py-6 md:px-12">
          <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
          <main id="main" className="flex flex-1 items-center justify-center py-10">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-sm">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
              <div className="mt-8">{children}</div>
              {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
            </motion.div>
          </main>
          <p className="text-xs text-subtle">Live trading is subject to SEBI regulations and broker approval.</p>
        </div>
        <aside className="relative hidden overflow-hidden border-l border-line bg-surface lg:block">
          <div className="relative flex h-full flex-col justify-end p-12">
            <blockquote className="max-w-md">
              <p className="text-xl font-semibold leading-snug tracking-[-0.015em]">What you get with an account</p>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                <li>Save strategies as versions and backtest them on real historical bars</li>
                <li>Run them in a paper account with Indian charges</li>
                <li>Link Angel One read-only to see funds, positions and holdings</li>
                <li>Two-factor sign-in with any TOTP authenticator app</li>
              </ul>
              <footer className="mt-6 text-xs text-subtle">Live order placement is locked pending SEBI review and broker approval.</footer>
            </blockquote>
          </div>
        </aside>
      </div>
    </div>
  );
}
