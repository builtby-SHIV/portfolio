import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE, pageMeta, personLd } from "@/lib/site";
import JsonLd from "./components/JsonLd";
import { GoIcon, TypeScriptIcon } from "./components/LangIcon";
import Sheet from "./components/Sheet";
import Hatch from "./components/Hatch";
import MovingTitle from "./components/MovingTitle";
import EmailButton from "./components/EmailButton";
import { getAllBlogs } from "@/lib/blogs";
import { PROJECTS } from "@/lib/projects";
import { FAVORITE_ESSAYS, LINKS } from "@/lib/profile";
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
      <h2 className="m-0 text-2xl">{title}</h2>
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

      {/* ── Intro ── */}
      <section id="intro" className="sheet-pad pt-8 pb-11 sm:pt-10">
        <header className="mb-7 flex flex-wrap items-center gap-4">
          <span className="pfp" aria-hidden="true">
            <Image src="/pfp/pfp.png" alt="" width={208} height={208} priority className="pfp-img" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-3xl leading-[1.1] tracking-[-0.02em]">Shiv</h1>
            <p className="m-0 text-sm" style={{ color: "var(--fg-muted)" }}>
              Backend and distributed systems
            </p>
          </div>
        </header>

        <div>
          <p className="mb-3.5 text-base leading-[1.6] text-pretty">
            I&apos;m an engineer who likes to work with <TypeScriptIcon /> and <GoIcon /> for backend and distributed
            systems. I like to find out the <em className="font-serif text-[1.06em] leading-none">why</em> behind a
            system: how it is designed, scaled and kept reliable in production.
          </p>
          <p className="text-pretty" style={{ color: "var(--fg-muted)" }}>
            Right now I&apos;m building storage engines and consensus from scratch, and looking for an internship where I
            can work on real systems next to experienced engineers.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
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
      <Hatch />

      {/* ── Projects ── */}
      <section id="projects">
        <SectionHead title="Projects" href="/projects" link="All projects" />
        <ul className="stack sheet-pad">
          {PROJECTS.map((p) => (
            <li key={p.slug} className="stack-row">
              <Link href={`/projects/${p.slug}`} className="stack-name">
                <MovingTitle id={`project-${p.slug}`}>{p.title}</MovingTitle>
              </Link>
              <span className="stack-side">{p.tech[0]}</span>
            </li>
          ))}
        </ul>
      </section>
      <Hatch />

      {/* ── Writing ── */}
      <section id="writing">
        <SectionHead title="Writing" href="/blogs" link="All posts" />
        <ul className="stack sheet-pad">
          {blogs.slice(0, 4).map((blog) => (
            <li key={blog.slug} className="stack-row">
              <Link href={`/blogs/${blog.slug}`} className="stack-name">
                <MovingTitle id={`post-${blog.slug}`}>{blog.title}</MovingTitle>
              </Link>
              <span className="stack-side">{shortDate(blog.date)}</span>
            </li>
          ))}
        </ul>
      </section>
      <Hatch />

      {/* ── Favourite essays ── */}
      <section id="reading">
        <SectionHead title="Essays I keep rereading" />
        <ul className="stack sheet-pad">
          {FAVORITE_ESSAYS.map((e) => (
            <li key={e.href} className="stack-row">
              <a href={e.href} target="_blank" rel="noopener noreferrer" className="stack-name">
                {e.title}
              </a>
              <span className="stack-side">{e.author}</span>
            </li>
          ))}
        </ul>
      </section>
      <Hatch />

      {/* ── Contact ── */}
      <footer id="contact" className="sheet-foot sheet-pad">
        <h2 className="mb-2 text-2xl">Say hello</h2>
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
    </Sheet>
  );
}
