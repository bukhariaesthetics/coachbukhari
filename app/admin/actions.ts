"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, credentialsMatch, requireAdmin, startSession } from "@/lib/auth";
import { db, isLive, must, underLimit } from "@/lib/db";
import { readImage } from "@/lib/images";
import { sendEmail } from "@/lib/alerts";
import { normalisePhone } from "@/lib/slots";
import { parseVideo } from "@/lib/video";
import type { FormState } from "../actions";

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);
const ok = (r: { error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); };
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n) || lo));

export async function login(_: FormState, f: FormData): Promise<FormState> {
  if (!isLive()) return { error: "Connect the database first." };
  if (!(await underLimit("login", 8, 15))) return { error: "Too many attempts. Try again in 15 minutes." };
  if (!credentialsMatch(String(f.get("email") ?? ""), String(f.get("password") ?? ""))) return { error: "That email or password is not right." };
  await startSession();
  redirect("/admin");
}
export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function setStatus(f: FormData) {
  await requireAdmin();
  ok(await db().from("bookings").update({ status: str(f, "status") }).eq("id", str(f, "id")));
  revalidatePath("/admin/calls");
}
export async function requestPayment(f: FormData) {
  await requireAdmin();
  const c = db();
  const p = must(await c.from("packages").select("id, name, duration, price_pkr").eq("id", str(f, "package_id")).single());
  if (!p.price_pkr) throw new Error("Set a price for this package first.");
  ok(await c.from("bookings").update({
    package_id: p.id, package_name: p.duration ? `${p.name} (${p.duration})` : p.name, amount_pkr: p.price_pkr, payment_status: "requested",
  }).eq("id", str(f, "id")).in("payment_status", ["none", "requested", "rejected"]));
  revalidatePath("/admin/calls");
}
export async function reviewPayment(f: FormData) {
  await requireAdmin();
  const next = str(f, "decision") === "approved" ? "approved" : "rejected";
  const r = must(await db().from("bookings").update({ payment_status: next }).eq("id", str(f, "id")).eq("payment_status", "submitted").select("phone"));
  if (next === "approved" && r[0]) ok(await db().from("leads").update({ stage: "client", updated_at: new Date().toISOString() }).eq("phone", r[0].phone));
  revalidatePath("/admin/calls");
}

export async function savePackage(f: FormData) {
  await requireAdmin();
  const price = Number(str(f, "price_pkr").replace(/[^\d]/g, ""));
  const row = {
    name: str(f, "name", 60) || "Untitled package", summary: str(f, "summary", 200), duration: str(f, "duration", 40),
    price_pkr: price > 0 && price < 100_000_000 ? price : null,
    features: str(f, "features", 4000).split("\n").map((x) => x.trim()).filter(Boolean),
    outcomes: str(f, "outcomes", 2000).split("\n").map((x) => x.trim()).filter(Boolean),
    featured: f.has("featured"), active: f.has("active"), sort: clamp(Number(str(f, "sort")), 0, 999),
  };
  const id = str(f, "id");
  ok(id ? await db().from("packages").update(row).eq("id", id) : await db().from("packages").insert(row));
  revalidatePath("/admin/packages");
}
/** Uploads an image to the public site-media bucket and returns its path. */
async function uploadMedia(file: FormDataEntryValue | null, folder: string) {
  const img = await readImage(file, folder);
  if (!img) return null;
  must(await db().storage.from("site-media").upload(img.path, img.buf, { contentType: img.type }));
  return img.path;
}
async function removeMedia(path: string) {
  if (path) await db().storage.from("site-media").remove([path]);
}

export async function saveResult(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const row = { client_name: str(f, "client_name", 60), quote: str(f, "quote", 600), outcome: str(f, "outcome", 100), stat: str(f, "stat", 20) };
  if (!row.client_name || !row.quote) return { error: "Add the client's name and their words." };
  let photo_path = "";
  try { photo_path = (await uploadMedia(f.get("photo"), "results")) ?? ""; } catch (e) { return { error: (e as Error).message }; }
  ok(await db().from("results").insert({ ...row, photo_path }));
  redirect("/admin/results?saved=1");
}
export async function deleteResult(f: FormData) {
  await requireAdmin();
  const r = must(await db().from("results").delete().eq("id", str(f, "id")).select("photo_path"));
  for (const x of r) await removeMedia(x.photo_path);
  revalidatePath("/admin/results");
}

export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const video_url = str(f, "video_url"), wa = str(f, "whatsapp", 30), ig = str(f, "instagram_url"), pixel = str(f, "meta_pixel_id", 30);
  const whatsapp = wa ? normalisePhone(wa) : "";
  if (video_url && !parseVideo(video_url)) return { error: "Use a YouTube, Vimeo or .mp4 link for the video." };
  if (whatsapp === null) return { error: "That WhatsApp number is not valid." };
  if (ig && !/^https:\/\/(www\.)?instagram\.com\//.test(ig)) return { error: "The Instagram link should start with https://instagram.com/" };
  if (pixel && !/^\d{8,20}$/.test(pixel)) return { error: "The Meta Pixel ID should be numbers only." };
  const total = clamp(Number(str(f, "spots_total")), 0, 999);
  const left = Math.min(total, clamp(Number(str(f, "spots_left")), 0, 999));
  const current = must(await db().from("settings").select("coach_photo").eq("id", 1).single());
  let coach_photo = current.coach_photo as string;
  try {
    const up = await uploadMedia(f.get("coach_photo_file"), "coach");
    if (up || f.has("remove_photo")) { await removeMedia(coach_photo); coach_photo = up ?? ""; }
  } catch (e) { return { error: (e as Error).message }; }
  ok(await db().from("settings").update({
    video_url, whatsapp, instagram_url: ig, meta_pixel_id: pixel, coach_bio: str(f, "coach_bio", 1500),
    coach_name: str(f, "coach_name", 60) || "Coach Bukhari", coach_quote: str(f, "coach_quote", 200), coach_photo,
    hero_badge: str(f, "hero_badge", 80), spots_total: total, spots_left: left,
    ig_name: str(f, "ig_name", 60), ig_posts: str(f, "ig_posts", 12), ig_followers: str(f, "ig_followers", 12), ig_following: str(f, "ig_following", 12),
    call_minutes: clamp(Number(str(f, "call_minutes")), 10, 180),
    notice_hours: clamp(Number(str(f, "notice_hours")), 0, 168),
    days_ahead: clamp(Number(str(f, "days_ahead")), 1, 60),
    bank_details: str(f, "bank_details"), jazzcash_details: str(f, "jazzcash_details"), easypaisa_details: str(f, "easypaisa_details"),
  }).eq("id", 1));
  redirect("/admin/settings?saved=1");
}
export async function saveHours(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const min = (v: string) => { const m = /^(\d\d):(\d\d)$/.exec(v); return m ? +m[1] * 60 + +m[2] : -1; };
  const on = [], off = [];
  for (let weekday = 0; weekday < 7; weekday++) {
    if (!f.has(`on${weekday}`)) { off.push(weekday); continue; }
    const start_min = min(str(f, `start${weekday}`));
    const end_min = min(str(f, `end${weekday}`)) || 1440; // 00:00 as an end time means midnight
    if (start_min < 0 || end_min <= start_min) return { error: "Each end time must be later than its start time." };
    on.push({ weekday, start_min, end_min });
  }
  const c = db();
  if (on.length) ok(await c.from("weekly_hours").upsert(on));
  if (off.length) ok(await c.from("weekly_hours").delete().in("weekday", off));
  redirect("/admin/settings?saved=1");
}
export async function blockDate(f: FormData) {
  await requireAdmin();
  const day = str(f, "day");
  if (/^\d{4}-\d\d-\d\d$/.test(day)) ok(await db().from("blocked_dates").upsert({ day }));
  revalidatePath("/admin/settings");
}
export async function unblockDate(f: FormData) {
  await requireAdmin();
  ok(await db().from("blocked_dates").delete().eq("day", str(f, "day")));
  revalidatePath("/admin/settings");
}

const STAGES = ["new", "booked", "contacted", "client", "lost"];
export async function updateLead(f: FormData) {
  await requireAdmin();
  const stage = str(f, "stage");
  ok(await db().from("leads").update({
    ...(STAGES.includes(stage) && { stage }), admin_note: str(f, "admin_note", 1000), updated_at: new Date().toISOString(),
  }).eq("id", str(f, "id")));
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}
export async function deleteLead(f: FormData) {
  await requireAdmin();
  ok(await db().from("leads").delete().eq("id", str(f, "id")));
  revalidatePath("/admin/leads");
}

export async function testAlert(_: FormState): Promise<FormState & { ok?: boolean }> {
  await requireAdmin();
  if (!(await underLimit("alert-test", 5, 60))) return { error: "Too many test emails. Try again in an hour." };
  const err = await sendEmail("Test: lead alerts are working", "<p style=\"font-family:Arial,sans-serif\">This is a test from your Coach Bukhari website. New leads, booked calls and payment screenshots will arrive like this.</p>");
  return err ? { error: err } : { error: "", ok: true };
}
