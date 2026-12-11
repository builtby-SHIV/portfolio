import type { Metadata } from "next";

/** One place for the facts every page's metadata, sitemap and structured data use. */

/**
 * Absolute origin of the live site, used for canonical URLs, the sitemap and share cards.
 * Set NEXT_PUBLIC_SITE_URL (e.g. https://example.com) once there's a custom domain;
 * otherwise Vercel's production URL is used, then localhost for local builds.
 */
function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE = {
  url: siteUrl(),
  name: "Shiv",
  title: "Shiv — Backend & Distributed Systems",
  tagline: "To infinity and beyond",
  description:
    "I'm a backend engineer working with TypeScript and Golang.",
  keywords: [
    "Shiv",
    "software engineer",
    "backend engineer",
    "distributed systems",
    "Raft consensus",
    "LSM tree",
    "storage engine",
    "Go",
    "TypeScript",
    "Next.js",
    "SWE internship",
    "portfolio",
  ],
  locale: "en_US",
  twitter: "@builtbyshiv",
  github: "https://github.com/builtby-SHIV",
  sameAs: [
    "https://github.com/builtby-SHIV",
    "https://www.linkedin.com/in/shiv-shukla-97874427b/",
    "https://x.com/builtbyshiv",
    "https://medium.com/@shiivv147",
  ],
} as const;

export const absoluteUrl = (path = "/") => new URL(path, SITE.url).toString();

/** The Markdown twin of a page path: "/" → "/index.md", "/projects" → "/projects.md". */
export const mdPath = (path: string) => (path === "/" ? "/index.md" : `${path.replace(/\/$/, "")}.md`);

/**
 * Metadata for one page: its canonical URL plus matching Open Graph and Twitter
 * fields. (Child pages replace the layout's openGraph object, so set it whole.)
 */
export function pageMeta({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  tags,
}: {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
}): Metadata {
  const fullTitle = title ? `${title} — ${SITE.name}` : SITE.title;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path, types: { "text/markdown": mdPath(path) } },
    openGraph: {
      type,
      siteName: SITE.name,
      locale: SITE.locale,
      url: path,
      title: fullTitle,
      description,
      ...(type === "article" && { publishedTime, authors: [SITE.url], tags }),
    },
    twitter: {
      card: "summary_large_image",
      creator: SITE.twitter,
      title: fullTitle,
      description,
    },
  };
}

/** schema.org Person for the site owner, referenced by the other entities. */
export const personLd = {
  "@type": "Person",
  "@id": `${SITE.url}/#person`,
  name: SITE.name,
  url: SITE.url,
  image: `${SITE.url}/pfp/pfp.png`,
  jobTitle: "Backend engineer",
  description: SITE.description,
  knowsAbout: ["Distributed systems", "Consensus algorithms", "Storage engines", "Backend engineering", "Go", "TypeScript"],
  sameAs: [...SITE.sameAs],
};
