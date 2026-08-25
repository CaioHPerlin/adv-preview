# Production overhaul plan

## Objective

Turn the existing visual Next.js prototype into a deployable, authenticated process CRUD for one lawyer. The application must persist data, prevent unauthorized access, remain available at no ongoing cost during the initial phase, and remain straightforward to extend later.

## Fixed decisions

| Area | Decision |
| --- | --- |
| Initial audience | One lawyer, one account |
| Account provisioning | Manual by maintainer; no public registration |
| Authentication | Supabase Auth, email and password |
| Database | Supabase Postgres |
| Data isolation | `processos.user_id` plus Supabase RLS |
| Web hosting | Cloudflare Pages, static Next.js export |
| Free-plan availability | Dedicated Cloudflare Worker Cron Trigger; two Supabase API calls per day |
| Application branch | `feat/production-overhaul` |
| Commit standard | Conventional Commits, in English |

## Delivery phases

### 1. Baseline and cleanup

- Create the production-overhaul branch and record project guidance.
- Remove mock data from the production execution path.
- Preserve the present visual flow where possible, but remove misleading behavior such as accepting every login.
- Install only the dependencies needed for the production integration.

**Acceptance:** the project has documented boundaries, builds locally, and no production screen is backed by mock state.

### 2. Supabase project and schema

- Create the Supabase project and record only public browser variables in local development configuration.
- Apply `scripts/001_create_processos.sql` through the Supabase SQL editor or CLI.
- Add a follow-up migration that:
  - scopes policies to `authenticated`;
  - makes update policies validate both `USING` and `WITH CHECK`;
  - adds reasonable indexes, including `user_id`;
  - adds an `updated_at` trigger if updates are not managed by application code.
- Create the lawyer's auth user manually and set an initial password/invitation flow.

**Acceptance:** unauthenticated requests cannot read rows; the lawyer can read only rows where `user_id = auth.uid()`.

### 3. Supabase client and real authentication

- Add a single browser Supabase client under `lib/supabase/`.
- Replace the prototype login with `signInWithPassword`.
- Restore an existing session on load and protect dashboard rendering while session resolution is pending.
- Implement real sign-out.
- Present authentication errors in Portuguese without leaking security-sensitive detail.
- Do not implement public sign-up.

**Acceptance:** only the manually created user can access the dashboard, invalid credentials are rejected, and a refresh retains a valid session.

### 4. Process persistence

- Move `Processo` types, row mapping, validation, and Supabase queries into `lib/processos/`.
- Refactor dashboard UI into feature modules under `components/processos/`.
- Implement load, create, edit, delete, search, loading, empty, and mutation-error states.
- Always let Supabase assign `user_id` via the authenticated context or explicitly assign the current authenticated user only where RLS permits it.
- Keep the existing user-facing labels and responsive card/table experience.

**Acceptance:** a newly created process survives reload; editing and deletion persist; search is correct; no record can be manipulated across user boundaries.

### 5. Static web deployment

- Configure Next.js static export.
- Confirm that no server-only Next feature or API Route is required.
- Connect the repository to Cloudflare Pages.
- Configure production variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Use build command `pnpm build` and output directory `out`.
- Add the Cloudflare Pages production URL and local URL to Supabase Auth redirect configuration as needed.

**Acceptance:** a push to the branch produces a preview deployment, and merging to `main` can publish the static app.

### 6. Supabase keep-alive Worker

- Add an isolated `workers/keepalive/` Worker project with a Cron Trigger.
- Schedule it twice daily at non-zero UTC minutes.
- Store Supabase URL and publishable key as Worker secrets; do not commit them.
- The scheduled handler performs one minimal Supabase query and emits safe success/failure logs.
- Do not expose a public route or a service-role key.
- Keep the Worker enabled while the production project is on the Supabase Free plan.

**Acceptance:** scheduled invocations succeed, a failed Supabase response is visible in Worker logs, and no public visitor can invoke business behavior through the Worker.

### 7. Verification and handoff

- Run lint and static build.
- Test the full auth and CRUD journey against the production-like Supabase project.
- Test RLS directly with two test users.
- Confirm the deployed app works after browser refresh and a fresh private window.
- Document the deployment variables, migration order, owner responsibilities, and how to provision a future user.
- Merge only after the client approves the functioning deployment.

**Acceptance:** the lawyer can use the CRUD through the deployed URL, the data persists, and user isolation is demonstrated.

## Operating rules

- The Supabase Free plan is not a contractual availability guarantee. The Worker is a cost-free operational mitigation for inactivity pausing.
- Upgrade Supabase before adding critical legal workflow, client document uploads, or a dependency on backups/availability guarantees.
- Keep a local export of the migration files and periodically export production data while on the Free plan.
- When a second independent lawyer is sold access, create a separate scoped plan to introduce organizations and memberships; do not bolt it onto the first-user migration.
