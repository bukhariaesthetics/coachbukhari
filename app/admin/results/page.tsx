import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, must, type Result } from "@/lib/db";
import { deleteResult, saveResult } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Results", robots: { index: false } };

export default async function Results() {
  await requireAdmin();
  const list = must(await db().from("results").select("*").order("created_at", { ascending: false })) as Result[];
  return (
    <AdminShell title="Client results">
      <p>Add only real clients who have agreed to be on the website.</p>
      <form action={saveResult} className="card stack">
        <label>Client name<input name="client_name" required maxLength={60} /></label>
        <label>Result <i>Optional</i><input name="outcome" placeholder="Lost 9 kg in 12 weeks" maxLength={100} /></label>
        <label>Their words<textarea name="quote" rows={3} required maxLength={600} /></label>
        <Submit busy="Adding">Add result</Submit>
      </form>
      {list.map((r) => (
        <article className="card" key={r.id}><b>{r.client_name}</b>{r.outcome && <p>{r.outcome}</p>}<p>{r.quote}</p>
          <form action={deleteResult}><input type="hidden" name="id" value={r.id} /><Submit className="btn small quiet" busy="Deleting">Delete</Submit></form></article>
      ))}
    </AdminShell>
  );
}
