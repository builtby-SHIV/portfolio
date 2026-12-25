import { ViewTransition } from "react";

/** The name of a project or post. Wherever it appears on both the old and the new page, it travels
 *  between the two (see .morph in globals.css). Use each `id` once per page. */
export default function MovingTitle({ id, children }: { id: string; children: string }) {
  return (
    <ViewTransition name={id} share="morph" default="none">
      <span className="inline-block">{children}</span>
    </ViewTransition>
  );
}
