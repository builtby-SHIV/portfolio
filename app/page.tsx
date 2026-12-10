import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE, pageMeta, personLd } from "@/lib/site";
import JsonLd from "./components/JsonLd";
import { GoIcon, TypeScriptIcon } from "./components/LangIcon";
import type { CSSProperties } from "react";
import ThemeToggle from "./components/ThemeToggle";
import ProjectScene from "./components/ProjectScene";
import { Rocket } from "./components/PortfolioArt";
import { getAllBlogs } from "@/lib/blogs";
import { PROJECTS } from "@/lib/projects";
import { getVisitorCount } from "@/lib/goatcounter";

const LINKS = [
  { label: "GitHub", href: "https://github.com/builtby-SHIV" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/shiv-shukla-97874427b/" },
  { label: "X", href: "https://x.com/builtbyshiv" },
  { label: "Medium", href: "https://medium.com/@shiivv147" },
  { label: "Email", href: "mailto:shivshukla00514@gmail.com" },
];

const FAVORITE_ESSAYS = [
  {
    title: "How to Earn a Billion Dollars",
    author: "Paul Graham",
    href: "https://paulgraham.com/earn.html",
  },
  {
    title: "How to Get New Ideas",
    author: "Paul Graham",
    href: "https://paulgraham.com/getideas.html",
  },
  {
    title: "The days are long but the decades are short",
    author: "Sam Altman",
    href: "https://blog.samaltman.com/the-days-are-long-but-the-decades-are-short",
  },
];

const TOOLKIT: [string, string][] = [
  ["Languages", "Go, TypeScript, JavaScript, Python"],
  ["Backend", "Node.js, Express, tRPC, Protocol Buffers"],
  ["Frontend", "React, Next.js, TanStack Query, Tailwind CSS"],
  ["Data", "PostgreSQL, MongoDB, Drizzle"],
];

export const metadata: Metadata = pageMeta({ description: SITE.description, path: "/" });

/** Non-uniform stagger: early items close together, later ones tighter still. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
}

export default async function Home() {
  const blogs = getAllBlogs();
  const visitors = await getVisitorCount();

  return (
    <main className="mx-auto max-w-160 px-6 pt-16 md:pt-22 pb-20 md:pb-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            personLd,
            {
              "@type": "WebSite",
              "@id": `${SITE.url}/#website`,
              url: SITE.url,
              name: SITE.title,
              description: SITE.description,
              inLanguage: "en",
              author: { "@id": personLd["@id"] },
            },
          ],
        }}
      />

      {/* ── Header ── */}
      <header className="rise flex items-center justify-between gap-4 mb-10" style={delay(0)}>
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="pfp" aria-hidden="true">
            <Image src="/pfp/pfp.png" alt="" width={192} height={192} priority className="pfp-img" />
          </span>
          <h1 className="m-0 text-[34px] leading-[1.1] tracking-[-0.02em]">Shiv</h1>
          <span
            className="mono inline-flex items-center gap-2 rounded-full border px-2.5 py-1"
            style={{ color: "var(--fg-muted)", borderColor: "var(--hairline)" }}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2f9e5b]" />
            Open to internships &amp; freelance
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* ── Intro ── */}
      <section className="rise mb-7" style={delay(70)}>
        <p className="mb-3.5 text-[17px] text-pretty">
          I&apos;m an engineer who likes to work with <TypeScriptIcon /> and <GoIcon /> for backend and distributed systems. I like to find out the {" "}
          <em className="font-serif text-[18px] leading-none">why</em> behind a system: how it is designed, scaled
          and kept reliable in production.
        </p>
        <p className="text-pretty" style={{ color: "var(--fg-muted)" }}>
          Right now I&apos;m building storage engines and consensus from scratch, and looking for an
          internship where I can work on real systems next to experienced engineers.
        </p>
      </section>

      <nav aria-label="Elsewhere" className="rise mb-18 flex flex-wrap gap-x-5 gap-y-1 text-[15px]" style={delay(120)}>
        {LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            className="quiet py-1.5"
            {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
          >
            {l.label}
          </a>
        ))}
      </nav>

      {/* ── Projects ── */}
      <section className="rise mb-16" style={delay(170)}>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="eyebrow">Projects</h2>
          <Link href="/projects" className="quiet text-sm">
            All projects
          </Link>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {PROJECTS.map((p) => (
            <article key={p.slug} className="card">
              <div className="card-art">
                <ProjectScene slug={p.slug} bare />
              </div>
              <div className="card-body">
                <Link href={`/projects/${p.slug}`} className="row-link font-medium">
                  {p.title}
                </Link>
                <p className="m-0 text-[15px] text-pretty" style={{ color: "var(--fg-muted)" }}>
                  {p.blurb}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <span className="mono" style={{ color: "var(--fg-faint)" }}>
                    {p.tech.slice(0, 2).join(" · ")}
                  </span>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="row-side quiet mono"
                    aria-label={`${p.title} on GitHub`}
                  >
                    GitHub ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Toolkit ── */}
      <section className="rise mb-16" style={delay(210)}>
        <h2 className="eyebrow mb-5">Toolkit</h2>
        <dl className="m-0 text-[15px]">
          {TOOLKIT.map(([label, items]) => (
            <div
              key={label}
              className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-6 border-t border-(--hairline) py-3.5 first:border-t-0 first:pt-0 sm:grid-cols-[120px_minmax(0,1fr)]"
            >
              <dt className="mono pt-0.75" style={{ color: "var(--fg-faint)" }}>
                {label}
              </dt>
              <dd className="m-0 flex flex-wrap gap-x-5 gap-y-1.5">
                {items.split(", ").map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Writing ── */}
      {blogs.length > 0 && (
        <section className="rise mb-16" style={delay(230)}>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="eyebrow">Writing</h2>
            <Link href="/blogs" className="quiet text-sm">
              All posts
            </Link>
          </div>
          {blogs.slice(0, 4).map((blog) => (
            <Link
              key={blog.slug}
              href={`/blogs/${blog.slug}`}
              className="row items-baseline"
              style={{ gridTemplateColumns: "64px minmax(0, 1fr) auto" }}
            >
              <span className="mono" style={{ color: "var(--fg-faint)" }}>
                {shortDate(blog.date)}
              </span>
              <span className="font-serif text-[18px] leading-[1.35]">{blog.title}</span>
              <span className="mono whitespace-nowrap" style={{ color: "var(--fg-faint)" }}>
                {blog.readTime.replace(/\s*read$/i, "")}
              </span>
            </Link>
          ))}
        </section>
      )}

      {/* ── Favourite essays ── */}
      <section className="rise mb-18" style={delay(245)}>
        <h2 className="eyebrow mb-2">Essays I keep rereading</h2>
        {FAVORITE_ESSAYS.map((e) => (
          <a key={e.href} href={e.href} target="_blank" rel="noopener noreferrer" className="row items-baseline">
            <span className="font-serif text-[18px] leading-[1.35]">{e.title}</span>
            <span aria-hidden="true" className="row-arrow text-[15px]">
              ↗
            </span>
            <span className="text-sm" style={{ color: "var(--fg-faint)" }}>
              {e.author}
            </span>
          </a>
        ))}
      </section>

      {/* ── Footer ── */}
      <footer
        className="rise flex flex-wrap justify-between gap-2 border-t pt-6 text-sm"
        style={{ ...delay(265), borderColor: "var(--hairline)", color: "var(--fg-faint)" }}
      >
        <span>
          Always happy to chat — <a href="mailto:shivshukla00514@gmail.com">say hello</a>.
        </span>
        <span className="mono inline-flex items-center gap-2 tabular-nums">
          {visitors && <>{visitors} visitors · </>}To infinity and beyond
          <span className="-my-4 w-6">
            <Rocket />
          </span>
        </span>
      </footer>
    </main>
  );
}
