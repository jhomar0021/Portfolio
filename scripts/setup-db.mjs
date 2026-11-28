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

  const [{ count: p }] = await sql`select count(*)::int from projects`;
  if (p === 0) {
    const rows = (await read("projects")).map((r, i) => ({
      title: r.title, category: r.category, description: r.description,
      built_with: r.builtWith, image: r.image, link: r.link, sort_order: i,
    }));
    await sql`insert into projects ${sql(rows)}`;
    console.log(`[db] Seeded ${rows.length} projects.`);
  }
  const [{ count: e }] = await sql`select count(*)::int from experiences`;
  if (e === 0) {
    const rows = (await read("experience")).map((r, i) => ({ ...r, sort_order: i }));
    await sql`insert into experiences ${sql(rows)}`;
    console.log(`[db] Seeded ${rows.length} experiences.`);
  }
  const [{ count: s }] = await sql`select count(*)::int from skills`;
  if (s === 0) {
    const rows = (await read("skills")).map((name, i) => ({ name, sort_order: i }));
    await sql`insert into skills ${sql(rows)}`;
    console.log(`[db] Seeded ${rows.length} skills.`);
  }
  console.log("[db] Database ready.");
} finally {
  await sql.end();
}
