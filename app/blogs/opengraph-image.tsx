import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Writing by Shiv";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    eyebrow: "Writing",
    title: "Notes on distributed systems and storage engines",
  });
}
