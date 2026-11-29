import { Field, Head } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { getEmailSettings } from "@/lib/email";
import { saveEmailSetup, sendTestEmail } from "../../actions";

const notes = {
  saved: ["admin-saved", "Email setup saved."],
  sent: ["admin-saved", "Test email sent. Check your inbox."],
  removed: ["admin-saved", "API key removed."],
};

export default async function EmailSetup({ searchParams }) {
  const { saved, failed } = await searchParams;
  const { apiKey, to, from } = await getEmailSettings();
  const { site } = await getContent();
  const fromEnv = Boolean(process.env.RESEND_API_KEY);

  return (
    <>
      <Head title="Email setup" text="Contact form messages are emailed to you through Resend. Its free plan covers 100 emails a day." />
      {notes[saved] ? <p className={notes[saved][0]} role="status">{notes[saved][1]}</p> : null}
      {failed ? <p className="admin-error" role="alert">The test email wasn't sent. Resend said: {failed}</p> : null}

      <div className="card">
        <h2>Get a Resend API key</h2>
        <ol className="steps">
          <li>Create a free account at <a href="https://resend.com/signup" target="_blank" rel="noopener noreferrer">resend.com</a> using the email address where you want to get messages.</li>
          <li>Open API Keys, create a key with "Sending access", and copy it.</li>
          <li>Paste it below and save, then send a test.</li>
        </ol>
      </div>

      <div className="card">
        <h2>Settings {apiKey ? <span className="pill">Key saved, ends in {apiKey.slice(-4)}</span> : <span className="pill pill-warn">No key yet</span>}</h2>
        <form action={saveEmailSetup} className="admin-form">
          {fromEnv ? (
            <p className="admin-hint">The key comes from the RESEND_API_KEY environment variable in Vercel.</p>
          ) : (
            <Field label={apiKey ? "Replace the API key" : "Resend API key"} name="apiKey" type="password" autoComplete="off" hint="Stored in your database and never shown again. Leave empty to keep the current key." />
          )}
          <Field label="Send messages to" name="to" type="email" value={to || site.email} hint="Without your own domain in Resend, this must be the email address of your Resend account." />
          <Field label="Send from" name="from" value={from} hint="Keep this as it is unless you've verified your own domain in Resend." />
          <button type="submit" className="btn btn-small">Save email setup</button>
        </form>
      </div>

      {apiKey ? (
        <div className="card form-actions">
          <form action={sendTestEmail}><button type="submit" className="btn btn-small btn-ghost">Send a test email</button></form>
          {!fromEnv ? (
            <form action={saveEmailSetup}><input type="hidden" name="remove" value="1" /><button type="submit" className="admin-danger" style={{ margin: 0 }}>Remove API key</button></form>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
