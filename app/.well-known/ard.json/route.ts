/* Agentic Resource Discovery (ARD v0.91) manifest: what an AI agent can use
 * on this site. Advertised via robots.txt (Agentmap), a Link header (proxy.ts)
 * and <link rel="ard"> in the layout. */

import { SITE, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const host = new URL(SITE.url).hostname;
  const id = (name: string) => `urn:air:${host}:portfolio:${name}`;
  const manifest = {
    specVersion: "0.91",
    publisher: { name: SITE.name, url: SITE.url },
    entries: [
      {
        identifier: id("llms-txt"),
        displayName: `${SITE.name} — llms.txt`,
        type: "text/markdown",
        url: absoluteUrl("/llms.txt"),
        description: `Index of ${SITE.name}'s portfolio for LLMs: profile, projects and articles, each linking to a Markdown version.`,
        representativeQueries: [
          `What projects has ${SITE.name} built?`,
          `What does ${SITE.name} write about?`,
          `How can I contact ${SITE.name}?`,
        ],
      },
      {
        identifier: id("llms-full-txt"),
        displayName: `${SITE.name} — full site as Markdown`,
        type: "text/markdown",
        url: absoluteUrl("/llms-full.txt"),
        description: "The whole portfolio in one Markdown file: profile, every project write-up and every article.",
        representativeQueries: [
          `How does ${SITE.name}'s Raft implementation work?`,
          `Summarise ${SITE.name}'s article on LSM trees.`,
        ],
      },
      {
        identifier: id("website"),
        displayName: SITE.title,
        type: "text/html",
        url: SITE.url,
        description:
          "The portfolio website. Every page has a Markdown twin (append .md or send Accept: text/markdown) and pages expose read-only WebMCP tools (list_projects, get_project, list_posts, get_post, get_profile, search_site).",
        representativeQueries: [`Show me ${SITE.name}'s portfolio.`, `Is ${SITE.name} open to internships?`],
      },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
