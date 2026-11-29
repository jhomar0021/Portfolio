import { Head, Notices, Remove } from "@/components/admin/ui";
import { sql } from "@/lib/db";

const when = (date) =>
  new Date(date).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" });

export default async function Messages({ searchParams }) {
  const { saved } = await searchParams;
  const messages = await sql()`select id, name, email, message, emailed, created_at from messages order by created_at desc limit 200`;
  return (
    <>
      <Head title="Messages" text="Everything sent through the contact form, newest first. Times are Philippine time." />
      <Notices saved={saved} savedText="Message deleted." />
      <div className="card">
        {messages.length ? messages.map((m) => (
          <article key={m.id} className="message">
            <div className="message-head">
              <b>{m.name}</b>
              <a href={`mailto:${m.email}`}>{m.email}</a>
              <span>{when(m.created_at)}</span>
              {m.emailed ? <span className="pill">Emailed to you</span> : <span className="pill pill-warn">Not emailed</span>}
            </div>
            <p className="message-body">{m.message}</p>
            <Remove section="messages" id={m.id} />
          </article>
        )) : <p className="empty">No messages yet. They'll show here when someone uses the contact form.</p>}
      </div>
    </>
  );
}
