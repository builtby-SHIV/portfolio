/**
 * GoatCounter site code: the "shiv" in https://shiv.goatcounter.com.
 * It's public (it ends up in the page anyway), so it lives here; set
 * NEXT_PUBLIC_GOATCOUNTER_CODE to override it, or to "off" to disable.
 */
const raw = (process.env.NEXT_PUBLIC_GOATCOUNTER_CODE ?? "shiv").trim();

/** Only plain site codes, so the value can never point the URLs somewhere else. */
export const GOATCOUNTER_CODE = raw !== "off" && /^[a-z0-9-]+$/i.test(raw) ? raw : null;

export const GOATCOUNTER_ENDPOINT = GOATCOUNTER_CODE
  ? `https://${GOATCOUNTER_CODE}.goatcounter.com/count`
  : null;

/**
 * Site-wide visitor total, fetched on the server and cached for an hour
 * (GoatCounter itself caches counts for up to four hours), so visitors'
 * browsers never call the counter endpoint. Needs "Allow adding visitor
 * counts on your website" turned on in GoatCounter's site settings;
 * returns null if that's off, the code is unset, or the request fails.
 */
export async function getVisitorCount(): Promise<string | null> {
  if (!GOATCOUNTER_CODE) return null;
  try {
    const res = await fetch(`https://${GOATCOUNTER_CODE}.goatcounter.com/counter/TOTAL.json`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    const count = (data as { count?: unknown })?.count;
    return typeof count === "string" && count.trim() ? count.trim() : null;
  } catch {
    return null;
  }
}
