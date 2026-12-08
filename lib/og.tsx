import { ImageResponse } from "next/og";
import { SITE } from "./site";

/* Share-card image (Open Graph / X) used by every opengraph-image.tsx route. */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function ogImage({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  const host = new URL(SITE.url).host;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#131313",
          backgroundImage:
            "radial-gradient(circle at 0% 0%, rgba(120,140,230,0.28), transparent 45%), radial-gradient(circle at 100% 100%, rgba(80,170,200,0.16), transparent 45%)",
          color: "#e6e6e6",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#9aa6e8" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#9aa6e8" }} />
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: title.length > 40 ? 64 : 80, lineHeight: 1.08, letterSpacing: -2, maxWidth: 1000 }}>
            {title}
          </div>
          {description && (
            <div style={{ fontSize: 30, lineHeight: 1.4, color: "#a8a8a8", maxWidth: 980 }}>
              {description.length > 150 ? `${description.slice(0, 147).trimEnd()}…` : description}
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#8c8c8c" }}>
          <span>{SITE.name}</span>
          <span>{host}</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
