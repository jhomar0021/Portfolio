import { redirect } from "next/navigation";
import { isSignedIn, passwordConfigured } from "@/lib/auth";
import { signIn } from "../actions";

export const metadata = { title: "Sign in | Portfolio dashboard", robots: { index: false } };

const errors = {
  wrong: "That password isn't right. Try again.",
  locked: "Too many wrong passwords. Wait 15 minutes, then try again.",
};

export default async function Login({ searchParams }) {
  if (await isSignedIn()) redirect("/admin");
  const { error } = await searchParams;
  const configured = passwordConfigured();

  return (
    <main className="admin admin-login">
      <form action={signIn} className="admin-card">
        <h1>Portfolio dashboard</h1>
        {configured ? (
          <>
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
            {errors[error] ? <p className="admin-error" role="alert">{errors[error]}</p> : null}
            <button type="submit" className="btn">Sign in</button>
          </>
        ) : (
          <p className="admin-error" role="alert">
            No dashboard password is set. In Vercel, open this project's Settings, then
            Environment Variables, add ADMIN_PASSWORD with at least 12 characters, and redeploy.
          </p>
        )}
        <a href="/">Back to the site</a>
      </form>
    </main>
  );
}
