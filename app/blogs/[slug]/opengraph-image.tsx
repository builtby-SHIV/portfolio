import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { getAllBlogSlugs, getBlogBySlug } from "@/lib/blogs";

export const alt = "Article by Shiv";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const blog = await getBlogBySlug((await params).slug);
  return ogImage({
    eyebrow: blog ? `Article · ${blog.readTime}` : "Article",
    title: blog?.title ?? "Article",
    description: blog?.summary,
  });
}
