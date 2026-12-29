import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { waLink } from "@/components/site";
import { CopyButton, Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, must, type Booking, type Package } from "@/lib/db";
import { fmtDay, fmtPkr, fmtTime } from "@/lib/slots";
import { requestPayment, reviewPayment, setStatus } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Calls", robots: { index: false } };
const STATUS = { booked: "Booked", completed: "Call done", no_show: "Didn't show", cancelled: "Cancelled" };
const PAY = { none: "", requested: "Waiting for payment", submitted: "Payment to check", approved: "Paid", rejected: "Payment rejected" };

export default async function Calls() {
  await requireAdmin();
  const c = db();
  const now = new Date().toISOString();
  const [up, past, check, packs] = await Promise.all([
    c.from("bookings").select("*").eq("status", "booked").gte("ends_at", now).order("starts_at").limit(200),
    c.from("bookings").select("*").or(`status.neq.booked,ends_at.lt.${now}`).neq("payment_status", "submitted").order("starts_at", { ascending: false }).limit(100),
    c.from("bookings").select("*").eq("payment_status", "submitted").order("starts_at"),
    c.from("packages").select("*").not("price_pkr", "is", null).order("sort"),
  ]);
  const checks = must(check) as Booking[];
  const priced = must(packs) as Package[];
  const proofs = new Map(await Promise.all(checks.map(async (b) => {
    const r = b.proof_path ? await c.storage.from("payment-proofs").createSignedUrl(b.proof_path, 600) : null;
    return [b.id, r?.data?.signedUrl] as const;
  })));

  const card = (b: Booking) => (
    <article key={b.id} className="card">
      <div className="row"><b>{fmtDay(b.starts_at)}, {fmtTime(b.starts_at)}</b><span className="tag">{STATUS[b.status]}</span>{PAY[b.payment_status] && <span className="tag">{PAY[b.payment_status]}</span>}</div>
      <p><b>{b.name}</b>, {b.city} ({b.gender}{b.age && `, ${b.age}`}{b.weight_kg && `, ${b.weight_kg} kg`})<br />{b.goal}. {b.experience}.{b.train_at && ` Trains: ${b.train_at.toLowerCase()}.`} Start: {b.start_when.toLowerCase()}.{b.plan_interest && <><br />Plan interest: <b>{b.plan_interest}</b></>}</p>
      {b.notes && <p className="pre">{b.notes}</p>}
      {b.package_name && <p>{b.package_name}: {fmtPkr(b.amount_pkr ?? 0)}</p>}
      <div className="row">
        <a className="btn small" href={waLink(b.phone, `Hi ${b.name}, this is Coach Bukhari's team about your call on ${fmtDay(b.starts_at)} at ${fmtTime(b.starts_at)}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
        {["requested", "rejected"].includes(b.payment_status) && <CopyButton text={`/pay/${b.token}`} label="Copy payment link" />}
        {b.status === "booked" && (["completed", "no_show", "cancelled"] as const).map((x) => (
          <form action={setStatus} key={x}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="status" value={x} /><Submit className="btn small quiet" busy="Saving">{x === "cancelled" ? "Cancel call" : STATUS[x]}</Submit></form>
        ))}
      </div>
      {b.payment_status === "submitted" && (
        <div className="row">
          {proofs.get(b.id) ? <a href={proofs.get(b.id)} target="_blank" rel="noreferrer">View screenshot</a> : <span>Screenshot could not be loaded</span>}
          {[["approved", "Approve payment"], ["rejected", "Reject"]].map(([v, l]) => (
            <form action={reviewPayment} key={v}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="decision" value={v} /><Submit className={v === "approved" ? "btn small" : "btn small quiet"} busy="Saving">{l}</Submit></form>
          ))}
        </div>
      )}
      {["none", "requested", "rejected"].includes(b.payment_status) && b.status !== "cancelled" && priced.length > 0 && (
        <form action={requestPayment} className="row">
          <input type="hidden" name="id" value={b.id} />
          <select name="package_id" defaultValue={b.package_id ?? ""} required aria-label="Package"><option value="" disabled>Choose package</option>{priced.map((p) => <option key={p.id} value={p.id}>{p.name}{p.duration && `, ${p.duration}`} ({fmtPkr(p.price_pkr!)})</option>)}</select>
          <Submit className="btn small quiet" busy="Saving">Create payment link</Submit>
        </form>
      )}
    </article>
  );
  const upcoming = (must(up) as Booking[]).filter((b) => b.payment_status !== "submitted");
  const older = must(past) as Booking[];
  return (
    <AdminShell title="Calls">
      {checks.length > 0 && <><h2>Payments to check</h2>{checks.map(card)}</>}
      <h2>Upcoming calls</h2>
      {upcoming.length ? upcoming.map(card) : <p>No upcoming calls. Check that your hours are set in Settings.</p>}
      {older.length > 0 && <><h2>Past and cancelled</h2>{older.map(card)}</>}
    </AdminShell>
  );
}
