"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import {
  MIN_LENGTH, createFirstPassword, endSession, passwordMatches, recordFailedAttempt,
  replacePassword, requireSignIn, startSession, tooManyAttempts,
} from "@/lib/auth";
import seedSite from "@/data/site.json";
import { getContent } from "@/lib/content";
import { saveEmailSetting, sendEmail } from "@/lib/email";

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
  if (await tooManyAttempts()) redirect("/admin/password?error=locked");
  if (!(await passwordMatches(formData.get("current") || ""))) {
    await recordFailedAttempt();
    redirect("/admin/password?error=current");
  }
  const password = String(formData.get("password") || "");
  if (password.length < MIN_LENGTH) redirect("/admin/password?error=short");
  if (password !== String(formData.get("confirm") || "")) redirect("/admin/password?error=mismatch");
  await replacePassword(password);
  await startSession();
  redirect("/admin/password?saved=1");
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
  if (!db) redirect("/admin/login");
  return db;
}

function done(section) {
  revalidatePath("/");
  redirect(`/admin/${section}?saved=1`);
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
  if (!row.title || !row.category) redirect(`/admin/projects/${number(formData, "id") || "new"}?error=missing`);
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
  if (!row.company || !row.role) redirect(`/admin/experience/${number(formData, "id") || "new"}?error=missing`);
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
  if (!row.title) redirect(`/admin/services/${number(formData, "id") || "new"}?error=missing`);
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

const TABLES = { projects: "projects", experience: "experiences", services: "services", messages: "messages" };

export async function deleteItem(formData) {
  const db = await ready();
  const section = text(formData, "section");
  const table = TABLES[section];
  const id = number(formData, "id");
  if (!table || !id) redirect("/admin");
  await db`delete from ${db(table)} where id = ${id}`;
  done(section);
}

export async function saveEmailSetup(formData) {
  await ready();
  if (formData.get("remove")) {
    await saveEmailSetting("resend_api_key", "");
    redirect("/admin/email?saved=removed");
  }
  const apiKey = text(formData, "apiKey");
  if (apiKey) await saveEmailSetting("resend_api_key", apiKey);
  if (formData.has("to")) await saveEmailSetting("contact_to", text(formData, "to"));
  if (formData.has("from")) await saveEmailSetting("contact_from", text(formData, "from"));
  redirect("/admin/email?saved=saved");
}

export async function sendTestEmail() {
  await ready();
  const { site } = await getContent();
  const result = await sendEmail({
    subject: "Test email from your portfolio",
    text: "Your contact form is connected. Messages sent from your portfolio will arrive like this one.",
    fallbackTo: site.email,
  });
  if (result.ok) redirect("/admin/email?saved=sent");
  redirect(`/admin/email?failed=${encodeURIComponent(result.error)}`);
}
