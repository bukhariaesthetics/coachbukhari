"use server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { db, getBookingByToken, getSettings, getSlots, isLive, must, underLimit } from "@/lib/db";
import { EXPERIENCE, GENDERS, GOALS, START } from "@/lib/options";
import { normalisePhone } from "@/lib/slots";

export type FormState = { error: string; field?: string } | null;

export async function book(_: FormState, f: FormData): Promise<FormState> {
  if (!isLive()) return { error: "Booking opens soon. This is a preview of the site." };
  const get = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  if (get("website", 10)) return { error: "Something went wrong. Please try again." }; // hidden bot trap

  const name = get("name", 80), city = get("city", 60), notes = get("notes", 600);
  const phone = normalisePhone(get("phone", 30));
  const gender = get("gender", 40), goal = get("goal", 60), experience = get("experience", 60), start_when = get("start_when", 60);
  if (name.length < 2) return { error: "Enter your name.", field: "name" };
  if (!phone) return { error: "Enter a valid WhatsApp number, like 0300 1234567. Overseas numbers need the + and country code.", field: "phone" };
  if (!city) return { error: "Enter your city.", field: "city" };
  if (!GENDERS.includes(gender) || !GOALS.includes(goal) || !EXPERIENCE.includes(experience) || !START.includes(start_when))
    return { error: "Answer every question to continue.", field: "goal" };
  if (!(await underLimit("book", 8, 60))) return { error: "Too many attempts. Please try again in an hour." };

  // Only times the server itself would offer are accepted.
  const slot = get("slot", 40);
  if (!(await getSlots()).some((d) => d.slots.includes(slot)))
    return { error: "That time is no longer available. Please pick another.", field: "slot" };

  const c = db();
  const existing = must(await c.from("bookings").select("id").eq("phone", phone).eq("status", "booked")
    .gt("starts_at", new Date().toISOString()).limit(1));
  if (existing.length) return { error: "This number already has an upcoming call. Message us on WhatsApp to change it.", field: "phone" };

  const { call_minutes } = await getSettings();
  const r = await c.from("bookings").insert({
    starts_at: slot, ends_at: new Date(Date.parse(slot) + call_minutes * 60_000).toISOString(),
    name, phone, city, gender, goal, experience, start_when, notes,
  }).select("token").single();
  if (r.error?.code === "23P01") return { error: "Someone just took that time. Please pick another.", field: "slot" };
  redirect(`/booked/${must(r).token}?new=1`);
}

const TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(1, 4).toString() === "PNG" },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(8, 12).toString() === "WEBP" },
};

export async function uploadProof(_: FormState, f: FormData): Promise<FormState> {
  const b = await getBookingByToken(String(f.get("token") ?? ""));
  if (!b || !["requested", "submitted", "rejected"].includes(b.payment_status)) return { error: "This payment link is not active." };
  const file = f.get("proof");
  if (!(file instanceof File) || !file.size) return { error: "Choose your payment screenshot first." };
  if (file.size > 4 * 1024 * 1024) return { error: "That image is over 4 MB. Please upload a smaller screenshot." };
  const buf = Buffer.from(await file.arrayBuffer());
  const type = TYPES[file.type];
  if (!type?.magic(buf)) return { error: "Upload a JPG, PNG or WebP image." };
  if (!(await underLimit("proof", 10, 60))) return { error: "Too many uploads. Please try again in an hour." };

  const c = db();
  const path = `${b.id}/${randomUUID()}.${type.ext}`;
  must(await c.storage.from("payment-proofs").upload(path, buf, { contentType: file.type }));
  // The status check stops an upload from overwriting a payment approved in the meantime.
  must(await c.from("bookings").update({ proof_path: path, payment_status: "submitted" })
    .eq("id", b.id).in("payment_status", ["requested", "submitted", "rejected"]).select("id"));
  redirect(`/pay/${b.token}`);
}
