# Esports Team Todo

Coaches assign tasks to players on a shared esports team. Players see their own list and move tasks through `todo → doing → done`.

## Stack
- Vite + React + TypeScript + Tailwind
- Supabase (Postgres + Auth + RLS)
- Deploy: Vercel

## Local development

Requires Docker (for the Supabase CLI) and Node 20+.

```bash
npm install
supabase start
# copy the printed URL + anon key + service_role key into .env (see .env.example)
psql "$(supabase status -o json | jq -r .DB_URL)" -f supabase/schema.sql
npm run dev
```

## Tests

```bash
npm test
```

Tests run against the local Supabase instance and create/clean up users via the service-role key.

## Deploy to Vercel

1. Create a Supabase project at supabase.com (free tier is fine).
2. In the Supabase SQL editor, paste and run `supabase/schema.sql`.
3. Connect this repo to Vercel; framework preset = Vite.
4. In the Vercel project settings, add env vars:
   - `VITE_SUPABASE_URL` — from the Supabase project (Settings → API)
   - `VITE_SUPABASE_ANON_KEY` — from the Supabase project (Settings → API)
5. Deploy. The build runs `npm run build`; Vercel serves `dist/`.

The `SUPABASE_SERVICE_ROLE_KEY` is only used by tests and must never be set in the deployed app.

## Security model (one paragraph)

The browser talks directly to Supabase using the public anon key. Postgres RLS policies — not the client — decide who can read/write what. Coaches have full CRUD on tasks; players can read only their own assigned tasks and update only the `status` column (enforced by a `before update` trigger). Sign-up creates an auth user and a `profiles` row with the chosen role.
