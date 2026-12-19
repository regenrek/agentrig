# AgentRig Docs App

TanStack Start on Cloudflare Workers, built with the Cloudflare Vite plugin and deployed with Wrangler.

## Quick commands
```sh
pnpm dev                          # vp dev --port 5174 (local workerd runtime)
pnpm build                        # vp build
pnpm exec wrangler deploy --dry-run  # after a build: validate the upload without contacting Cloudflare
pnpm run deploy                   # vp build && wrangler deploy (production)
```

## Deployment
`wrangler.jsonc` is the only deployment: the Worker `agentrig-docs-prod` on the custom domain
`docs.agentrig.ai`. There are no preview or stage deployments. `workers_dev`, `preview_urls` and the
domain's `previews_enabled` are `false`, so the docs have no `workers.dev` or Preview URL.

## Env (.env.local, optional)
`VITE_BASE_URL`, `SITE_URL`

## Cloudflare auth
`pnpm exec wrangler login`, or `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the shell.
