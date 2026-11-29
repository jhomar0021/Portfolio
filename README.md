# Jhomar Altesin — Portfolio

Next.js site. All content (site text, services, projects, experience, skills) is stored in Postgres (Neon, via Vercel) and edited from a password-protected dashboard at `/admin`.

## How the database works

- Tables: `projects`, `experiences`, `skills`, `services`, `settings` (site text and links), `messages` (contact form submissions), `private_settings` (email setup), `admin_auth` (the dashboard password hash), plus `login_attempts` for sign-in rate limiting.
- `scripts/setup-db.mjs` runs before every build. It creates the tables and, only if a table is empty, loads the starting content from `/data/*.json`. It never overwrites existing rows.
- Until `DATABASE_URL` is set, the site shows the content in `/data` directly.

## Deploy on Vercel

1. Import this repo at vercel.com/new.
2. In the project, open **Storage → Create Database → Neon** and pick the Free plan. This adds `DATABASE_URL` to the project.
3. Redeploy. The build creates and fills the tables.
4. Open `/admin` on the site and choose the dashboard password.

## Dashboard

Go to `/admin`. The first visit asks you to choose a password (at least 8 characters); after that it asks you to sign in. Saving in the dashboard updates the live site straight away.

The password is stored in the database (table `admin_auth`) as a salted scrypt hash, never as plain text. Change it from the Password section of the dashboard; that signs out every other session. Sign-in is limited to 5 wrong passwords per 15 minutes.

Forgot the password? Open the database from Vercel's Storage tab, run `delete from admin_auth;` in the Neon SQL editor, then visit `/admin` to choose a new one.
