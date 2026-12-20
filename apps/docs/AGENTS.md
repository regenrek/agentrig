# AgentRig Docs App

TanStack Start with Fumadocs, prerendered to a fully static site and served as Cloudflare
static assets with Wrangler. Production runs no Worker script, server functions or bindings.

## Quick commands
```sh
pnpm dev                          # vp dev --port 5174 (local Node dev server)
pnpm build                        # vp build: prerenders every page into dist/client
pnpm preview                      # wrangler dev --config wrangler.jsonc: serve dist/client locally like production
pnpm exec wrangler deploy --dry-run --config wrangler.jsonc  # after a build: validate the upload without contacting Cloudflare
pnpm run deploy                   # vp build && wrangler deploy --config wrangler.jsonc (production)
```

## Static build
- `vite.config.ts` prerenders `/`, every page reachable by links and the search index. Pages are
  written as `cli/init.html`, so public URLs have no trailing slash.
- `loadDocsPage` uses `staticFunctionMiddleware`: prerendering writes each result to
  `dist/client/__tsr/staticServerFnCache/`, and client navigation reads those files.
- Search runs in the browser against `/api/search.json` (Fumadocs static Orama index).
- The theme choice is stored only in `localStorage`.
- Old `/docs/...` links: the build writes `dist/client/_redirects` with one exact rule per page.
  Keep it free of wildcards and placeholders.
- Nothing may call a server at runtime. A new server function needs `staticFunctionMiddleware`
  and must only be called with inputs that are prerendered.

## Deployment
`wrangler.jsonc` is the only deployment: assets-only `agentrig-docs-prod` on the custom domain
`docs.agentrig.ai`. There are no preview or stage deployments. `workers_dev`, `preview_urls` and the
domain's `previews_enabled` are `false`, so the docs have no `workers.dev` or Preview URL.
Always pass `--config wrangler.jsonc`: without it Wrangler follows a stale generated
`.wrangler/deploy/config.json` from older builds.

## Env (.env.local, optional)
`VITE_BASE_URL`, `SITE_URL`

## Cloudflare auth
`pnpm exec wrangler login`, or `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the shell.
