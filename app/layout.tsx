import type { Metadata } from "next";
import { Newsreader, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import GopherBuddy from "./components/GopherBuddy";
import GoatCounter from "./components/GoatCounter";
import { GOATCOUNTER_CODE } from "@/lib/goatcounter";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shiv — To Infinity And Beyond",
  description:
    "CS student building software. Open to SWE and AI/ML internships.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${hanken.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
        {GOATCOUNTER_CODE && (
          // Must run before count.js: we count views ourselves (see GoatCounter.tsx).
          <Script
            id="goatcounter-settings"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{ __html: "window.goatcounter = { no_onload: true };" }}
          />
        )}
        {children}
        <GopherBuddy />
        <GoatCounter />
        <Analytics />
      </body>
    </html>
  );
}
