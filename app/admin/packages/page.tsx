import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { Submit } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db, must, type Package } from "@/lib/db";
import { savePackage } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Packages", robots: { index: false } };

function Editor({ p, sort }: { p?: Package; sort: number }) {
  return (
    <form action={savePackage} className="card stack">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid">
        <label>Name<input name="name" defaultValue={p?.name} required maxLength={60} /></label>
        <label>Price in PKR<input name="price_pkr" inputMode="numeric" defaultValue={p?.price_pkr ?? ""} /></label>
        <label>Duration<input name="duration" defaultValue={p?.duration} placeholder="3 months" maxLength={40} /></label>
        <label>Order<input name="sort" type="number" min={0} max={999} defaultValue={p?.sort ?? sort} /></label>
      </div>
      <label>Short description<input name="summary" defaultValue={p?.summary} maxLength={200} /></label>
      <label>What's included, one per line <i>Title | short description | value in PKR. Start with &quot;Bonus:&quot; to tag it.</i>
        <textarea name="features" rows={6} defaultValue={p?.features.join("\n")} placeholder={"Custom desi diet plan | Built around your home food | 15000\nBonus: Ramzan plan | Sehri and iftar guide | 5000"} /></label>
      <label>What they walk away with, one per line <i>Shown as ticks next to the price</i>
        <textarea name="outcomes" rows={4} defaultValue={p?.outcomes.join("\n")} placeholder={"A plan you can follow at home\nWeekly check-ins with your coach"} /></label>
      <p className="fine">Packages with the same name show as one plan with a choice of lengths (for example 1, 3 and 6 months). Put the duration like &quot;3 months&quot;. Tick Highlight on the length to recommend. Features and ticks are taken from the first length that has them.</p>
      <div className="row">
        <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active} />Show on website</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={p?.featured} />Highlight</label>
        <Submit busy="Saving">{p ? "Save package" : "Add package"}</Submit>
      </div>
    </form>
  );
}
export default async function Packages() {
  await requireAdmin();
  const list = must(await db().from("packages").select("*").order("sort")) as Package[];
  return <AdminShell title="Packages">{list.map((p) => <Editor key={p.id} p={p} sort={0} />)}<h2>New package</h2><Editor key={list.length} sort={list.length + 1} /></AdminShell>;
}
