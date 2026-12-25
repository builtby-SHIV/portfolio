import Link from "next/link";
import type { Metadata } from "next";
import ProjectTitle from "@/app/components/ProjectTitle";
import Sheet from "@/app/components/Sheet";
import ThemeToggle from "@/app/components/ThemeToggle";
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
    <Sheet className="sheet-page">
      <div className="mb-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="quiet eyebrow inline-flex items-center gap-1.5">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
          <ThemeToggle />
        </div>
        <h1 className="mb-3 text-3xl md:text-4xl tracking-tight">Projects</h1>
        <p style={{ color: "var(--fg-muted)" }}>Backend systems, real-time engines, and tools I&apos;ve built.</p>
      </div>

      <section className="mb-16">
        {PROJECTS.map((p) => (
          <div key={p.slug} className="row py-5">
            <Link href={`/projects/${p.slug}`} className="row-link font-serif text-xl font-medium">
              <ProjectTitle slug={p.slug}>{p.title}</ProjectTitle>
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
      </section>

      <footer className="flex flex-wrap justify-between gap-2 border-t border-(--hairline) pt-6 text-sm">
        <span style={{ color: "var(--fg-faint)" }}>
          Want to see more code or collaborate? <a href="mailto:shivshukla00514@gmail.com">Say hello</a>.
        </span>
        <a href="https://github.com/builtby-SHIV" target="_blank" rel="noopener noreferrer" className="quiet">
          GitHub ↗
        </a>
      </footer>
    </Sheet>
  );
}
