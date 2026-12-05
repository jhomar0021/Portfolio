// Creates the tables and loads the starting content from /data.
// Runs before every build; safe to run again (it never overwrites existing rows).
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.log("[db] No DATABASE_URL set, skipping database setup.");
  process.exit(0);
}

const read = async (name) =>
  JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), "utf8"));

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

async function seedIfEmpty(table, rows) {
  const [{ count }] = await sql`select count(*)::int from ${sql(table)}`;
  if (count > 0) return;
  await sql`insert into ${sql(table)} ${sql(rows)}`;
  console.log(`[db] Seeded ${rows.length} rows into ${table}.`);
}

try {
  await sql`create table if not exists projects (
    id serial primary key,
    title text not null,
    category text not null,
    description text not null,
    built_with text[] not null default '{}',
    image text,
    link text,
    sort_order integer not null default 0
  )`;
  await sql`create table if not exists experiences (
    id serial primary key,
    company text not null,
    role text not null,
    duration text not null,
    highlights text[] not null default '{}',
    sort_order integer not null default 0
  )`;
  await sql`create table if not exists skills (
    id serial primary key,
    name text not null,
    sort_order integer not null default 0
  )`;
  await sql`create table if not exists services (
    id serial primary key,
    title text not null,
    text text not null,
    sort_order integer not null default 0
  )`;
  await sql`create table if not exists settings (
    key text primary key,
    value text not null default ''
  )`;
  await sql`create table if not exists admin_auth (
    id integer primary key check (id = 1),
    password_hash text not null,
    updated_at timestamptz not null default now()
  )`;
  await sql`create table if not exists messages (
    id serial primary key,
    name text not null,
    email text not null,
    message text not null,
    ip text not null default '',
    emailed boolean not null default false,
    created_at timestamptz not null default now()
  )`;
  await sql`create table if not exists private_settings (
    key text primary key,
    value text not null default ''
  )`;
  await sql`create table if not exists login_attempts (
    id serial primary key,
    ip text not null,
    at timestamptz not null default now()
  )`;

  await seedIfEmpty("projects", (await read("projects")).map((r, i) => ({
    title: r.title, category: r.category, description: r.description,
    built_with: r.builtWith, image: r.image, link: r.link, sort_order: i,
  })));
  await seedIfEmpty("experiences", (await read("experience")).map((r, i) => ({ ...r, sort_order: i })));
  await seedIfEmpty("skills", (await read("skills")).map((name, i) => ({ name, sort_order: i })));
  await seedIfEmpty("services", (await read("services")).map((r, i) => ({ ...r, sort_order: i })));

  // One-off content changes. Each runs once, so later edits in the dashboard are never undone.
  await sql`create table if not exists migrations (id text primary key, at timestamptz not null default now())`;
  const once = async (id, run) => {
    await sql.begin(async (tx) => {
      const added = await tx`insert into migrations (id) values (${id}) on conflict (id) do nothing returning id`;
      if (added.length) { await run(tx); console.log(`[db] Applied ${id}.`); }
    });
  };
  await once("2026-12-01-ai-skills", async (tx) => {
    for (const name of ["AI-Assisted Development", "Claude Code", "Codex"]) {
      await tx`insert into skills (name, sort_order)
                select ${name}, coalesce(max(sort_order), -1) + 1 from skills
                having not exists (select 1 from skills where lower(name) = lower(${name}))`;
    }
  });
  await once("2026-12-05-temporary123-experience", async (tx) => {
    const currentRole = (await read("experience")).find((job) => job.company === "Temporary 123");
    if (!currentRole) throw new Error("Temporary 123 experience is missing from the starting content.");
    const existing = await tx`select id from experiences where lower(btrim(company)) = lower(${currentRole.company})`;
    if (existing.length) return;
    const [{ sort_order }] = await tx`select coalesce(min(sort_order), 0) - 1 as sort_order from experiences`;
    await tx`insert into experiences ${tx({ ...currentRole, sort_order })}`;
  });

  // Settings: add any key that is missing, never change one that exists.
  const site = Object.entries(await read("site")).map(([key, value]) => ({ key, value }));
  await sql`insert into settings ${sql(site)} on conflict (key) do nothing`;

  console.log("[db] Database ready.");
} finally {
  await sql.end();
}
