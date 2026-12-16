# TutorSathi

A mobile-first tutoring marketplace for Nepal. This private repository is the canonical source of truth.

## Current phase
Marketplace discovery and authentication foundation. The home page includes responsive tutor search; role-specific preview workspaces, sample tutor profiles, tuition request preview, and Supabase email/password authentication screens are present. Demo profiles are illustrative only; no live database, real tutor accounts or verified listings are connected yet.

## Stack
- Next.js App Router + TypeScript
- Supabase (Postgres/Auth/Storage) planned; not connected yet
- GitHub Actions for CI
- PWA-first; native packaging is a later phase

## Local development
1. Use Node.js 22 (required by the pinned Supabase JavaScript SDK).
2. Copy .env.example to .env.local only when configuring Supabase.
3. Run npm install, then npm run dev.
4. Open http://localhost:3000.

## Repository policy
All application source, migrations, private operational notes and configuration belong here. The separate public TutorSathi-Build repository is a temporary, minimal build mirror. Never copy secrets, private records, migrations or internal operations files there.

## Product and delivery notes
- [Product definition](docs/PRODUCT.md)
- [Marketplace MVP](docs/MARKETPLACE_MVP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Security and privacy](docs/SECURITY_AND_PRIVACY.md)
- [Authentication setup](docs/AUTH_SETUP.md)
- [Nepal compliance checklist](docs/NEPAL_COMPLIANCE.md)
- [Implementation status](docs/IMPLEMENTATION_STATUS.md)

Never commit secrets or expose service-role keys to browser code.


## Authentication foundation

- Supabase Auth uses cookie-based SSR sessions with `@supabase/ssr`.
- Configure only a dedicated TutorSathi Supabase project using `.env.local` values from `.env.example`.
- Apply the reviewed migration in `supabase/migrations/` only after verifying project ownership and isolation.
- Email confirmation redirect must include `/auth/callback` in the Supabase Auth URL allow list.
- Never expose a secret/service-role key in browser code or `NEXT_PUBLIC_` variables.
- The connected Supabase workspace currently contains a separate existing app project; it has not been modified. A separate TutorSathi project must be selected/created before connecting live authentication.
