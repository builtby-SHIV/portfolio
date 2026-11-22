import ScrollReveal from "./components/ScrollReveal";
import HeroBanner from "./components/HeroBanner";
import Link from "next/link";
import { getAllBlogs } from "@/lib/blogs";

export default function Home() {
  const blogs = getAllBlogs();

  return (
    <main className="mx-auto max-w-180 px-5 pt-6 md:pt-10 pb-16 md:pb-24">

      {/* ── Hero ── */}
      <ScrollReveal className="mb-16 md:mb-20">
        <HeroBanner />
        <h1
          className="text-4xl md:text-5xl tracking-tight mb-3"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif", fontWeight: 400 }}
        >
          Shiv
        </h1>
        <p className="text-base md:text-lg" style={{ color: "var(--fg-muted)" }}>
          Building what I like · Open to internships · Ready to Freelance
        </p>
      </ScrollReveal>
      
      {/* ── About ── */}
      <ScrollReveal className="mb-14 md:mb-16 max-w-[65ch]">
        <p className="text-base leading-[1.8]" style={{ color: "var(--fg)" }}>
          I’m a CS undergraduate who enjoys backend and distributed systems,{" "}
          <br />
          particularly interested in the “why” behind systems—how they are
          designed, scaled, and made reliable in production. <br />
          <br />
          My projects take me deeper into backend
          engineering, distributed systems, and production-grade software.
          <br />
          <br /> Currently, I’m open to internship opportunities where I can
          contribute to real-world systems, learn from experienced engineers,
          and grow.
        </p>
      </ScrollReveal>

      <hr className="mb-14 md:mb-16" />

      {/* ── Skills ── */}
      <ScrollReveal className="mb-14 md:mb-16 text-left">
        <h2
          className="text-2xl mb-6 md:mb-8"
          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          ToolKit
        </h2>
        <div className="space-y-6 text-sm sm:text-base">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
            <span
              className="w-28 shrink-0 text-xs tracking-wider uppercase"
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                color: "var(--accent)",
              }}
            >
              LANGUAGES
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium" style={{ color: "var(--fg)" }}>
              <span>JavaScript</span>
              <span>TypeScript</span>
              <span>Python</span>
              <span>Go</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
            <span
              className="w-28 shrink-0 text-xs tracking-wider uppercase"
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                color: "var(--accent)",
              }}
            >
              FRONTEND
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium" style={{ color: "var(--fg)" }}>
              <span>React</span>
              <span>Next.js</span>
              <span>TanStack Query</span>
              <span>Tailwind CSS</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
            <span
              className="w-28 shrink-0 text-xs tracking-wider uppercase"
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                color: "var(--accent)",
              }}
            >
              BACKEND
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium" style={{ color: "var(--fg)" }}>
              <span>Node JS</span>
              <span>Express</span>
              <span>tRPC</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
            <span
              className="w-28 shrink-0 text-xs tracking-wider uppercase"
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                color: "var(--accent)",
              }}
            >
              DATABASES
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium" style={{ color: "var(--fg)" }}>
              <span>PostgreSQL</span>
              <span>MongoDB</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
            <span
              className="w-28 shrink-0 text-xs tracking-wider uppercase"
              style={{
                fontFamily: "var(--font-jetbrains), monospace",
                color: "var(--accent)",
              }}
            >
              EXTRA
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium" style={{ color: "var(--fg)" }}>
              <span>Drizzle</span>
              <span>Git</span>
            </div>
          </div>
        </div>
      </ScrollReveal>

      <hr className="mb-14 md:mb-16" />

      {/* ── Projects ── */}
      <ScrollReveal className="mb-14 md:mb-16">
        <div className="flex items-baseline justify-between mb-8 md:mb-10">
          <h2
            className="text-2xl"
            style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
          >
            Projects
          </h2>
          <Link
            href="/projects"
            className="text-xs uppercase tracking-wider transition-colors hover:underline"
            style={{
              fontFamily: "var(--font-jetbrains), monospace",
              color: "var(--fg-faint)",
            }}
          >
            View all
          </Link>
        </div>

        <article className="mb-10">
          <h3
            className="text-lg mb-1"
            style={{
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontWeight: 500,
            }}
          >
            <a
              href="https://github.com/builtby-SHIV/iron-bank"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Raft
            </a>
          </h3>
          <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
            Implementation of raft consensus algorithm on a simple key value store featuring data replication, leader election, snapshots for a lagging follower, write ahead logging for crash recovery and empty heartbeats from leader to all followers.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
            {["Go", "Protocol Buffers", "WAL"].map((tech, i, arr) => (
              <span key={tech} className="inline-flex items-center gap-x-2">
                <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                  {tech}
                </span>
                {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
              </span>
            ))}
          </div>
          <a
            href="https://github.com/builtby-SHIV/raft"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            GitHub 
          </a>
        </article>

        <hr className="mb-10" />

        <article className="mb-10">
          <h3
            className="text-lg mb-1"
            style={{
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontWeight: 500,
            }}
          >
            <a
              href="https://github.com/builtby-SHIV/iron-bank"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Iron Bank
            </a>
          </h3>
          <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
            A Log-Structured Merge-Tree (LSM) based key-value storage engine built
            from scratch in Go. Features write-ahead logging with CRC32 checksums,
            skip list–backed memtable, SSTables with bloom filters,
            and protobuf serialization.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
            {["Go", "Protocol Buffers", "LSM Tree", "WAL"].map((tech, i, arr) => (
              <span key={tech} className="inline-flex items-center gap-x-2">
                <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                  {tech}
                </span>
                {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
              </span>
            ))}
          </div>
          <a
            href="https://github.com/builtby-SHIV/iron-bank"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            GitHub 
          </a>
        </article>

        <hr className="mb-10" />

        <article className="mb-10">
          <h3
            className="text-lg mb-1"
            style={{
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontWeight: 500,
            }}
          >
            <a
              href="https://github.com/builtby-SHIV/aakaar"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Aakaar
            </a>
          </h3>
          <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
            Podcast recording platform for creators with an in-browser lightweight
            video editor. Combined studio to host, record, edit and export without
            leaving the browser.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
            {["NextJS", "TypeScript", "TurboRepo", "LiveKit"].map((tech, i, arr) => (
              <span key={tech} className="inline-flex items-center gap-x-2">
                <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                  {tech}
                </span>
                {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
              </span>
            ))}
          </div>
          <a
            href="https://github.com/builtby-SHIV/aakaar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            GitHub 
          </a>
        </article>

        <hr className="mb-10" />

        <article className="mb-10">
          <h3
            className="text-lg mb-1"
            style={{
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontWeight: 500,
            }}
          >
            <a
              href="https://github.com/builtby-SHIV/scribbl"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Scribbl
            </a>
          </h3>
          <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
            A Real-time, server authoritative multiplayer canvas-based draw and guess
            game with live syncing and late-joiner replay. Features live stroke-syncing
            with region-locked rooms (no Redis) for low-latency and Web-Worker
            flood-fill tool.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
            {["NextJS", "TypeScript", "Zustand", "Socket.IO"].map((tech, i, arr) => (
              <span key={tech} className="inline-flex items-center gap-x-2">
                <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                  {tech}
                </span>
                {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
              </span>
            ))}
          </div>
          <a
            href="https://github.com/builtby-SHIV/scribbl"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            GitHub 
          </a>
        </article>

        <hr className="mb-10" />

        <article>
          <h3
            className="text-lg mb-1"
            style={{
              fontFamily: "var(--font-newsreader), Georgia, serif",
              fontWeight: 500,
            }}
          >
            <a
              href="https://github.com/builtby-SHIV/sect"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Sect
            </a>
          </h3>
          <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
            Real-time messaging application for Instant bidirectional communication 
            powered by Socket.io for low-latency messaging. Debounced search to 
            quickly discover registered users and start conversations.
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
            {["ReactJS", "NodeJS", "ExpressJS", "MongoDB", "Zustand", "Socket.IO"].map((tech, i, arr) => (
              <span key={tech} className="inline-flex items-center gap-x-2">
                <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                  {tech}
                </span>
                {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
              </span>
            ))}
          </div>
          <a
            href="https://github.com/builtby-SHIV/sect"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm"
          >
            GitHub 
          </a>
        </article>
      </ScrollReveal>

      {/* ── Blogs / Writing ── */}
      {blogs.length > 0 && (
        <>
          <hr className="mb-14 md:mb-16" />

          <ScrollReveal className="mb-14 md:mb-16">
            <div className="flex items-baseline justify-between mb-8 md:mb-10">
              <h2
                className="text-2xl"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                Writing
              </h2>
              <Link
                href="/blogs"
                className="text-xs uppercase tracking-wider transition-colors hover:underline"
                style={{
                  fontFamily: "var(--font-jetbrains), monospace",
                  color: "var(--fg-faint)",
                }}
              >
                View all
              </Link>
            </div>

            <div className="space-y-10">
              {blogs.slice(0, 3).map((blog, index) => (
                <div key={blog.slug}>
                  {index > 0 && <hr className="mb-10" />}
                  <article>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
                      <span
                        className="text-xs tabular-nums"
                        style={{
                          fontFamily: "var(--font-jetbrains), monospace",
                          color: "var(--fg-faint)",
                        }}
                      >
                        {blog.date}
                      </span>
                      <span style={{ color: "var(--fg-faint)", fontSize: "0.8em" }}>·</span>
                      <span
                        className="text-xs"
                        style={{
                          fontFamily: "var(--font-jetbrains), monospace",
                          color: "var(--fg-faint)",
                        }}
                      >
                        {blog.readTime}
                      </span>
                    </div>

                    <h3
                      className="text-lg mb-1"
                      style={{
                        fontFamily: "var(--font-newsreader), Georgia, serif",
                        fontWeight: 500,
                      }}
                    >
                      <Link href={`/blogs/${blog.slug}`} className="hover:underline">
                        {blog.title}
                      </Link>
                    </h3>

                    <p className="text-sm mb-2 max-w-[65ch]" style={{ color: "var(--fg)" }}>
                      {blog.summary}
                    </p>

                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2" style={{ color: "var(--fg-faint)" }}>
                        {blog.tags.map((tech, i, arr) => (
                          <span key={tech} className="inline-flex items-center gap-x-2">
                            <span className="transition-colors duration-200 hover:text-[var(--fg)] cursor-default">
                              {tech}
                            </span>
                            {i < arr.length - 1 && <span className="select-none opacity-50">·</span>}
                          </span>
                        ))}
                      </div>
                    )}

                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="text-sm"
                    >
                      Read article
                    </Link>
                  </article>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </>
      )}

      <hr className="mb-14 md:mb-16" />

      {/* ── Contact ── */}
      <ScrollReveal className="pb-16 text-center">
        <p className="text-sm mb-5" style={{ color: "var(--fg-muted)" }}>
          Feel free to reach out — always happy to chat.
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <a href="mailto:shivshukla00514@gmail.com">Email</a>
          <a href="https://github.com/builtby-SHIV" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/shiv-shukla-97874427b/" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href="https://x.com/builtbyshiv" target="_blank" rel="noopener noreferrer">
            X
          </a>
          <a href="https://medium.com/@shiivv147" target="_blank" rel="noopener noreferrer">
            Medium
          </a>
        </nav>
      </ScrollReveal>
    </main>
  );
}