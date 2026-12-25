---
description: Add a new project with its explanation diagram
---
Add a new project to the portfolio: $ARGUMENTS

Follow the "Adding a project" section of AGENTS.md exactly — both parts (data entry and
diagram).

1. Read the project's GitHub repo (README and main source files) so the diagram matches its real
   architecture.
2. Read `lib/projects.ts` and copy the style of the existing entries.
3. Add the entry and its diagram.
4. Run `npx tsc --noEmit`, `npx eslint app lib` and `pnpm build`, and fix anything they report.
5. Tell me what the diagram shows, so I can check it in `pnpm dev`.
