"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import {
  MIN_LENGTH, createFirstPassword, endSession, passwordMatches, recordFailedAttempt,
  replacePassword, requireSignIn, startSession, tooManyAttempts,
} from "@/lib/auth";
import seedSite from "@/data/site.json";

export async function signIn(formData) {
  if (await tooManyAttempts()) redirect("/admin/login?error=locked");
  if (!(await passwordMatches(formData.get("password") || ""))) {
    await recordFailedAttempt();
    redirect("/admin/login?error=wrong");
  }
  await startSession();
  redirect("/admin");
}

// First-run only: sets the dashboard password when none exists yet.
export async function createPassword(formData) {
  const password = String(formData.get("password") || "");
  if (password.length < MIN_LENGTH) redirect("/admin/setup?error=short");
  if (password !== String(formData.get("confirm") || "")) redirect("/admin/setup?error=mismatch");
  if (!(await createFirstPassword(password))) redirect("/admin/login");
  await startSession();
  redirect("/admin");
}

export async function changePassword(formData) {
  await requireSignIn();
  if (await tooManyAttempts()) redirect("/admin?error=locked#password");
  if (!(await passwordMatches(formData.get("current") || ""))) {
    await recordFailedAttempt();
    redirect("/admin?error=current#password");
  }
  const password = String(formData.get("password") || "");
  if (password.length < MIN_LENGTH) redirect("/admin?error=short#password");
  if (password !== String(formData.get("confirm") || "")) redirect("/admin?error=mismatch#password");
  await replacePassword(password);
  await startSession();
  redirect("/admin?saved=password#password");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

const text = (formData, name) => String(formData.get(name) || "").trim();
const lines = (formData, name) =>
  String(formData.get(name) || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const number = (formData, name) => Number.parseInt(formData.get(name), 10) || 0;

// Links must be web addresses or paths on this site, never script URLs.
const safeUrl = (value) => (/^(https?:\/\/|\/(?!\/)|mailto:)/i.test(value) ? value : "");

async function ready() {
  await requireSignIn();
  const db = sql();
  if (!db) redirect("/admin?error=nodb");
  return db;
}

function done(section) {
  revalidatePath("/");
  redirect(`/admin?saved=${section}#${section}`);
}

export async function saveSite(formData) {
  const db = await ready();
  const urlKeys = new Set(["linkedin", "github", "facebook", "cv_url", "photo"]);
  const rows = Object.keys(seedSite).map((key) => {
    const value = text(formData, key);
    return { key, value: urlKeys.has(key) ? safeUrl(value) : value };
  });
  await db`insert into settings ${db(rows)}
           on conflict (key) do update set value = excluded.value`;
  done("site");
}

export async function saveProject(formData) {
  const db = await ready();
  const row = {
    title: text(formData, "title"),
    category: text(formData, "category"),
    description: text(formData, "description"),
    built_with: lines(formData, "builtWith"),
    image: safeUrl(text(formData, "image")),
    link: safeUrl(text(formData, "link")),
    sort_order: number(formData, "sortOrder"),
  };
  if (!row.title || !row.category) redirect("/admin?error=missing#projects");
  const id = number(formData, "id");
  if (id) await db`update projects set ${db(row)} where id = ${id}`;
  else await db`insert into projects ${db(row)}`;
  done("projects");
}

export async function saveExperience(formData) {
  const db = await ready();
  const row = {
    company: text(formData, "company"),
    role: text(formData, "role"),
    duration: text(formData, "duration"),
    highlights: lines(formData, "highlights"),
    sort_order: number(formData, "sortOrder"),
  };
  if (!row.company || !row.role) redirect("/admin?error=missing#experience");
  const id = number(formData, "id");
  if (id) await db`update experiences set ${db(row)} where id = ${id}`;
  else await db`insert into experiences ${db(row)}`;
  done("experience");
}

export async function saveService(formData) {
  const db = await ready();
  const row = {
    title: text(formData, "title"),
    text: text(formData, "text"),
    sort_order: number(formData, "sortOrder"),
  };
  if (!row.title) redirect("/admin?error=missing#services");
  const id = number(formData, "id");
  if (id) await db`update services set ${db(row)} where id = ${id}`;
  else await db`insert into services ${db(row)}`;
  done("services");
}

// Skills are edited as one list, one per line, in display order.
export async function saveSkills(formData) {
  const db = await ready();
  const rows = lines(formData, "skills").map((name, i) => ({ name, sort_order: i }));
  await db.begin(async (tx) => {
    await tx`delete from skills`;
    if (rows.length) await tx`insert into skills ${tx(rows)}`;
  });
  done("skills");
}

const TABLES = { projects: "projects", experience: "experiences", services: "services" };

export async function deleteItem(formData) {
  const db = await ready();
  const section = text(formData, "section");
  const table = TABLES[section];
  const id = number(formData, "id");
  if (!table || !id) redirect("/admin");
  await db`delete from ${db(table)} where id = ${id}`;
  done(section);
}
