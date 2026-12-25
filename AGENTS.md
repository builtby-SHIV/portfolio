# Portfolio — agent guide

Next.js 16 (App Router) · React 19 · Tailwind 4 · pnpm. Personal portfolio for Shiv.

Check work with `npx tsc --noEmit`, `npx eslint app lib` and `pnpm build`. Preview with `pnpm dev`
and look at both themes (the sun/moon toggle sets `.dark` on `<html>`).

## Layout

Every page is one framed column, `<Sheet>` (inner pages add `className="sheet-page"`), on the
topo background. `--page` is the colour behind the sheet, `--bg` the sheet itself; both live in
`globals.css`. On the landing page:

- `DriveBanner.tsx` is the header, in pixel art: a 911 on a long drive down a coast road, sunset in light and
  moonlight with the lamps on in dark (colours: `--drive-*` in `globals.css`). `CRUISE` sets the speed; a click
  accelerates. Gulls cross the bay, and a kraken surfaces now and then (`KRAKEN_*` sets when). The ground below the road is `--bg`, so the scene runs into the page. It stops off screen and
  holds still for reduced motion.
- `Music.tsx` is the site's song, audio only. The `<audio>` is in the root layout so it plays on across pages; the
  header has its button and `PageTools.tsx` (top right of inner pages) a small one once it has been started. Title,
  file and start time are in `lib/song.ts`; the header button shows only when that file exists in `public`.
- `DitherFooter.tsx` is the footer: a dithered mountain range where the cursor moves the sun. It only
  redraws while the sun is moving. This is the one place on the site that uses dither.
- Page changes use React's `<ViewTransition>`: `Sheet.tsx` fades pages and `ProjectTitle.tsx` carries a project's
  name from the lists into its page. Don't start page content at `opacity: 0`: it shows as a blank flash.
- Projects sit in a ruled grid (`.cells` / `.cell`); an odd last project spans the full row.

## Adding a project

A project needs **two** things. Do both in one change. The site has no project illustrations.

| # | What | Where | Shown on |
|---|------|-------|----------|
| 1 | Data entry (text, tech, links, SEO title) | `lib/projects.ts` → `PROJECTS` | everywhere |
| 2 | Animated explanation diagram | `diagram` field of the same entry | `/projects/[slug]` |

Sitemap, share image (`opengraph-image.tsx`), structured data, metadata and the agent-facing
files (`/llms.txt`, `/llms-full.txt`, the `.md` page twins and Markdown 404s — `lib/agent.ts`;
the ARD manifest — `app/.well-known/ard.json`; WebMCP tools — `lib/webmcp.ts`) are generated from
`PROJECTS` and `content/blogs` automatically — don't touch them. Landing-page copy (intro, links,
toolkit, essays) lives in `lib/profile.ts` so the Markdown versions stay in sync with the page.

### 1. Data entry

Copy an existing entry. `slug` is the URL. `seoTitle` reads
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

## Verifying

Open `/`, `/projects` and `/projects/<slug>` in both themes. Check: the diagram's packets follow
the lines and text fits in nodes. Then run type-check, lint and build.

## House rules

- Don't add Claude/AI co-author trailers or attribution lines to commits.
- Page background is `data-bg="topo"` on `<html>`; leave it unless asked.
