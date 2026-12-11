import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        raised: v("raised"),
        line: v("line"),
        fg: v("fg"),
        muted: v("muted"),
        subtle: v("subtle"),
        accent: v("accent"),
        accent2: v("accent-2"),
        up: v("up"),
        down: v("down"),
        warn: v("warn"),
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["var(--font-display)", "Iowan Old Style", "Georgia", "serif"],
      },
      borderRadius: { xl: "14px", "2xl": "18px" },
      fontSize: { "display": ["clamp(2.9rem, 7vw, 6.2rem)", { lineHeight: "0.98", letterSpacing: "-0.02em" }] },
      boxShadow: {
        glass: "0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 20px 40px -24px rgb(0 0 0 / 0.5)",
        glow: "0 0 0 1px rgb(var(--accent) / 0.25), 0 10px 28px -14px rgb(var(--accent) / 0.55)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "pulse-dot": { "0%,100%": { opacity: "1", boxShadow: "0 0 0 0 rgb(var(--up) / 0.6)" }, "50%": { opacity: "0.7", boxShadow: "0 0 0 4px rgb(var(--up) / 0)" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        "border-spin": { to: { "--angle": "360deg" } },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        marquee: "marquee var(--marquee-duration, 60s) linear infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "fade-up": "fade-up .5s cubic-bezier(.22,1,.36,1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
