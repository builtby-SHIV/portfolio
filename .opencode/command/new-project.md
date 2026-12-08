---
description: Add a new project with its diagram, isometric scene and thumbnail
---
Add a new project to the portfolio: $ARGUMENTS

Follow the "Adding a project" section of AGENTS.md exactly — all four parts (data entry, diagram,
isometric scene, thumbnail).

1. Read the project's GitHub repo (README and main source files) so the diagram and the scene match
   its real architecture.
2. Read `lib/projects.ts`, `app/components/iso.tsx`, `app/components/ProjectScene.tsx` and
   `app/components/ProjectIllustration.tsx`, and copy the style of the existing entries.
3. Add the entry, diagram, scene and thumbnail.
4. Run `npx tsc --noEmit`, `npx eslint app lib` and `pnpm build`, and fix anything they report.
5. Tell me what the scene and diagram show, so I can check them in `pnpm dev`.
