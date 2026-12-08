import Link from "next/link";
import type { Metadata } from "next";
import ScrollReveal from "@/app/components/ScrollReveal";
import ThemeToggle from "@/app/components/ThemeToggle";
import ProjectIllustration from "@/app/components/ProjectIllustration";
import { ShippingScene } from "@/app/components/PortfolioArt";
import { PROJECTS } from "@/lib/projects";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Projects",
  description:
    "Projects by Shiv: a Raft consensus key-value store, an LSM-tree storage engine in Go, a browser podcast studio, and a real-time multiplayer drawing game.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-160 px-6 pt-10 md:pt-16 pb-20 md:pb-24">
      <ScrollReveal className="mb-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="quiet eyebrow inline-flex items-center gap-1.5">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
          <ThemeToggle />
        </div>
        <div className="grid items-end gap-x-6 sm:grid-cols-[minmax(0,1fr)_170px]">
          <div>
            <h1 className="mb-3 text-3xl md:text-4xl tracking-tight">Projects</h1>
            <p style={{ color: "var(--fg-muted)" }}>
              Backend systems, real-time engines, and tools I&apos;ve built.
            </p>
          </div>
          <div className="hidden sm:block">
            <ShippingScene />
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal as="section" className="mb-16">
        {PROJECTS.map((p) => (
          <div key={p.slug} className="row row-illo py-5 [--illo-size:48px] sm:[--illo-size:72px]">
            <ProjectIllustration slug={p.slug} />
            <Link href={`/projects/${p.slug}`} className="row-link font-serif text-xl font-medium">
              {p.title}
            </Link>
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="row-side quiet mono"
              aria-label={`${p.title} on GitHub`}
            >
              GitHub ↗
            </a>
            <span className="flex flex-col gap-2">
              <span className="text-[15px] text-pretty" style={{ color: "var(--fg-muted)" }}>
                {p.blurb}
              </span>
              <span className="mono" style={{ color: "var(--fg-faint)" }}>
                {p.tech.join(" · ")}
              </span>
            </span>
          </div>
        ))}
      </ScrollReveal>

      <ScrollReveal
        as="footer"
        className="flex flex-wrap justify-between gap-2 border-t border-(--hairline) pt-6 text-sm"
      >
        <span style={{ color: "var(--fg-faint)" }}>
          Want to see more code or collaborate? <a href="mailto:shivshukla00514@gmail.com">Say hello</a>.
        </span>
        <a href="https://github.com/builtby-SHIV" target="_blank" rel="noopener noreferrer" className="quiet">
          GitHub ↗
        </a>
      </ScrollReveal>
    </main>
  );
}
