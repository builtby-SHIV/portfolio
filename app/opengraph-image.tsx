import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ eyebrow: "Portfolio", title: SITE.title, description: SITE.description });
}
