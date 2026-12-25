import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE, pageMeta, personLd } from "@/lib/site";
import JsonLd from "./components/JsonLd";
import { GoIcon, TypeScriptIcon } from "./components/LangIcon";
import Sheet from "./components/Sheet";
import ThemeToggle from "./components/ThemeToggle";
import ProjectTitle from "./components/ProjectTitle";
import EmailButton from "./components/EmailButton";
import DitherFooter from "./components/DitherFooter";
import DriveBanner from "./components/DriveBanner";
import { getAllBlogs } from "@/lib/blogs";
import { PROJECTS } from "@/lib/projects";
import { SONG } from "@/lib/song";
import { FAVORITE_ESSAYS, LINKS, TOOLKIT } from "@/lib/profile";
import { getVisitorCount } from "@/lib/goatcounter";

export const metadata: Metadata = pageMeta({ description: SITE.description, path: "/" });

const EMAIL = LINKS.find((l) => l.href.startsWith("mailto:"))!.href.replace("mailto:", "");
const PROFILES = LINKS.filter((l) => l.href.startsWith("http"));

function shortDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });
}

function SectionHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="section-head sheet-pad">
      <h2 className="m-0 text-[26px]">{title}</h2>
      {href && (
        <Link href={href} className="quiet -my-2 py-2 text-sm">
          {link}
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const blogs = getAllBlogs();
  const visitors = await getVisitorCount();

  return (
    <Sheet>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            personLd,
            {
              "@type": "WebSite",
              "@id": `${SITE.url}/#website`,
              url: SITE.url,
              name: SITE.name,
              alternateName: SITE.title,
              description: SITE.description,
              inLanguage: "en",
              author: { "@id": personLd["@id"] },
              publisher: { "@id": personLd["@id"] },
            },
          ],
        }}
      />

      {/* ── Banner and intro ── */}
      <DriveBanner music={existsSync(join(process.cwd(), "public", SONG.src))} />
      <section id="intro" className="sheet-pad relative pb-11">
        <header className="mb-7 flex items-end gap-4">
          <span className="pfp pfp-overlap" aria-hidden="true">
            <Image src="/pfp/pfp.png" alt="" width={208} height={208} priority className="pfp-img" />
          </span>
          <div className="min-w-0 flex-1 pt-3">
            <h1 className="m-0 text-[36px] leading-[1.1] tracking-[-0.02em]">Shiv</h1>
            <p className="m-0 text-[15px]" style={{ color: "var(--fg-muted)" }}>
              Backend and distributed systems
            </p>
          </div>
          <span className="mt-2 -mr-3 self-start">
            <ThemeToggle />
          </span>
        </header>

        <div>
          <p className="mb-3.5 text-[18px] leading-[1.6] text-pretty">
            I&apos;m an engineer who likes to work with <TypeScriptIcon /> and <GoIcon /> for backend and distributed
            systems. I like to find out the <em className="font-serif text-[19px] leading-none">why</em> behind a
            system: how it is designed, scaled and kept reliable in production.
          </p>
          <p className="text-pretty" style={{ color: "var(--fg-muted)" }}>
            Right now I&apos;m building storage engines and consensus from scratch, and looking for an internship where I
            can work on real systems next to experienced engineers.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
          <EmailButton email={EMAIL} />
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-5">
            {PROFILES.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="quiet py-2">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-4 mb-0 flex items-center gap-2 text-sm" style={{ color: "var(--fg-muted)" }}>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2f9e5b]" />
          Open to internships and freelance
        </p>
      </section>

      {/* ── Projects ── */}
      <section id="projects">
        <SectionHead title="Projects" href="/projects" link="All projects" />
        <div className="cells">
          {PROJECTS.map((p) => (
            <article key={p.slug} className="cell">
              <h3 className="m-0 text-[21px]">
                <Link href={`/projects/${p.slug}`} className="row-link">
                  <ProjectTitle slug={p.slug}>{p.title}</ProjectTitle>
                </Link>
              </h3>
              <p className="m-0 text-[15px] leading-[1.55] text-pretty" style={{ color: "var(--fg-muted)" }}>
                {p.blurb}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm">
                <span style={{ color: "var(--fg-faint)" }}>{p.tech.slice(0, 2).join(", ")}</span>
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="row-side quiet"
                  aria-label={`${p.title} on GitHub`}
                >
                  GitHub ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Writing ── */}
      <section id="writing">
        <SectionHead title="Writing" href="/blogs" link="All posts" />
        <div className="sheet-pad pb-8">
          {blogs.slice(0, 4).map((blog) => (
            <Link key={blog.slug} href={`/blogs/${blog.slug}`} className="row items-baseline">
              <span className="font-serif text-[20px] leading-[1.35]">{blog.title}</span>
              <span className="text-sm whitespace-nowrap tabular-nums" style={{ color: "var(--fg-faint)" }}>
                {shortDate(blog.date)}
              </span>
              <span
                className="col-span-2 max-w-[62ch] text-[15px] leading-[1.55] text-pretty"
                style={{ color: "var(--fg-muted)" }}
              >
                {blog.summary}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Toolkit ── */}
      <section id="toolkit">
        <SectionHead title="Toolkit" />
        <dl className="sheet-pad m-0 pt-1 pb-10 text-[15px]">
          {TOOLKIT.map(([label, items]) => (
            <div key={label} className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-6 py-2 sm:grid-cols-[130px_minmax(0,1fr)]">
              <dt style={{ color: "var(--fg-faint)" }}>{label}</dt>
              <dd className="m-0">{items}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Favourite essays ── */}
      <section id="reading">
        <SectionHead title="Essays I keep rereading" />
        <div className="sheet-pad pb-8">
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
        </div>
      </section>

      {/* ── Contact ── */}
      <footer id="contact" className="sheet-foot sheet-pad">
        <h2 className="mb-2 text-[26px]">Say hello</h2>
        <p className="mb-6 text-pretty" style={{ color: "var(--fg-muted)" }}>
          Always happy to chat. Email is best:{" "}
          <a href={`mailto:${EMAIL}`} className="break-words">
            {EMAIL}
          </a>
        </p>
        <p className="m-0 text-sm tabular-nums" style={{ color: "var(--fg-faint)" }}>
          {SITE.tagline}
          {visitors && <>, with {visitors} visitors so far</>}
        </p>
      </footer>
      <DitherFooter />
    </Sheet>
  );
}
