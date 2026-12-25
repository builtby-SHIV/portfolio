# Portfolio — agent guide

Next.js 16 (App Router) · React 19 · Tailwind 4 · pnpm. Personal portfolio for Shiv.

Check work with `npx tsc --noEmit`, `npx eslint app lib` and `pnpm build`. Preview with `pnpm dev`
and look at both themes (the sun/moon toggle sets `.dark` on `<html>`).

## Layout

Every page is one framed column, `<Sheet>` (inner pages add `className="sheet-page"`), on the
page background. The sheet and page share one colour (`--bg`, `--page` in `globals.css`); dashed
"stitching" (`--stitch`) marks the column, and the background fades out before it reaches it. The column's width is `--sheet`, 640px on every page. On the landing page:

- `Background.tsx` is the background of every page, in the root layout: one canvas that runs an ode to Interstellar.
  `space/scene.ts` has a few stars (bent by the black hole; clicks leave stars, kept in localStorage) and
  `space/black-hole.ts` draws the black hole, which runs off the right edge.
  `space/endurance.ts` is the ring ship turning below it;
  `space/galaxy.ts` paints the Milky Way; `space/fight.ts` flies the dogfight and `space/ships.ts` holds the ship sprites.
  the same scene in a pale blue sky. Both skies are painted in `--page`, so scene and column are one surface; the content
  stays black, white and blue. Compose for the margins beside the sheet; the middle is hidden. Phones and reduced
  motion get a still frame.
- `space/sound.ts` plays `public/audio/interstellar.mp3`; if the file cannot be played it makes its own music in the
  browser. Off until the dock's speaker is pressed (`SoundToggle.tsx`).
- `Dock.tsx` is the bar at the bottom of every page (root layout): Home, contact links from `lib/profile.ts` and the
  site's only theme toggle. `Hatch.tsx` is the band of slanting lines that closes a section.
- Page changes use React's `<ViewTransition>`: `Sheet.tsx` fades pages and `MovingTitle.tsx` carries a project's or
  post's name from the lists into its page. Don't start page content at `opacity: 0`: it shows as a blank flash.
- Text sizes: only the six in `@theme` in `globals.css` (`text-xs`, `-sm`, `-base`, `-xl`, `-2xl`, `-3xl`), each with one job.
- Projects, Writing and the essays on the landing page are plain stacked lists (`.stack`): a name, and one fact on the right.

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
essays) lives in `lib/profile.ts` so the Markdown versions stay in sync with the page.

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
- Page background is `data-bg="scene"` on `<html>` (the space scene); leave it unless asked.
