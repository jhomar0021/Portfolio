import Link from "next/link";
import { Head } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { getEmailSettings } from "@/lib/email";
import { sql } from "@/lib/db";

export default async function Overview() {
  const { projects, experience, skills, services } = await getContent();
  const messages = await sql()`select id, name, message, created_at from messages order by created_at desc limit 3`;
  const [{ count }] = await sql()`select count(*)::int from messages`;
  const { apiKey } = await getEmailSettings();

  const stats = [
    ["/admin/messages", count, "Messages"],
    ["/admin/projects", projects.length, "Projects"],
    ["/admin/experience", experience.length, "Jobs"],
    ["/admin/skills", skills.length, "Skills"],
    ["/admin/services", services.length, "Services"],
  ];

  return (
    <>
      <Head title="Overview" text="Pick a section on the left to edit it. Changes show on the live site as soon as you save." />
      {!apiKey ? (
        <p className="admin-error" role="alert">
          Contact messages are saved here but not emailed to you yet. <Link href="/admin/email">Set up email</Link>
        </p>
      ) : null}
      <div className="stats">
        {stats.map(([href, number, label]) => (
          <Link key={href} href={href} className="stat"><b>{number}</b><span>{label}</span></Link>
        ))}
      </div>
      <div className="card">
        <h2>Latest messages</h2>
        {messages.length ? (
          <div className="rows">
            {messages.map((m) => (
              <Link key={m.id} href="/admin/messages" className="row">
                <span className="row-text">
                  <span className="row-title">{m.name}</span>
                  <span className="row-sub">{m.message}</span>
                </span>
                <span className="row-go">{new Date(m.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="empty">No messages yet. They'll show here when someone uses the contact form.</p>
        )}
      </div>
    </>
  );
}
