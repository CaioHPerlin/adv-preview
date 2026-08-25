# Production deployment

## Supabase

1. Create the Supabase project.
2. In the SQL Editor, apply `scripts/001_create_processos.sql`, then `scripts/002_secure_processos.sql`, in that order.
3. In Authentication, create the lawyer's email/password user manually. Do not enable public sign-up.
4. Add the Cloudflare Pages production URL and local development URL (for example, `http://localhost:3000`) to Authentication URL Configuration as redirect URLs.
5. Obtain the project URL and **publishable** key. Never use a service-role key in this app or Worker.

Verify RLS with two test users through the Supabase API: neither unauthenticated requests nor user B may select, update, or delete a row owned by user A.

## Cloudflare Pages

Connect this repository. Use `pnpm build` as the build command and `out` as the output directory. Add these production environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

For local development, copy `.env.example` to `.env.local` and fill in the same public values. These values are browser-visible by design; RLS protects data access.

## Keep-alive Worker

Follow [workers/keepalive/README.md](../workers/keepalive/README.md) separately after the Pages deployment. It needs `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as Cloudflare Worker secrets. Its scheduled query is subject to RLS and has no public route.
