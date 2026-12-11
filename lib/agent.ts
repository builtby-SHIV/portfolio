/* Plain-text and Markdown versions of the site for AI agents and LLMs:
 * /llms.txt (index), /llms-full.txt (everything in one file), and a .md
 * twin of every page (/index.md, /projects.md, /projects/<slug>.md, …). */

import { getAllBlogs, getBlogBySlug, type BlogPostSummary } from "./blogs";
import { FAVORITE_ESSAYS, INTRO, LINKS, TOOLKIT } from "./profile";
import { PROJECTS, type Project } from "./projects";
import { SITE, absoluteUrl, mdPath } from "./site";

const link = (title: string, path: string, note?: string) =>
  `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

const projectLine = (p: Project) => link(p.title, mdPath(`/projects/${p.slug}`), p.blurb);
const postLine = (b: BlogPostSummary) =>
  link(b.title, mdPath(`/blogs/${b.slug}`), `${b.summary} (${b.date})`);

const footer = (path: string) => `\n---\nHTML version: ${absoluteUrl(path)}\n`;

export function homeMd() {
  const posts = getAllBlogs();
  return `# ${SITE.name}

> ${SITE.description}

${INTRO.join("\n\n")}

## Links

${LINKS.map((l) => `- ${l.label}: ${l.href.replace(/^mailto:/, "")}`).join("\n")}

## Projects

${PROJECTS.map(projectLine).join("\n")}

## Toolkit

${TOOLKIT.map(([k, v]) => `- **${k}:** ${v}`).join("\n")}

## Writing

${posts.map(postLine).join("\n")}

## Essays I keep rereading

${FAVORITE_ESSAYS.map((e) => `- [${e.title}](${e.href}) by ${e.author}`).join("\n")}
${footer("/")}`;
}

export function projectsMd() {
  return `# Projects

Backend systems, real-time engines, and tools ${SITE.name} has built.

${PROJECTS.map(projectLine).join("\n")}
${footer("/projects")}`;
}

export function projectMd(p: Project) {
  const steps = p.diagram.steps.map((s, i) => `${i + 1}. **${s.title}.** ${s.body}`).join("\n");
  const parts = p.diagram.nodes.map((n) => `- **${n.label}**${n.sub ? ` (${n.sub})` : ""}`).join("\n");
  return `# ${p.seoTitle}

> ${p.blurb}

${p.description}

- **Source code:** ${p.href}
- **Tech:** ${p.tech.join(", ")}

## Components

${parts}

## How it works

${steps}
${footer(`/projects/${p.slug}`)}`;
}

export function blogsMd() {
  return `# Writing

Articles by ${SITE.name} on distributed systems, storage engines and backend engineering.

${getAllBlogs().map(postLine).join("\n")}
${footer("/blogs")}`;
}

export async function blogMd(slug: string) {
  const b = await getBlogBySlug(slug);
  if (!b) return null;
  const meta = [
    `- **Author:** ${SITE.name}`,
    `- **Published:** ${b.date}`,
    b.tags.length ? `- **Tags:** ${b.tags.join(", ")}` : "",
    b.mediumUrl ? `- **Also on Medium:** ${b.mediumUrl}` : "",
  ].filter(Boolean);
  // Make site-relative links absolute so they still work outside the site.
  const body = b.content.trim().replace(/\]\((\/[^)\s]*)\)/g, (_, p: string) => `](${absoluteUrl(p)})`);
  return `# ${b.title}

> ${b.summary}

${meta.join("\n")}

${body}
${footer(`/blogs/${b.slug}`)}`;
}

/** https://llmstxt.org — a short, link-first index of the site. */
export function llmsTxt() {
  return `# ${SITE.name}

> ${SITE.description}

${INTRO[0].replace(/\*/g, "")} Every page on this site has a Markdown version: add \`.md\` to its URL (the home page is ${absoluteUrl("/index.md")}), or send \`Accept: text/markdown\`. The whole site in one file: ${absoluteUrl("/llms-full.txt")}.

## About

${link("Home", "/index.md", "intro, links, toolkit")}
${LINKS.filter((l) => l.href.startsWith("http")).map((l) => `- [${l.label}](${l.href})`).join("\n")}

## Projects

${PROJECTS.map(projectLine).join("\n")}

## Writing

${getAllBlogs().map(postLine).join("\n")}

## Optional

${link("All projects", "/projects.md")}
${link("All writing", "/blogs.md")}
${link("Sitemap", "/sitemap.xml")}
`;
}

/** Everything on the site in one Markdown file. */
export async function llmsFullTxt() {
  const posts = await Promise.all(getAllBlogs().map((b) => blogMd(b.slug)));
  return [homeMd(), ...PROJECTS.map(projectMd), ...posts.filter(Boolean)].join("\n\n");
}

/** Body of a 404 for agents: what was asked for, and where the real content is. */
export function notFoundMd(path: string) {
  return `# 404 — Not found

There is no page at \`${path}\` on ${SITE.name}'s portfolio.

## What exists

- [Home](${absoluteUrl("/index.md")})
${PROJECTS.map(projectLine).join("\n")}
${getAllBlogs().map(postLine).join("\n")}

## For agents

- Site index: ${absoluteUrl("/llms.txt")}
- Everything in one file: ${absoluteUrl("/llms-full.txt")}
- Resource manifest (ARD): ${absoluteUrl("/.well-known/ard.json")}
- Sitemap: ${absoluteUrl("/sitemap.xml")}
`;
}

export function markdownResponse(body: string, type = "text/markdown", status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": `${type}; charset=utf-8`,
      "X-Robots-Tag": "noindex",
    },
  });
}
