# Portfolio — agent guide

Next.js 16 (App Router) · React 19 · Tailwind 4 · pnpm. Personal portfolio for Shiv.

Check work with `npx tsc --noEmit`, `npx eslint app lib` and `pnpm build`. Preview with `pnpm dev`
and look at both themes (the sun/moon toggle sets `.dark` on `<html>`).

## Adding a project

A project needs **four** things. Do all four in one change.

| # | What | Where | Shown on |
|---|------|-------|----------|
| 1 | Data entry (text, tech, links, SEO title) | `lib/projects.ts` → `PROJECTS` | everywhere |
| 2 | Animated explanation diagram | `diagram` field of the same entry | `/projects/[slug]` |
| 3 | Isometric scene | `app/components/ProjectScene.tsx` → `SCENES` | landing page cards |
| 4 | Line-art thumbnail | `app/components/ProjectIllustration.tsx` → `ART` | `/projects` list |

Sitemap, share image (`opengraph-image.tsx`), structured data, metadata and the agent-facing
files (`/llms.txt`, `/llms-full.txt`, the `.md` page twins and Markdown 404s — `lib/agent.ts`;
the ARD manifest — `app/.well-known/ard.json`; WebMCP tools — `lib/webmcp.ts`) are generated from
`PROJECTS` and `content/blogs` automatically — don't touch them. Landing-page copy (intro, links,
toolkit, essays) lives in `lib/profile.ts` so the Markdown versions stay in sync with the page.

### 1. Data entry

Copy an existing entry. `slug` is the URL and the key for the scene and thumbnail. `seoTitle` reads
like `"Name: what it is, in what"` (e.g. `"Raft: a consensus key-value store in Go"`). `blurb` is one
line; `description` is 2–3 sentences; `href` is the GitHub repo.

### 2. Diagram (the animated explanation)

Model: `Diagram { nodes, edges, steps }` in `lib/projects.ts`, rendered by `ProjectDiagram.tsx`.

- Coordinates are in a **480×320** viewBox. Keep nodes inside it with ~16px margin and don't let
  them overlap. Typical node: `w: 84–100, h: 48–60`.
- 4–6 nodes. Put the entry point (client/user) on the left, storage at the bottom/right.
- `edges` are undirected pairs of node ids. **Every packet must travel along an edge.**
- 4–6 `steps`, each telling one part of the story in order: `title` (2–4 words), `body` (one or two
  plain sentences), `active` (node ids to highlight), `packets` (`{ from, to, delay? }`, delay in ms
  to sequence them), optional `labels` to change a node's sub-label for that step.
- Model the real architecture of the repo — read its README/code first; don't invent components.

### 3. Isometric scene (landing page card)

Built from the kit in `app/components/iso.tsx`. Study the four existing scenes before drawing.

- `P(x, y, z)` projects world → screen. World floor is the `<Plate />`: x and y from 0 to 200, top at z = 12.
  +x goes down-right on screen, +y goes down-left, +z goes up.
- `Box({ at: [x,y,z], size: [w,depth,h], f })` — fills: `p` paper, `a` accent (blue), `s` stone,
  `w` wood, `d` dark. `Cyl` for cylinders, `ring()` for flat circles.
- `Face({ on: "left" | "right" | "top", at })` draws flat 2D content (text, `rect`, `circle`, `path`)
  onto a box side. `left` = the face at `y + depth`, anchored at `[x, y+depth, z+h]`; `right` = the
  face at `x + w`, anchored at `[x+w, y+depth, z+h]`. Local units: x along the face, y downward.
- **Draw back-to-front** (smaller `x + y` first) — SVG has no depth buffer.
- Text: `className="t-sm"` (add `on-accent` on accent faces). Details: `hair` (thin line),
  `ink` (outline), `led`, `lit`, `screen`.
- Motion: only the existing classes in `globals.css` (`s-bob`, `s-float`, `s-blink`, `s-dash`,
  `s-pulse`, `s-spin`, `s-wave`, `s-lower`, `s-draw`…). Stagger with `style={d(ms)}`. Keep it
  subtle: one or two moving things per scene. Reduced motion is already handled globally.
- Register it: `SCENES["my-slug"] = [MyScene, top]`, where `top` is the viewBox y offset
  (usually −10 to −30) — lower it if a tall object gets clipped at the top.
- No dither, no gradients, no colours outside the palette variables — it must work in both themes.
- The scene should say what the project *is* at a glance (Raft = 3 servers + leader flag,
  Iron Bank = vault + tiered levels, Aakaar = mic + waveform, Scribbl = easel + players).

### 4. Thumbnail (`/projects` list)

Small line icon in `ProjectIllustration.tsx` → `ART[slug]`, on a **64×64** grid. Use only the theme
classes: `illo-line` (main strokes), `illo-faint` (secondary), `illo-accent` (one highlight),
`illo-soft` / `illo-fill` (light fill), `illo-dash` (dashed). No hard-coded colours. Add a one-line
comment above it saying what it depicts, like the others.

## Verifying

Open `/`, `/projects` and `/projects/<slug>` in both themes. Check: the scene isn't clipped, no
shapes poke through others (draw order), the diagram's packets follow the lines, and text fits in
nodes. Then run type-check, lint and build.

## House rules

- Don't add Claude/AI co-author trailers or attribution lines to commits.
- Page background is `data-bg="topo"` on `<html>`; leave it unless asked.
