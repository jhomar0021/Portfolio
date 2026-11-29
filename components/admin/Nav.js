"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase, FolderKanban, Inbox, KeyRound, LayoutDashboard, Mail, Sparkles, Type, Wrench,
} from "lucide-react";

const items = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/messages", "Messages", Inbox],
  ["/admin/site", "Site text", Type],
  ["/admin/services", "Services", Wrench],
  ["/admin/skills", "Skills", Sparkles],
  ["/admin/projects", "Projects", FolderKanban],
  ["/admin/experience", "Experience", Briefcase],
  ["/admin/email", "Email setup", Mail],
  ["/admin/password", "Password", KeyRound],
];

export default function Nav({ messageCount }) {
  const path = usePathname();
  return (
    <nav className="panel-nav" aria-label="Dashboard">
      {items.map(([href, label, Icon]) => {
        const current = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={current ? "page" : undefined}>
            <Icon size={18} aria-hidden="true" />
            {label}
            {href === "/admin/messages" && messageCount ? <span className="count">{messageCount}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
