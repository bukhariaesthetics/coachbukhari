import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";

const NAV = [["/admin", "Dashboard"], ["/admin/leads", "Leads"], ["/admin/calls", "Calls"], ["/admin/packages", "Packages"], ["/admin/results", "Results"], ["/admin/settings", "Settings"]];

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <header className="bar admin">
        <nav>{NAV.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</nav>
        <form action={logout}><button className="link">Sign out</button></form>
      </header>
      <main className="wrap band stack"><h1>{title}</h1>{children}</main>
    </>
  );
}
