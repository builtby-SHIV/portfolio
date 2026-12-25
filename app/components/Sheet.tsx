import { ViewTransition, type ReactNode } from "react";

/** The framed column every page sits in. On navigation the new sheet fades in over the
 *  old one (see .sheet-swap in globals.css), so the panel never goes empty in between. */
export default function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="sheet-swap" exit="sheet-swap" default="none">
      <main className={`sheet ${className}`}>{children}</main>
    </ViewTransition>
  );
}
