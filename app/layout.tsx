import type { Metadata, Viewport } from "next";
import { Newsreader, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import Background from "./components/Background";
import Dock from "./components/Dock";
import GoatCounter from "./components/GoatCounter";
import { GOATCOUNTER_CODE } from "@/lib/goatcounter";
import { SITE } from "@/lib/site";
import { PROJECTS } from "@/lib/projects";
import { getAllBlogSlugs } from "@/lib/blogs";
import { webMcpScript } from "@/lib/webmcp";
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
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s — ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.title,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    creator: SITE.twitter,
    title: SITE.title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dbe7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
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
      data-bg="scene"
      data-scroll-behavior="smooth" // lets Next jump to the top on navigation instead of scrolling there
      suppressHydrationWarning
    >
      <head>
        {/* Agentic Resource Discovery manifest and the llms.txt index, for AI agents. */}
        <link rel="ard" href="/.well-known/ard.json" type="application/json" />
        <link rel="alternate" href="/llms.txt" type="text/plain" title="llms.txt" />
      </head>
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
        <Background />
        {children}
        <Dock />
        {/* WebMCP: read-only tools for in-browser AI agents (see lib/webmcp.ts). */}
        <script
          id="webmcp-tools"
          dangerouslySetInnerHTML={{
            __html: webMcpScript({ projects: PROJECTS.map((p) => p.slug), posts: getAllBlogSlugs() }),
          }}
        />
        <GoatCounter />
        <Analytics />
      </body>
    </html>
  );
}
