import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import ThemeToggle from "@/app/components/ThemeToggle";
import ProjectDiagram from "@/app/components/ProjectDiagram";
import { PROJECTS, getProject } from "@/lib/projects";
import { SITE, absoluteUrl, pageMeta, personLd } from "@/lib/site";
import JsonLd from "@/app/components/JsonLd";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  return pageMeta({
    title: project.seoTitle,
    description: project.description,
    path: `/projects/${project.slug}`,
  });
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default async function ProjectPage({ params }: PageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const index = PROJECTS.indexOf(project);
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <main className="mx-auto max-w-160 px-6 pt-10 md:pt-16 pb-20 md:pb-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              name: project.title,
              headline: project.seoTitle,
              description: project.description,
              url: absoluteUrl(`/projects/${project.slug}`),
              codeRepository: project.href,
              programmingLanguage: project.tech,
              author: { ...personLd },
              isPartOf: { "@id": `${SITE.url}/#website` },
            },
            {
            "@type": "BreadcrumbList",
            itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "Projects", item: absoluteUrl("/projects") }, { "@type": "ListItem", position: 3, name: project.title, item: absoluteUrl(`/projects/${project.slug}`) }]
          },
          ],
        }}
      />
      <div className="rise mb-10 flex items-center justify-between" style={delay(0)}>
        <Link href="/projects" className="quiet eyebrow inline-flex items-center gap-1.5">
          <span aria-hidden="true">&larr;</span> All projects
        </Link>
        <ThemeToggle />
      </div>

      <header className="rise mb-10" style={delay(60)}>
        <h1 className="mb-3 text-4xl md:text-[44px] tracking-tight">{project.title}</h1>
        <p className="mb-5 text-[17px] text-pretty" style={{ color: "var(--fg-muted)" }}>
          {project.blurb}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="press inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm no-underline hover:no-underline"
            style={{ borderColor: "var(--hairline-strong)", color: "var(--fg)" }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            View on GitHub
          </a>
          <span className="mono" style={{ color: "var(--fg-faint)" }}>
            {project.tech.join(" · ")}
          </span>
        </div>
      </header>

      <section className="rise mb-14" style={delay(120)}>
        <ProjectDiagram diagram={project.diagram} title={project.title} />
      </section>

      <section className="rise mb-16" style={delay(160)}>
        <h2 className="eyebrow mb-3">Overview</h2>
        <p className="text-pretty">{project.description}</p>
      </section>

      <nav
        aria-label="More projects"
        className="rise grid grid-cols-2 gap-4 border-t border-(--hairline) pt-6 text-sm"
        style={delay(190)}
      >
        <Link href={`/projects/${prev.slug}`} className="quiet flex flex-col gap-1">
          <span className="eyebrow">&larr; Previous</span>
          <span className="font-serif text-lg">{prev.title}</span>
        </Link>
        <Link href={`/projects/${next.slug}`} className="quiet flex flex-col items-end gap-1 text-right">
          <span className="eyebrow">Next &rarr;</span>
          <span className="font-serif text-lg">{next.title}</span>
        </Link>
      </nav>
    </main>
  );
}
