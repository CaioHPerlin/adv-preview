# Supabase keep-alive Worker

This Worker has only a scheduled handler; it intentionally defines no `fetch` handler and exposes no public business route.

From this directory, install dependencies and configure the two Worker secrets without putting their values in a file:

```sh
pnpm install
pnpm exec wrangler secret put SUPABASE_URL
pnpm exec wrangler secret put SUPABASE_PUBLISHABLE_KEY
pnpm exec wrangler deploy
```

The configured Cron Trigger runs at 03:17 and 15:17 UTC. Keep it enabled while the production Supabase project is on the Free plan.
