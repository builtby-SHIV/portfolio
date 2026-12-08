import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { PROJECTS, getProject } from "@/lib/projects";

export const alt = "Project by Shiv";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  return ogImage({
    eyebrow: project ? `Project · ${project.tech.slice(0, 2).join(" · ")}` : "Project",
    title: project?.seoTitle ?? "Project",
    description: project?.blurb,
  });
}
