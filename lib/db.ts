import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { buildSlots, type Hours } from "./slots";

export type Settings = {
  video_url: string; whatsapp: string; instagram_url: string; meta_pixel_id: string; coach_bio: string;
  coach_name: string; coach_quote: string; coach_photo: string; hero_badge: string;
  spots_total: number; spots_left: number; ig_name: string; ig_posts: string; ig_followers: string; ig_following: string;
  call_minutes: number; notice_hours: number; days_ahead: number;
  bank_details: string; jazzcash_details: string; easypaisa_details: string;
};
export type Package = {
  id: string; name: string; summary: string; duration: string; price_pkr: number | null;
  features: string[]; outcomes: string[]; featured: boolean; active: boolean; sort: number;
};
export type Result = { id: string; client_name: string; quote: string; outcome: string; stat: string; photo_path: string };

/** Public URL of an image in the site-media bucket. */
export const mediaUrl = (path: string) => `${process.env.SUPABASE_URL}/storage/v1/object/public/site-media/${path}`;
export type Booking = {
  id: string; token: string; created_at: string; starts_at: string; ends_at: string;
  status: "booked" | "completed" | "no_show" | "cancelled";
  name: string; phone: string; city: string; gender: string; goal: string; experience: string;
  age: string; weight_kg: string; train_at: string; plan_interest: string;
  start_when: string; notes: string; package_id: string | null; package_name: string | null;
  amount_pkr: number | null; proof_path: string | null;
  payment_status: "none" | "requested" | "submitted" | "approved" | "rejected";
};

/** False until Supabase is connected. The site then runs as a preview: booking is off and it isn't indexed. */
export const isLive = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

export const db = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** Unwraps a Supabase response, so a failed query is an error and never looks like empty data. */
export function must<T>(r: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (r.error) throw new Error(r.error.message);
  return r.data as NonNullable<T>;
}

const DEFAULTS: Settings = {
  video_url: "", whatsapp: "", instagram_url: "", meta_pixel_id: "", coach_bio: "", coach_name: "Coach Bukhari", coach_quote: "", coach_photo: "", hero_badge: "",
  spots_total: 0, spots_left: 0, ig_name: "", ig_posts: "", ig_followers: "", ig_following: "", call_minutes: 30,
  notice_hours: 12, days_ahead: 14, bank_details: "", jazzcash_details: "", easypaisa_details: "",
};

export async function getSettings(): Promise<Settings> {
  if (!isLive()) return DEFAULTS;
  return must(await db().from("settings").select("*").eq("id", 1).single()) as Settings;
}

export async function getSlots() {
  const c = db();
  const now = Date.now();
  const [s, hours, blocked, taken] = await Promise.all([
    getSettings(),
    c.from("weekly_hours").select("*"),
    c.from("blocked_dates").select("day"),
    c.from("bookings").select("starts_at, ends_at").neq("status", "cancelled")
      .gt("ends_at", new Date(now).toISOString()),
  ]);
  return buildSlots({
    now,
    hours: must(hours) as Hours[],
    blocked: must(blocked).map((b) => b.day as string),
    taken: must(taken) as { starts_at: string; ends_at: string }[],
    callMinutes: s.call_minutes, noticeHours: s.notice_hours, daysAhead: s.days_ahead,
  });
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function getBookingByToken(token: string): Promise<Booking | null> {
  if (!isLive() || !UUID.test(token)) return null;
  const r = await db().from("bookings").select("*").eq("token", token).maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data as Booking | null;
}

/** Records an attempt and says whether this visitor is still under the limit. */
export async function underLimit(action: string, max: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const hash = createHmac("sha256", process.env.SESSION_SECRET ?? "").update(ip).digest("hex").slice(0, 32);
  const key = `${action}:${hash}`;
  const c = db();
  must({ ...(await c.from("attempts").insert({ key })), data: true });
  await c.from("attempts").delete().lt("created_at", new Date(Date.now() - 86_400_000).toISOString());
  const r = await c.from("attempts").select("id", { count: "exact", head: true })
    .eq("key", key).gt("created_at", new Date(Date.now() - minutes * 60_000).toISOString());
  if (r.error) throw new Error(r.error.message);
  return (r.count ?? 0) <= max;
}

export type Lead = {
  id: string; created_at: string; updated_at: string; name: string; phone: string; city: string; gender: string;
  goal: string; experience: string; start_when: string; notes: string; source: string;
  age: string; weight_kg: string; train_at: string; plan_interest: string;
  stage: "new" | "booked" | "contacted" | "client" | "lost"; admin_note: string; booking_id: string | null;
};
export const STAGE_LABEL: Record<Lead["stage"], string> = {
  new: "New, no call yet", booked: "Call booked", contacted: "Contacted", client: "Paid client", lost: "Not interested",
};
