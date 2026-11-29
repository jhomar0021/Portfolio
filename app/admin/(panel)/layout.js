import { ExternalLink, LogOut } from "lucide-react";
import Nav from "@/components/admin/Nav";
import { requireSignIn } from "@/lib/auth";
import { sql } from "@/lib/db";
import { signOut } from "../actions";

export const metadata = { title: "Portfolio dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }) {
  await requireSignIn();
  const [{ count }] = await sql()`select count(*)::int from messages`;

  return (
    <div className="panel">
      <aside className="panel-side">
        <div className="panel-brand">Jhomar Altesin<small>Portfolio dashboard</small></div>
        <Nav messageCount={count} />
        <div className="panel-foot">
          <a href="/" target="_blank" rel="noopener"><ExternalLink size={18} aria-hidden="true" />View site</a>
          <form action={signOut}><button type="submit"><LogOut size={18} aria-hidden="true" />Sign out</button></form>
        </div>
      </aside>
      <main className="panel-main"><div className="panel-inner">{children}</div></main>
    </div>
  );
}
