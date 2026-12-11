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
        sans: ["var(--font-sans)", "var(--font-sans-ext)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        display: ["var(--font-sans)", "var(--font-sans-ext)", "system-ui", "sans-serif"],
      },
      borderRadius: { lg: "6px", xl: "6px", "2xl": "8px", "3xl": "8px" },
      fontSize: { "display": ["clamp(1.9rem, 3.2vw, 2.6rem)", { lineHeight: "1.15", letterSpacing: "-0.02em" }] },
      boxShadow: {
        glass: "0 8px 24px -12px rgb(var(--shadow) / 0.25)",
        glow: "none",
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
