"use client";

import { useActionState } from "react";
import { sendMessage } from "@/app/actions";

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, null);

  if (state?.ok) {
    return (
      <p className="form-done" role="status">
        Message sent. I'll reply to the email address you gave.
      </p>
    );
  }
  const values = state?.values || {};

  return (
    <form action={action} className="contact-form">
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="c-name">Name</label>
          <input id="c-name" name="name" autoComplete="name" defaultValue={values.name} maxLength={120} required />
        </div>
        <div className="form-field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" autoComplete="email" defaultValue={values.email} maxLength={200} required />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="c-message">Message</label>
        <textarea id="c-message" name="message" rows={5} defaultValue={values.message} maxLength={5000} required />
      </div>
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state?.error ? <p className="form-error" role="alert">{state.error}</p> : null}
      <button type="submit" className="btn btn-light" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
