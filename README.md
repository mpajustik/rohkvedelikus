# Physics Sim Server Starter

Starter project for a server-based physics simulation workflow using:

- Next.js App Router
- Supabase Auth + Postgres
- Vercel deployment
- GitHub source control

## Quick start

1. Create a new Supabase project.
2. Run the SQL schema from `supabase-schema.sql` in the Supabase SQL Editor.
3. Copy `.env.local.example` to `.env.local` and fill the values.
4. Install dependencies:

```bash
npm install
```

5. Run locally:

```bash
npm run dev
```

## Suggested first test flow

1. Go to `/login`
2. Sign in with magic link
3. Open `/teacher`
4. Create a session
5. Open the generated student URL
6. Submit a result
7. Return to the teacher page and refresh

## Important notes

- `SUPABASE_SERVICE_ROLE_KEY` must never be exposed to the browser.
- Student result submission is handled through a server route.
- Teacher reads are protected with Supabase RLS.
- This starter intentionally keeps the simulation UI simple so you can replace it with your richer simulator later.

## Files

- `supabase-schema.sql` — database schema and RLS policies
- `src/app/api/*` — route handlers
- `src/app/teacher/*` — teacher dashboard
- `src/app/student/[joinCode]/*` — student submission page
