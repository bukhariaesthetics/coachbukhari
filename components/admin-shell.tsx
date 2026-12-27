import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <header className="bar admin">
        <nav><Link href="/admin">Bookings</Link><Link href="/admin/packages">Packages</Link><Link href="/admin/results">Results</Link><Link href="/admin/settings">Settings</Link></nav>
        <form action={logout}><button className="link">Sign out</button></form>
      </header>
      <main className="wrap band stack"><h1>{title}</h1>{children}</main>
    </>
  );
}
