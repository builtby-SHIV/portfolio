import Link from "next/link";
import type { Metadata } from "next";
import Sheet from "@/app/components/Sheet";
import ThemeToggle from "@/app/components/ThemeToggle";
import { PROJECTS } from "@/lib/projects";
import { getAllBlogs } from "@/lib/blogs";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/* A 404 that helps both people and agents find what does exist. Agents that
 * send `Accept: text/markdown` get the same as Markdown (see proxy.ts). */
export default function NotFound() {
  const posts = getAllBlogs();
  return (
    <Sheet className="sheet-page">
      <div className="mb-10 flex items-center justify-between">
        <Link href="/" className="quiet eyebrow inline-flex items-center gap-1.5">
          <span aria-hidden="true">&larr;</span> Back to home
        </Link>
        <ThemeToggle />
      </div>

      <p className="eyebrow mb-3">404</p>
      <h1 className="mb-3 text-3xl md:text-4xl tracking-tight">Page not found</h1>
      <p className="mb-12 text-pretty" style={{ color: "var(--fg-muted)" }}>
        There&apos;s nothing at this address. Here&apos;s what is on the site.
      </p>

      <section className="mb-10">
        <h2 className="eyebrow mb-3">Projects</h2>
        <ul className="flex flex-col gap-2">
          {PROJECTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="quiet">
                {p.title}
              </Link>
              <span style={{ color: "var(--fg-faint)" }}> — {p.blurb}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-10">
        <h2 className="eyebrow mb-3">Writing</h2>
        <ul className="flex flex-col gap-2">
          {posts.map((b) => (
            <li key={b.slug}>
              <Link href={`/blogs/${b.slug}`} className="quiet">
                {b.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mono" style={{ color: "var(--fg-faint)" }}>
        AI agents: start at <a href="/llms.txt" className="quiet">/llms.txt</a> or{" "}
        <a href="/.well-known/ard.json" className="quiet">/.well-known/ard.json</a>.
      </p>
    </Sheet>
  );
}
