import postgres from "postgres";

// Vercel's Neon integration sets DATABASE_URL (and POSTGRES_URL) on the project.
export const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

let client;
export function sql() {
  if (!databaseUrl) return null;
  if (!client) client = postgres(databaseUrl, { max: 1, idle_timeout: 20, prepare: false });
  return client;
}
