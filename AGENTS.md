<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## This site, in short

`https://chessview.org`, public repository (AGPL): no private data, evidence or key goes into it. The data comes from `chessview.org-backend`.

- **Before a push:** `npm run lint && npm test && npm run smoke:local`. Node 24. Browser tests (`npm run test:maps:e2e`) only when the map changes.
- **Release:** a push to `main` is the release (kingdom-deploy, app `chessview-web`). Confirm with
  `py -3 C:\Kingdom\Court\Deploy\wait_release.py chessview-web`. Push an API change this needs first.
- Pages, languages, addresses and settings: `README.md`. The production guard: `ops/production-guard/`.
