import { NextResponse, type NextRequest } from "next/server";

/* Content negotiation for AI agents: a page request that prefers
 * `text/markdown` gets the page's Markdown twin (served from app/md), and an
 * unknown path gets a Markdown 404 that points to what does exist.
 * Every HTML response also advertises the twin, llms.txt and the ARD manifest
 * in `Link` headers. */

const mdTwin = (pathname: string) => (pathname === "/" ? "/index.md" : `${pathname}.md`);

function wantsMarkdown(accept: string) {
  // Only when Markdown is asked for explicitly and ranked above HTML.
  const q = (type: string) => {
    const part = accept.split(",").find((p) => p.trim().startsWith(type));
    if (!part) return -1;
    const m = /;\s*q=([\d.]+)/.exec(part);
    return m ? Number(m[1]) : 1;
  };
  const md = q("text/markdown");
  return md > 0 && md >= q("text/html");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.endsWith(".md")) return NextResponse.next();
  const twin = mdTwin(pathname);

  const res = wantsMarkdown(request.headers.get("accept") ?? "")
    ? NextResponse.rewrite(new URL(pathname === "/" ? "/md" : `/md${pathname}`, request.url))
    : NextResponse.next();

  res.headers.set("Vary", "Accept");
  res.headers.append("Link", `<${twin}>; rel="alternate"; type="text/markdown"`);
  res.headers.append("Link", `</llms.txt>; rel="describedby"; type="text/plain"`);
  res.headers.append("Link", `</.well-known/ard.json>; rel="ard"; type="application/json"`);
  return res;
}

export const config = {
  // Every page path: skips Next internals and anything with a file extension
  // (assets, .md twins, llms.txt, /.well-known/*).
  matcher: ["/((?!_next/|.*\\.).*)"],
};
