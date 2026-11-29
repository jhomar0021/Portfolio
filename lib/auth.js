import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { databaseUrl, sql } from "./db";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // one week
export const MIN_LENGTH = 8;

// The dashboard password is stored in the database (table admin_auth) as a
// salted scrypt hash. The password itself is never stored anywhere.
export async function storedHash() {
  const db = sql();
  if (!db) return null;
  const rows = await db`select password_hash from admin_auth where id = 1`;
  return rows[0]?.password_hash || null;
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(String(password), salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function matches(password, stored) {
  const [scheme, salt, hash] = String(stored).split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const given = scryptSync(String(password), salt, 64);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function passwordMatches(input) {
  const stored = await storedHash();
  return stored ? matches(input, stored) : false;
}

// Creates the first password. Does nothing (returns false) if one already exists.
export async function createFirstPassword(password) {
  const db = sql();
  if (!db) return false;
  const rows = await db`
    insert into admin_auth (id, password_hash) values (1, ${hashPassword(password)})
    on conflict (id) do nothing returning id`;
  return rows.length === 1;
}

export async function replacePassword(password) {
  await sql()`update admin_auth set password_hash = ${hashPassword(password)}, updated_at = now() where id = 1`;
}

// Sessions are signed with a key derived from the stored hash, so changing the
// password signs every other session out.
function sign(expires, stored) {
  const key = createHash("sha256").update(`session:${stored}:${databaseUrl}`).digest();
  return createHmac("sha256", key).update(String(expires)).digest("hex");
}

export async function isSignedIn() {
  const value = (await cookies()).get(COOKIE)?.value || "";
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const stored = await storedHash();
  if (!stored) return false;
  const expected = Buffer.from(sign(expires, stored));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function requireSignIn() {
  if (!(await isSignedIn())) redirect("/admin/login");
}

export async function startSession() {
  const stored = await storedHash();
  const expires = Date.now() + MAX_AGE * 1000;
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, stored)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

// At most 5 wrong passwords per address every 15 minutes.
export async function tooManyAttempts() {
  const db = sql();
  if (!db) return false;
  const ip = await clientIp();
  const [{ count }] = await db`
    select count(*)::int from login_attempts
    where ip = ${ip} and at > now() - interval '15 minutes'`;
  return count >= 5;
}

export async function recordFailedAttempt() {
  const db = sql();
  if (!db) return;
  await db`insert into login_attempts (ip) values (${await clientIp()})`;
  await db`delete from login_attempts where at < now() - interval '1 day'`;
}

async function clientIp() {
  const forwarded = (await headers()).get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim() || "unknown";
}
