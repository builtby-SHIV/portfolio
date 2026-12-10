/* Inline language logos sized to sit in a line of body text. */

export function TypeScriptIcon() {
  return (
    <svg viewBox="0 0 24 24" className="lang-icon" role="img" aria-label="TypeScript">
      <title>TypeScript</title>
      <rect width="24" height="24" rx="3.5" fill="#3178C6" />
      <text
        x="21.5"
        y="20.5"
        textAnchor="end"
        fill="#fff"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="-0.4"
      >
        TS
      </text>
    </svg>
  );
}

export function GoIcon() {
  return (
    <svg viewBox="0 0 42 24" className="lang-icon lang-icon-wide" role="img" aria-label="Go">
      <title>Go</title>
      {/* speed lines */}
      <path d="M1.5 9h7M0 12.5h7.5M3 16h5" stroke="#00ADD8" strokeWidth="1.8" strokeLinecap="round" />
      <text
        x="9"
        y="19.5"
        fill="#00ADD8"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="20"
        fontStyle="italic"
        fontWeight="800"
        letterSpacing="-0.5"
      >
        GO
      </text>
    </svg>
  );
}
