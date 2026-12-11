import { llmsFullTxt, markdownResponse } from "@/lib/agent";

export const dynamic = "force-static";

export async function GET() {
  return markdownResponse(await llmsFullTxt(), "text/plain");
}
