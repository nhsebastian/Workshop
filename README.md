# Calorie Tracker

A workshop demo: a single-screen calorie tracker that logs foods + calories
against a daily goal, persists to Supabase, and ships to Vercel.

## Stack
- Vite + React + TypeScript + Tailwind
- Supabase Postgres (browser-side via anon key)
- Vercel (static hosting)

## Identity & privacy
This app uses an anonymous UUID stored in `localStorage` as the user identity.
Every row carries that UUID as `user_id`. RLS is enabled on the `entries`
table but the policy is open to the `anon` role — anyone with the anon key
could query all rows. The privacy guarantee is "opaque UUID, not real auth."

For a production app, swap in Supabase Auth and a policy keyed to `auth.uid()`.

## Local development

```sh
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Tests

```sh
npm test
```

## Deploy

1. Create a Supabase project at https://supabase.com.
2. Open the SQL editor and run the contents of `supabase/schema.sql`.
3. Copy the project URL and the `anon` key from Project Settings → API.
4. Push this repo to GitHub.
5. Import the repo into Vercel. In the project settings, add env vars:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy. Vercel auto-detects Vite (`npm run build` → `dist/`).
