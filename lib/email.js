import { sql } from "./db";

const RESEND_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";

// Email settings are private: they live in their own table and never reach the public page.
export async function getEmailSettings() {
  const db = sql();
  const rows = db ? await db`select key, value from private_settings` : [];
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    apiKey: process.env.RESEND_API_KEY || saved.resend_api_key || "",
    to: saved.contact_to || "",
    from: saved.contact_from || "Portfolio <onboarding@resend.dev>",
  };
}

export async function saveEmailSetting(key, value) {
  await sql()`insert into private_settings (key, value) values (${key}, ${value})
              on conflict (key) do update set value = excluded.value`;
}

// Sends through Resend. Returns { ok } or { ok: false, error } and never throws.
export async function sendEmail({ subject, text, replyTo, fallbackTo }) {
  const { apiKey, to, from } = await getEmailSettings();
  const recipient = to || fallbackTo;
  if (!apiKey || !recipient) return { ok: false, error: "Email isn't set up yet." };
  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [recipient], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    if (response.ok) return { ok: true };
    const body = await response.json().catch(() => ({}));
    return { ok: false, error: body.message || `Resend answered with status ${response.status}.` };
  } catch {
    return { ok: false, error: "Couldn't reach Resend." };
  }
}
