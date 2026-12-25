"use client";

import { useEffect, useState } from "react";

/** Primary action: write an email, or copy the address with the attached button. */
export default function EmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard blocked: open the mail link instead, which also shows the address.
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <span className="email-button">
      <a href={`mailto:${email}`}>Email me</a>
      <button type="button" onClick={copy} aria-label="Copy email address">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          data-copied={copied}
        >
          <g className="icon-copy">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.75" />
            <path d="M10.5 3.2A1.7 1.7 0 0 0 9 2.5H4.2a1.7 1.7 0 0 0-1.7 1.7V9a1.7 1.7 0 0 0 .7 1.5" />
          </g>
          <path className="icon-check" d="m3.5 8.5 3 3 6-7" />
        </svg>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </span>
  );
}
