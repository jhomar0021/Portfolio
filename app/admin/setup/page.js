import { redirect } from "next/navigation";
import { storedHash } from "@/lib/auth";
import { databaseUrl } from "@/lib/db";
import { createPassword } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Set a password | Portfolio dashboard", robots: { index: false } };

const errors = {
  short: "Use at least 8 characters.",
  mismatch: "The two passwords don't match. Type them again.",
};

// Shown once, while no dashboard password exists.
export default async function Setup({ searchParams }) {
  if (!databaseUrl || (await storedHash())) redirect("/admin/login");
  const { error } = await searchParams;

  return (
    <main className="admin admin-login">
      <form action={createPassword} className="admin-card">
        <h1>Set your dashboard password</h1>
        <p className="admin-hint">You'll use it to sign in at /admin. At least 8 characters.</p>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required autoFocus />
        <label htmlFor="confirm">Password again</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
        {errors[error] ? <p className="admin-error" role="alert">{errors[error]}</p> : null}
        <button type="submit" className="btn">Save password</button>
      </form>
    </main>
  );
}
