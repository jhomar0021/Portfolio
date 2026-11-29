import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { databaseUrl, sql } from "./db";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // one week
const MIN_LENGTH = 12;

// The dashboard password is the ADMIN_PASSWORD environment variable, set in Vercel.
export function passwordConfigured() {
  return (process.env.ADMIN_PASSWORD || "").length >= MIN_LENGTH;
}

const digest = (text) => createHash("sha256").update(text).digest();

function sessionKey() {
  return digest(`session:${process.env.ADMIN_PASSWORD}:${databaseUrl}`);
}

function sign(expires) {
  return createHmac("sha256", sessionKey()).update(String(expires)).digest("hex");
}

export function passwordMatches(input) {
  if (!passwordConfigured()) return false;
  return timingSafeEqual(digest(String(input)), digest(process.env.ADMIN_PASSWORD));
}

export async function isSignedIn() {
  if (!passwordConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value || "";
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function requireSignIn() {
  if (!(await isSignedIn())) redirect("/admin/login");
}

export async function startSession() {
  const expires = Date.now() + MAX_AGE * 1000;
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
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
