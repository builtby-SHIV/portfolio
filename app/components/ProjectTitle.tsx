import { ViewTransition } from "react";

/** A project's name. Wherever it appears on both the old and the new page, it travels
 *  between the two (see .morph in globals.css). Use it once per project per page. */
export default function ProjectTitle({ slug, children }: { slug: string; children: string }) {
  return (
    <ViewTransition name={`project-${slug}`} share="morph" default="none">
      <span className="inline-block">{children}</span>
    </ViewTransition>
  );
}
