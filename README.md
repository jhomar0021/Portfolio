# Jhomar Altesin — Portfolio

Next.js site. Projects, experience and skills are stored in Postgres (Neon, via Vercel) and read at most once a minute, so content edits show up without a redeploy.

## How the database works

- Tables: `projects`, `experiences`, `skills` (each has a `sort_order` column).
- `scripts/setup-db.mjs` runs before every build. It creates the tables and, only if a table is empty, loads the starting content from `/data/*.json`. It never overwrites existing rows.
- Until `DATABASE_URL` is set, the site shows the content in `/data` directly.

## Deploy on Vercel

1. Import this repo at vercel.com/new.
2. In the project, open **Storage → Create Database → Neon** and pick the Free plan. This adds `DATABASE_URL` to the project.
3. Redeploy. The build creates and fills the tables.

To edit content afterwards, use the SQL editor or table view in the Neon console (open it from the Storage tab).

## Run locally

```
cp .env.example .env.local   # paste your Neon connection string
npm install
npm run db:setup
npm run dev
```
