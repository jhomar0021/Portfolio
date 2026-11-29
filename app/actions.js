"use server";

import { headers } from "next/headers";
import { sql } from "@/lib/db";
import { getContent } from "@/lib/content";
import { sendEmail } from "@/lib/email";

const clean = (value, max) => String(value || "").trim().slice(0, max);

// Contact form: every message is saved to the database, then emailed.
export async function sendMessage(_previous, formData) {
  const values = {
    name: clean(formData.get("name"), 120),
    email: clean(formData.get("email"), 200),
    message: clean(formData.get("message"), 5000),
  };
  // A hidden field people never see; anything in it means a bot filled the form.
  if (formData.get("company")) return { ok: true };

  if (!values.name || !values.message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) {
    return { ok: false, error: "Add your name, a valid email and a message, then send again.", values };
  }
  const db = sql();
  if (!db) return { ok: false, error: "The form isn't connected yet. Email me directly instead.", values };

  const ip = ((await headers()).get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const [{ count }] = await db`
    select count(*)::int from messages where ip = ${ip} and created_at > now() - interval '10 minutes'`;
  if (count >= 3) return { ok: false, error: "You've sent a few messages already. Try again in 10 minutes.", values };

  const [{ id }] = await db`insert into messages ${db({ ...values, ip })} returning id`;
  const { site } = await getContent();
  const sent = await sendEmail({
    subject: `Portfolio message from ${values.name}`,
    text: `${values.message}\n\nFrom: ${values.name} <${values.email}>`,
    replyTo: values.email,
    fallbackTo: site.email,
  });
  if (sent.ok) await db`update messages set emailed = true where id = ${id}`;
  return { ok: true };
}
