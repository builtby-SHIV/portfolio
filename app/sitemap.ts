import type { MetadataRoute } from "next";
import { getAllBlogs } from "@/lib/blogs";
import { PROJECTS } from "@/lib/projects";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getAllBlogs();
  const latest = blogs.map((b) => b.date).sort().at(-1);
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/projects"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blogs"), lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
    ...PROJECTS.map((p) => ({
      url: absoluteUrl(`/projects/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...blogs.map((b) => ({
      url: absoluteUrl(`/blogs/${b.slug}`),
      lastModified: b.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
