import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, getSettings, must } from "@/lib/db";
import type { Hours } from "@/lib/slots";
import { blockDate, unblockDate } from "../actions";
import { HoursForm, SettingsForm } from "./forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const [s, h, b, q] = await Promise.all([
    getSettings(), db().from("weekly_hours").select("*"), db().from("blocked_dates").select("day").order("day"), searchParams,
  ]);
  return (
    <AdminShell title="Settings">
      {q.saved && <p role="status" className="note">Saved.</p>}
      <h2>Weekly call hours, Pakistan time</h2>
      <HoursForm hours={must(h) as Hours[]} />
      <h2>Days off</h2>
      <form action={blockDate} className="row"><input type="date" name="day" required aria-label="Day off" /><Submit className="btn small quiet" busy="Saving">Block this day</Submit></form>
      {must(b).map((d) => <form action={unblockDate} className="row" key={d.day}><span>{d.day}</span><input type="hidden" name="day" value={d.day} /><Submit className="btn small quiet" busy="Saving">Unblock</Submit></form>)}
      <h2>Website and payments</h2>
      <SettingsForm s={s} base={process.env.SUPABASE_URL ?? ""} />
    </AdminShell>
  );
}
