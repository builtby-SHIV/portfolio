import type { ReactNode } from "react";

/* Small line-art spot illustrations, one per project. Drawn on a 64×64 grid
 * with theme tokens (see .illo in globals.css), so they follow light/dark. */

const ART: Record<string, ReactNode> = {
  // Raft: a crowned leader replicating to two followers, each with its log.
  raft: (
    <>
      <path className="illo-accent illo-dash" d="M26.7 30.5 21.8 38.4M37.3 30.5 42.2 38.4" />
      <path className="illo-faint illo-dash" d="M25 46h14" />
      <circle className="illo-accent illo-soft" cx="32" cy="22" r="7" />
      <path className="illo-accent illo-fill" d="M27 13.5V8.5l2.5 2.5L32 7.5l2.5 3.5L37 8.5v5z" />
      <circle className="illo-line" cx="17" cy="46" r="6" />
      <circle className="illo-line" cx="47" cy="46" r="6" />
      <path className="illo-faint" d="M11 56h3M15.5 56h3M20 56h3M41 56h3M45.5 56h3M50 56h3" />
    </>
  ),

  // Iron Bank: memtable flushing into ever-wider sorted levels, bloom bits below.
  "iron-bank": (
    <>
      <rect className="illo-accent illo-soft" x="24" y="7" width="16" height="9" rx="2" />
      <path className="illo-accent" d="M32 19v4m-2.5-2.5L32 23l2.5-2.5" />
      <rect className="illo-line" x="20" y="26" width="24" height="6" rx="1.5" />
      <rect className="illo-line" x="14" y="36" width="36" height="6" rx="1.5" />
      <rect className="illo-line" x="8" y="46" width="48" height="6" rx="1.5" />
      <path className="illo-faint" d="M26 36v6M38 36v6M20 46v6M32 46v6M44 46v6" />
      <g className="illo-bits">
        {[0, 1, 0, 0, 1, 0, 1, 0].map((on, i) => (
          <rect
            key={i}
            className={on ? "illo-accent illo-fill" : "illo-faint"}
            x={13 + i * 5}
            y="56"
            width="3"
            height="3"
            rx=".75"
          />
        ))}
      </g>
    </>
  ),

  // Aakaar: a studio mic broadcasting, over an editing timeline with a playhead.
  aakaar: (
    <>
      <rect className="illo-accent illo-soft" x="26" y="8" width="12" height="22" rx="6" />
      <path className="illo-faint" d="M29.5 15h5M29.5 19h5M29.5 23h5" />
      <path className="illo-line" d="M21 24a11 11 0 0 0 22 0M32 35v7M26 42h12" />
      <path className="illo-accent" d="M15 14q-4 7 0 14M49 14q4 7 0 14" />
      <path className="illo-faint" d="M10 11q-6 10 0 20M54 11q6 10 0 20" />
      <rect className="illo-line" x="9" y="49" width="15" height="6" rx="1.5" />
      <rect className="illo-line" x="26" y="49" width="11" height="6" rx="1.5" />
      <rect className="illo-line" x="39" y="49" width="16" height="6" rx="1.5" />
      <path className="illo-accent" d="M33 46v12" />
    </>
  ),

  // Scribbl: a shared canvas mid-drawing, the pencil, and a guess bubble.
  scribbl: (
    <>
      <rect className="illo-line illo-bg" x="7" y="8" width="42" height="34" rx="4" />
      <circle className="illo-faint" cx="39" cy="17" r="3.5" />
      <path className="illo-accent" d="M13 34c3-11 9-12 12-5s9 7 15 3" />
      <g transform="translate(40 32) rotate(40)">
        <rect className="illo-line illo-bg" x="5" y="-2.75" width="17" height="5.5" rx="1" />
        <path className="illo-line illo-bg" d="M5 -2.75 0 0l5 2.75" />
        <path className="illo-faint" d="M17.5 -2.75v5.5" />
      </g>
      <path
        className="illo-line illo-bg"
        d="M14.5 47h16a4.5 4.5 0 0 1 0 9h-12l-4 3.5v-3.8a4.5 4.5 0 0 1 0-8.7z"
      />
      <path className="illo-accent" d="M18 51.5h.01M22.5 51.5h.01M27 51.5h.01" />
    </>
  ),
};

export default function ProjectIllustration({ slug, className = "" }: { slug: string; className?: string }) {
  const art = ART[slug];
  if (!art) return null;
  return (
    <span className={`illo ${className}`} aria-hidden="true">
      <svg viewBox="0 0 64 64" className="block h-full w-full">
        {art}
      </svg>
    </span>
  );
}
