import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { db, must, STAGE_LABEL, type Booking, type Lead } from "@/lib/db";
import { fmtDay, fmtPkr, fmtTime } from "@/lib/slots";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");

export default async function Dashboard() {
  await requireAdmin();
  const c = db();
  const now = new Date().toISOString();
  // Up to 5,000 rows each is plenty for one coach; the numbers below are counted from these.
  const [leads, bookings] = await Promise.all([
    c.from("leads").select("id, created_at, name, phone, city, goal, source, stage").order("created_at", { ascending: false }).limit(5000).then((r) => must(r) as Lead[]),
    c.from("bookings").select("id, created_at, starts_at, ends_at, status, payment_status, amount_pkr, name").limit(5000).then((r) => must(r) as Booking[]),
  ]);
  const since = (d: number) => leads.filter((l) => l.created_at >= ago(d)).length;
  const done = bookings.filter((b) => b.status === "completed").length;
  const noShow = bookings.filter((b) => b.status === "no_show").length;
  const paid = bookings.filter((b) => b.payment_status === "approved");
  const revenue = paid.reduce((s, b) => s + (b.amount_pkr ?? 0), 0);
  const revenue30 = paid.filter((b) => b.starts_at >= ago(30)).reduce((s, b) => s + (b.amount_pkr ?? 0), 0);
  const upcoming = bookings.filter((b) => b.status === "booked" && b.ends_at >= now).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const toCheck = bookings.filter((b) => b.payment_status === "submitted").length;
  const booked = leads.filter((l) => l.stage !== "new").length;
  const clients = leads.filter((l) => l.stage === "client").length;
  const stages = Object.keys(STAGE_LABEL).map((k) => [k, leads.filter((l) => l.stage === k).length] as const);
  const sources = [...leads.reduce((m, l) => m.set(l.source || "unknown", (m.get(l.source || "unknown") ?? 0) + 1), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1]).slice(0, 8);

  const tiles: [string, string, string?][] = [
    ["Leads today", String(since(1))], ["Leads, last 7 days", String(since(7))], ["Leads, last 30 days", String(since(30))], ["All leads", String(leads.length)],
    ["Upcoming calls", String(upcoming.length)], ["Show-up rate", pct(done, done + noShow), `${done} done, ${noShow} no-show`],
    ["Paid clients", String(clients), `${pct(clients, leads.length)} of leads`], ["Revenue, last 30 days", fmtPkr(revenue30), `${fmtPkr(revenue)} all time`],
  ];
  return (
    <AdminShell title="Dashboard">
      {toCheck > 0 && <p className="note"><b>{toCheck} payment{toCheck > 1 ? "s" : ""} to check.</b> <Link href="/admin/calls">Open calls</Link></p>}
      <div className="tiles">{tiles.map(([l, v, s]) => <div key={l} className="tile"><small>{l}</small><b>{v}</b>{s && <span>{s}</span>}</div>)}</div>

      <div className="two">
        <section className="card">
          <h2>Funnel</h2>
          <div className="bars-h">
            {[["Filled in details", leads.length], ["Booked a call", booked], ["Became clients", clients]].map(([l, n]) => (
              <p key={l as string}><span>{l}</span><i style={{ width: pct(n as number, leads.length) === "–" ? "0%" : pct(n as number, leads.length) }} /><b>{n}</b></p>
            ))}
          </div>
          <h2>By stage</h2>
          <ul className="plain">{stages.map(([k, n]) => <li key={k}><Link href={`/admin/leads?stage=${k}`}>{STAGE_LABEL[k as Lead["stage"]]}</Link><b>{n}</b></li>)}</ul>
        </section>
        <section className="card">
          <h2>Where leads come from</h2>
          {sources.length ? <ul className="plain">{sources.map(([s, n]) => <li key={s}><span>{s}</span><b>{n}</b></li>)}</ul> : <p>No leads yet.</p>}
          <p className="fine">Add ?utm_source=instagram (or facebook, tiktok…) to links you share to see them here.</p>
        </section>
      </div>

      <div className="two">
        <section className="card">
          <div className="row between"><h2>Newest leads</h2><Link href="/admin/leads">See all</Link></div>
          {leads.length ? <ul className="plain">{leads.slice(0, 8).map((l) => (
            <li key={l.id}><span><b>{l.name}</b>, {l.city}<br /><small>{fmtDay(l.created_at)} · {l.goal}</small></span><span className={`tag st-${l.stage}`}>{STAGE_LABEL[l.stage]}</span></li>
          ))}</ul> : <p>No leads yet. They appear here as soon as someone fills in their details.</p>}
        </section>
        <section className="card">
          <div className="row between"><h2>Next calls</h2><Link href="/admin/calls">See all</Link></div>
          {upcoming.length ? <ul className="plain">{upcoming.slice(0, 8).map((b) => (
            <li key={b.id}><span><b>{b.name}</b></span><span>{fmtDay(b.starts_at)}, {fmtTime(b.starts_at)}</span></li>
          ))}</ul> : <p>No upcoming calls.</p>}
        </section>
      </div>
    </AdminShell>
  );
}
