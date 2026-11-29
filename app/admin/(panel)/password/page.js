import { Field, Head } from "@/components/admin/ui";
import { changePassword } from "../../actions";

const errors = {
  current: "The current password isn't right. Try again.",
  short: "Use at least 8 characters for the new password.",
  mismatch: "The two new passwords don't match. Type them again.",
  locked: "Too many wrong passwords. Wait 15 minutes, then try again.",
};

export default async function Password({ searchParams }) {
  const { saved, error } = await searchParams;
  return (
    <>
      <Head title="Password" text="Changing it signs out every other device." />
      {saved ? <p className="admin-saved" role="status">Password changed.</p> : null}
      {errors[error] ? <p className="admin-error" role="alert">{errors[error]}</p> : null}
      <div className="card">
        <form action={changePassword} className="admin-form">
          <Field label="Current password" name="current" type="password" autoComplete="current-password" required />
          <Field label="New password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." required />
          <Field label="New password again" name="confirm" type="password" autoComplete="new-password" required />
          <button type="submit" className="btn btn-small">Change password</button>
        </form>
      </div>
    </>
  );
}
