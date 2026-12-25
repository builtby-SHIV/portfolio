"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LINKS } from "@/lib/profile";
import SoundToggle from "./SoundToggle";
import ThemeToggle from "./ThemeToggle";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS: Record<string, ReactNode> = {
  Home: <path {...line} d="M3.5 10.5 12 3.5l8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5A1.5 1.5 0 0 1 3.5 19z" />,
  GitHub: (
    <path
      fill="currentColor"
      transform="translate(2.4 2.4) scale(1.2)"
      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
    />
  ),
  LinkedIn: (
    <path
      fill="currentColor"
      d="M4.2 9h3.4v11H4.2zM5.9 3.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9.8 9H13v1.5c.5-.9 1.7-1.8 3.4-1.8 3.6 0 4.2 2.3 4.2 5.3v6h-3.4v-5.3c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H9.8z"
    />
  ),
  X: <path fill="currentColor" d="M17.6 3.5h3l-6.6 7.5 7.7 10.2h-6l-4.8-6.2-5.4 6.2h-3l7-8L2.2 3.5h6.2l4.3 5.7zm-1.1 15.9h1.7L7.5 5.2H5.7z" />,
  Email: <path {...line} d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11A1.5 1.5 0 0 1 4.5 5zM3.5 6.5l8.5 6.5 8.5-6.5" />,
};

const CONTACTS = ["GitHub", "LinkedIn", "X", "Email"].flatMap((label) => LINKS.find((l) => l.label === label) ?? []);

const Icon = ({ name }: { name: string }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

/** The bar at the bottom of every page: home, ways to reach me, sound and the theme. */
export default function Dock() {
  const path = usePathname();
  return (
    <nav className="dock" aria-label="Main">
      <Link href="/" className="dock-item press" aria-label="Home" data-tip="Home" aria-current={path === "/" ? "page" : undefined}>
        <Icon name="Home" />
      </Link>
      <span className="dock-rule" aria-hidden="true" />
      {CONTACTS.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          className="dock-item press"
          aria-label={label}
          data-tip={label}
          {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
        >
          <Icon name={label} />
        </a>
      ))}
      <span className="dock-rule" aria-hidden="true" />
      <SoundToggle />
      <span className="dock-item" data-tip="Theme">
        <ThemeToggle />
      </span>
    </nav>
  );
}
