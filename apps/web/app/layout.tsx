import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";
import { themeInitScript } from "@/lib/theme";
import { SITE_NAME, SITE_URL, TAGLINE } from "@/lib/site";

/* IBM Plex Sans (SIL Open Font License 1.1), self-hosted from @fontsource-variable. One family for the whole UI;
   its default figures are tabular, so prices line up in columns. Plex Mono is used only for code. */
const sans = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2", weight: "100 700", style: "normal" },
    { path: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic.woff2", weight: "100 700", style: "italic" },
  ],
  variable: "--font-sans", display: "swap", fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
});
const sansExt = localFont({
  src: [{ path: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-ext-wght-normal.woff2", weight: "100 700", style: "normal" }],
  variable: "--font-sans-ext", display: "swap", preload: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});
const mono = localFont({
  src: [{ path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-mono", display: "swap", preload: false, fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const DESCRIPTION = "NIFTY, SENSEX and all NIFTY 50 stocks with delayed prices and the source on every number, plus global indices, futures, forex and live crypto. Backtest rules on real historical bars, paper trade with Indian charges, and ask WaveAI about the data.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: `${SITE_NAME}: ${TAGLINE}`, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["NIFTY 50", "SENSEX", "stock market India", "market dashboard", "algorithmic trading", "backtesting", "paper trading", "crypto prices", "forex", "economic calendar"],
  openGraph: { type: "website", siteName: SITE_NAME, title: `${SITE_NAME}: ${TAGLINE}`, description: DESCRIPTION, url: `${SITE_URL}/`, locale: "en_IN", images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: `${SITE_NAME}: ${TAGLINE}` }] },
  twitter: { card: "summary_large_image", title: `${SITE_NAME}: ${TAGLINE}`, description: DESCRIPTION, images: [`${SITE_URL}/og.png`] },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icon.svg`, type: "image/svg+xml" }] },
};
export const viewport: Viewport = {
  themeColor: "#F8F9FB",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, slogan: TAGLINE, url: `${SITE_URL}/`, logo: `${SITE_URL}/icon.svg`,
      contactPoint: [{ "@type": "ContactPoint", telephone: "+91-90190-88160", contactType: "customer support", areaServed: "IN", availableLanguage: ["en"] }] },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, description: DESCRIPTION, publisher: { "@id": `${SITE_URL}/#org` }, inLanguage: "en-IN" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${sans.variable} ${sansExt.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <link rel="preconnect" href={(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/api\/v1\/?$/, "")} crossOrigin="" />
      </head>
      <body className="min-h-screen font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-bg">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
