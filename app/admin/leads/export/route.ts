import { requireAdmin } from "@/lib/auth";
import { db, must, STAGE_LABEL, type Lead } from "@/lib/db";

export const dynamic = "force-dynamic";

// Values starting with = + - @ are prefixed so Excel and Sheets don't run them as formulas.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  await requireAdmin();
  const u = new URL(req.url);
  const stage = u.searchParams.get("stage") ?? "";
  const q = (u.searchParams.get("q") ?? "").trim().slice(0, 60).replace(/[,()*%\\]/g, " ");
  let query = db().from("leads").select("*").order("created_at", { ascending: false }).limit(10000);
  if (stage in STAGE_LABEL) query = query.eq("stage", stage);
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q.replace(/\D/g, "") || q}%,city.ilike.%${q}%`);
  const rows = must(await query) as Lead[];
  const head = ["Date (Pakistan time)", "Name", "WhatsApp", "City", "Gender", "Age", "Weight (kg)", "Goal", "Training", "Trains at", "Plan interest", "Start", "Their note", "Source", "Stage", "Your note"];
  const pk = (iso: string) => new Date(Date.parse(iso) + 5 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");
  const body = rows.map((l) => [pk(l.created_at), l.name, l.phone, l.city, l.gender, l.age, l.weight_kg, l.goal, l.experience, l.train_at, l.plan_interest, l.start_when, l.notes, l.source, STAGE_LABEL[l.stage], l.admin_note].map(cell).join(","));
  const csv = "\uFEFF" + [head.map(cell).join(","), ...body].join("\r\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="coach-bukhari-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
