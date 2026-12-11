import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Markdown versions of every page for AI agents (served from app/md).
  async rewrites() {
    return [
      { source: "/index.md", destination: "/md" },
      { source: "/projects.md", destination: "/md/projects" },
      { source: "/blogs.md", destination: "/md/blogs" },
      { source: "/projects/:slug([^/]+)\\.md", destination: "/md/projects/:slug" },
      { source: "/blogs/:slug([^/]+)\\.md", destination: "/md/blogs/:slug" },
    ];
  },
};

export default nextConfig;
