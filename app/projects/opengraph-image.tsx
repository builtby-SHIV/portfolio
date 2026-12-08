import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Projects by Shiv";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    eyebrow: "Projects",
    title: "Consensus, storage engines and real-time apps, built from scratch",
  });
}
