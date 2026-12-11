/* robots.txt as a route handler so it can carry the ARD `Agentmap` line,
 * which Next's MetadataRoute.Robots type has no field for. */

import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = `User-Agent: *
Allow: /

Sitemap: ${absoluteUrl("/sitemap.xml")}
Agentmap: ${absoluteUrl("/.well-known/ard.json")}

# AI agents: start at ${absoluteUrl("/llms.txt")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
