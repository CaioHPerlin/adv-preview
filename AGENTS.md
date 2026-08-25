# AGENTS.md

## Product

Perlin Adv is a small internal case-management CRUD. The initial release serves one lawyer with one manually provisioned account. Build the production system so its data model and boundaries can later support multiple independent lawyers.

## Architecture

- **Frontend:** Next.js App Router exported as a static site and deployed to Cloudflare Pages.
- **Backend platform:** Supabase Auth and Postgres accessed through `@supabase/supabase-js`.
- **Authorization:** Supabase Row Level Security (RLS) is the security boundary. Every `processos` row belongs to `auth.users` through `user_id`.
- **Availability helper:** a separate Cloudflare Worker Cron Trigger makes two minimal Supabase API requests daily. It is not a Next.js API route and has no public business endpoint.
- Do not introduce a VPS, a long-running Node server, Next.js API Routes, or server-only secrets for the initial CRUD.
- Do not use mock data, local storage, or local SQLite as production persistence.

## Deployment invariants

- Keep `next.config.mjs` configured for static export (`output: "export"`).
- Cloudflare Pages builds the site to `out/`.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` may reach browser code.
- Never expose `service_role`, Supabase secret keys, database passwords, or Cloudflare Worker secrets in browser code, committed files, screenshots, or logs.
- The keep-alive Worker is configured with Cloudflare secrets and calls a deliberately minimal endpoint/query. Keep it enabled while the production Supabase project uses the Free plan. Remove it only when the project is moved to a paid plan or deliberately retired.

## Authentication and authorization

- Accounts are provisioned manually by the maintainer; there is no public sign-up screen.
- Use Supabase email/password sign-in, persisted session handling, protected application routes/state, and real sign-out.
- Treat unauthenticated state as an application state, not a cosmetic screen.
- Do not rely on client-side filters for isolation.
- Keep RLS enabled on every user-owned table. Policies must target `authenticated` and validate both the current row and the resulting row for updates.
- Supabase publishable keys are safe in the frontend only because RLS is correct. Test the policies independently of UI behavior.

## Data and migrations

- Existing source-of-truth migration files live under `scripts/`.
- Add new database changes as ordered SQL migrations; never silently edit an already-applied production migration.
- Use `snake_case` in SQL and database columns, and map to TypeScript names at the data boundary if needed.
- Store timestamps as `timestamptz`.
- Process fields are user data: validate required names, process number, folder number, and normalise phone input before write.
- Do not add organizations/multi-tenancy tables before a real second tenant exists. When that happens, plan a dedicated migration from `user_id` ownership to organizations and memberships.

## Code organization

Keep business code modular and easy to navigate:

```text
app/                    route composition and global layout only
components/auth/        login/session presentation
components/processos/   process list, form, cards, table, feature UI
lib/supabase/           browser client and auth/session helpers
lib/processos/          queries, mapping, validation, and process types
scripts/                immutable SQL migrations
workers/keepalive/      isolated Cloudflare Worker Cron code/config
```

- Prefer small feature modules over a generic `components/` dumping ground.
- UI components do presentation and interaction; query/persistence code belongs in `lib/processos/`.
- Keep shared primitives in `components/ui/`; do not modify generated primitives unless necessary.
- Use TypeScript strictness. Avoid `any`, hidden global state, and duplicated type definitions.
- Use clear English names for files, functions, variables, types, commits, and branches. User-facing text remains Brazilian Portuguese.
- Keep comments rare and explain reasoning, not syntax.

## Git workflow

- All implementation work for this release stays on `feat/production-overhaul` until reviewed and ready to merge into `main`.
- Use Conventional Commits in English:
  - `feat(auth): add Supabase password sign-in`
  - `feat(processos): persist process CRUD`
  - `chore(deploy): configure static Cloudflare Pages build`
  - `docs: document production deployment`
- Keep commits focused and independently understandable. Do not mix refactors, styling, schema changes, and unrelated cleanup in one commit.
- Do not force-push, rewrite shared history, or commit secrets.

## Quality gate

Before declaring a change ready:

1. Run `pnpm lint`.
2. Run `pnpm build` and verify static export succeeds.
3. Verify login rejects invalid credentials and logout clears access.
4. Verify create, read, update, delete, search, and reload persistence for a real Supabase user.
5. Verify an unauthenticated client cannot read data.
6. Verify user A cannot read, update, or delete a row owned by user B through the Supabase API.
7. Verify the keep-alive Worker has no public route, logs failures safely, and its scheduled handler performs the expected minimal request.

## Scope control

Keep the first production release limited to authenticated process CRUD. Do not add billing, public registration, invitations, file uploads, deadlines, notifications, integrations, role management, or multi-office behavior unless explicitly requested.
