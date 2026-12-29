import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { waLink } from "@/components/site";
import { Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, must, STAGE_LABEL, type Lead } from "@/lib/db";
import { fmtDay, fmtTime } from "@/lib/slots";
import { deleteLead, updateLead } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leads", robots: { index: false } };
const PAGE = 50;

export default async function Leads({ searchParams }: { searchParams: Promise<{ q?: string; stage?: string; page?: string }> }) {
  await requireAdmin();
  const p = await searchParams;
  const q = (p.q ?? "").trim().slice(0, 60);
  const stage = p.stage && p.stage in STAGE_LABEL ? p.stage : "";
  const page = Math.max(0, Number(p.page) || 0);
  let query = db().from("leads").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(page * PAGE, page * PAGE + PAGE - 1);
  if (stage) query = query.eq("stage", stage);
  if (q) {
    const safe = q.replace(/[,()*%\\]/g, " ");
    query = query.or(`name.ilike.%${safe}%,phone.ilike.%${safe.replace(/\D/g, "") || safe}%,city.ilike.%${safe}%`);
  }
  const r = await query;
  const list = must(r) as Lead[];
  const total = r.count ?? list.length;
  const link = (o: Record<string, string | number>) => "/admin/leads?" + new URLSearchParams(Object.entries({ q, stage, ...o }).filter(([, v]) => String(v) !== "" && String(v) !== "0").map(([k, v]) => [k, String(v)]));

  return (
    <AdminShell title="Leads">
      <p>Everyone who filled in their details, including people who left before picking a time. Follow up with them on WhatsApp.</p>
      <form className="row" action="/admin/leads">
        <input name="q" defaultValue={q} placeholder="Search name, phone or city" aria-label="Search" />
        <select name="stage" defaultValue={stage} aria-label="Stage"><option value="">All stages</option>{Object.entries(STAGE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className="btn small">Filter</button>
        {(q || stage) && <Link href="/admin/leads">Clear</Link>}
        <a className="btn small quiet" href={`/admin/leads/export?${new URLSearchParams({ q, stage })}`}>Download CSV</a>
      </form>
      <p className="fine">{total} lead{total === 1 ? "" : "s"}{stage && ` · ${STAGE_LABEL[stage as Lead["stage"]]}`}{q && ` · matching “${q}”`}</p>

      {list.map((l) => (
        <article key={l.id} className="card lead">
          <div className="row between">
            <div><b>{l.name}</b> · {l.city} · {l.gender}<br /><small>+{l.phone.replace(/^\+/, "")} · came {fmtDay(l.created_at)}, {fmtTime(l.created_at)}{l.source && ` · from ${l.source}`}</small></div>
            <span className={`tag st-${l.stage}`}>{STAGE_LABEL[l.stage]}</span>
          </div>
          <p>{l.goal}. {l.experience}.{l.train_at && ` Trains: ${l.train_at.toLowerCase()}.`} Start: {l.start_when.toLowerCase()}.</p>
          {(l.age || l.weight_kg || l.plan_interest) && <p>{[l.age && `Age ${l.age}`, l.weight_kg && `${l.weight_kg} kg`, l.plan_interest && `Plan interest: ${l.plan_interest}`].filter(Boolean).join(" · ")}</p>}
          {l.notes && <p className="pre"><i>Their note:</i> {l.notes}</p>}
          <form action={updateLead} className="lead-edit">
            <input type="hidden" name="id" value={l.id} />
            <select name="stage" defaultValue={l.stage} aria-label="Stage">{Object.entries(STAGE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <input name="admin_note" defaultValue={l.admin_note} maxLength={1000} placeholder="Your note, e.g. sent prices on Monday" aria-label="Your note" />
            <Submit className="btn small quiet" busy="Saving">Save</Submit>
          </form>
          <div className="row">
            <a className="btn small" href={waLink(l.phone, `Hi ${l.name}, this is Coach Bukhari's team. Thanks for your interest in coaching!`)} target="_blank" rel="noreferrer">WhatsApp</a>
            <form action={deleteLead}><input type="hidden" name="id" value={l.id} /><Submit className="link" busy="Deleting">Delete lead</Submit></form>
          </div>
        </article>
      ))}
      {!list.length && <p>No leads {q || stage ? "match this filter" : "yet. They appear here as soon as someone fills in their details"}.</p>}
      {total > PAGE && (
        <div className="row">
          {page > 0 && <Link className="btn small quiet" href={link({ page: page - 1 })}>Newer</Link>}
          <span className="fine">Page {page + 1} of {Math.ceil(total / PAGE)}</span>
          {(page + 1) * PAGE < total && <Link className="btn small quiet" href={link({ page: page + 1 })}>Older</Link>}
        </div>
      )}
    </AdminShell>
  );
}
