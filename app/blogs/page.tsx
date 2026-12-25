import Link from "next/link";
import { getAllBlogs } from "@/lib/blogs";
import Sheet from "@/app/components/Sheet";
import MovingTitle from "@/app/components/MovingTitle";
import Hatch from "@/app/components/Hatch";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Writing",
  description:
    "Articles by Shiv on distributed systems, storage engines and backend engineering: LSM trees, consistency models, logical clocks, and service communication.",
  path: "/blogs",
});

export default function BlogsPage() {
  const blogs = getAllBlogs();

  return (
    <Sheet className="sheet-page">
      <div className="mb-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="quiet eyebrow inline-flex items-center gap-1.5">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
        </div>
        <h1
          className="text-3xl tracking-tight mb-3"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          Writing
        </h1>
        <p className="text-base" style={{ color: "var(--fg-muted)" }}>
          Thoughts, technical deep dives, and lessons learned while building systems.
        </p>
      </div>

      <hr className="mb-12 md:mb-14" />

      <div className="space-y-5">
        {blogs.map((blog) => (
          <article key={blog.slug} className="row">
            <div className="col-span-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
                <span
                  className="text-xs tabular-nums"
                  style={{
                    fontFamily: "var(--font-jetbrains), monospace",
                    color: "var(--fg-faint)",
                  }}
                >
                  {blog.date}
                </span>
                <span className="text-xs" style={{ color: "var(--fg-faint)" }}>·</span>
                <span
                  className="text-xs"
                  style={{
                    fontFamily: "var(--font-jetbrains), monospace",
                    color: "var(--fg-faint)",
                  }}
                >
                  {blog.readTime}
                </span>
              </div>

              <h2
                className="text-xl mb-2"
                style={{
                  fontFamily: "var(--font-newsreader), Georgia, serif",
                  fontWeight: 500,
                }}
              >
                <Link href={`/blogs/${blog.slug}`} className="row-link">
                  <MovingTitle id={`post-${blog.slug}`}>{blog.title}</MovingTitle>
                </Link>
              </h2>

              <p
                className="text-sm mb-3 max-w-[65ch] leading-relaxed"
                style={{ color: "var(--fg-muted)" }}
              >
                {blog.summary}
              </p>

              {blog.tags && blog.tags.length > 0 && (
                <div
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 mono tag mb-2"
                >
                  {blog.tags.map((tag, i, arr) => (
                    <span key={tag} className="inline-flex items-center gap-x-2">
                      {tag}
                      {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <Hatch />

      <div className="text-center">
        <p className="text-sm mb-4" style={{ color: "var(--fg-muted)" }}>
          Have feedback or thoughts on any post?
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <a href="mailto:shivshukla00514@gmail.com">Email</a>
          <a href="https://github.com/builtby-SHIV" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://x.com/builtbyshiv" target="_blank" rel="noopener noreferrer">
            X
          </a>
          <a href="https://medium.com/@shiivv147" target="_blank" rel="noopener noreferrer">
            Medium
          </a>
        </nav>
      </div>
    </Sheet>
  );
}
