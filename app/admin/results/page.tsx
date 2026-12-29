import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, mediaUrl, must, type Result } from "@/lib/db";
import { deleteResult } from "../actions";
import ResultForm from "./form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Results", robots: { index: false } };

export default async function Results({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const [list, q] = await Promise.all([db().from("results").select("*").order("created_at", { ascending: false }).then((r) => must(r) as Result[]), searchParams]);
  return (
    <AdminShell title="Client results">
      <p>Add only real clients who have agreed to be on the website. The newest result is shown largest.</p>
      {q.saved && <p role="status" className="note">Result added.</p>}
      <ResultForm />
      {list.map((r) => (
        <article className="card" key={r.id}>
          <div className="row">
            {r.photo_path && <img src={mediaUrl(r.photo_path)} alt="" className="thumbimg" />}
            <div><b>{r.client_name}</b>{r.stat && <p>{r.stat}</p>}{r.outcome && <p>{r.outcome}</p>}</div>
          </div>
          <p>{r.quote}</p>
          <form action={deleteResult}><input type="hidden" name="id" value={r.id} /><Submit className="btn small quiet" busy="Deleting">Delete</Submit></form>
        </article>
      ))}
    </AdminShell>
  );
}
