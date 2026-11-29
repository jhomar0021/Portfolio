# Jhomar Altesin — Portfolio

Next.js site. All content (site text, services, projects, experience, skills) is stored in Postgres (Neon, via Vercel) and edited from a password-protected dashboard at `/admin`.

## How the database works

- Tables: `projects`, `experiences`, `skills`, `services`, `settings` (site text and links), plus `login_attempts` for sign-in rate limiting.
- `scripts/setup-db.mjs` runs before every build. It creates the tables and, only if a table is empty, loads the starting content from `/data/*.json`. It never overwrites existing rows.
- Until `DATABASE_URL` is set, the site shows the content in `/data` directly.

## Deploy on Vercel

1. Import this repo at vercel.com/new.
2. In the project, open **Storage → Create Database → Neon** and pick the Free plan. This adds `DATABASE_URL` to the project.
3. In **Settings → Environment Variables**, add `ADMIN_PASSWORD` (at least 12 characters). This is the dashboard password.
4. Redeploy. The build creates and fills the tables.

## Dashboard

Go to `/admin` and sign in with `ADMIN_PASSWORD`. Saving there updates the live site straight away. Sign-in is limited to 5 wrong passwords per 15 minutes. To change the password, change the environment variable and redeploy; that also signs out every session.

## Run locally

```
cp .env.example .env.local   # paste your Neon connection string
npm install
npm run db:setup
npm run dev
```
