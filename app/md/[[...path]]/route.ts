/* Markdown twins of the HTML pages. Reached through rewrites in next.config.ts
 * (/index.md, /projects.md, /projects/<slug>.md, /blogs.md, /blogs/<slug>.md)
 * and through proxy.ts for requests that send `Accept: text/markdown`. */

import { blogMd, blogsMd, homeMd, markdownResponse, projectMd, projectsMd } from "@/lib/agent";
import { getAllBlogSlugs } from "@/lib/blogs";
import { PROJECTS } from "@/lib/projects";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    { path: [] },
    { path: ["projects"] },
    { path: ["blogs"] },
    ...PROJECTS.map((p) => ({ path: ["projects", p.slug] })),
    ...getAllBlogSlugs().map((slug) => ({ path: ["blogs", slug] })),
  ];
}

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const [section, slug, extra] = (await params).path ?? [];
  let body: string | null = null;
  if (extra) body = null;
  else if (!section) body = homeMd();
  else if (section === "projects" && !slug) body = projectsMd();
  else if (section === "projects") {
    const p = PROJECTS.find((x) => x.slug === slug);
    body = p ? projectMd(p) : null;
  } else if (section === "blogs" && !slug) body = blogsMd();
  else if (section === "blogs") body = await blogMd(slug);
  return body ? markdownResponse(body) : new Response("Not found", { status: 404 });
}
