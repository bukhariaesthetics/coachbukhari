"use server";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { alertBooked, alertNewLead, alertPayment } from "@/lib/alerts";
import { readImage } from "@/lib/images";
import { db, getBookingByToken, getSettings, getSlots, isLive, must, underLimit } from "@/lib/db";
import { AGES, EXPERIENCE, GENDERS, GOALS, PLANS, START, TRAIN_AT } from "@/lib/options";
import { normalisePhone } from "@/lib/slots";

export type FormState = { error: string; field?: string } | null;

type Details = { name: string; phone: string; city: string; gender: string; goal: string; experience: string; start_when: string; notes: string; source: string;
  age: string; weight_kg: string; train_at: string; plan_interest: string };
const field = (f: FormData) => (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

function readDetails(f: FormData): Details | FormState {
  const get = field(f);
  if (get("website", 10)) return { error: "Something went wrong. Please try again." }; // hidden bot trap
  const d = {
    name: get("name", 80), phone: normalisePhone(get("phone", 30)) ?? "", city: get("city", 60), notes: get("notes", 600),
    gender: get("gender", 40), goal: get("goal", 60), experience: get("experience", 60), start_when: get("start_when", 60),
    age: get("age", 20), weight_kg: get("weight_kg", 6).replace(/[^\d.]/g, ""), train_at: get("train_at", 40), plan_interest: get("plan_interest", 40),
    source: get("source", 80).replace(/[^\w .:/-]/g, ""),
  };
  if (d.name.length < 2) return { error: "Enter your name.", field: "name" };
  if (!d.phone) return { error: "Enter a valid WhatsApp number, like 0300 1234567. Overseas numbers need the + and country code.", field: "phone" };
  if (!d.city) return { error: "Enter your city.", field: "city" };
  if (!GENDERS.includes(d.gender) || !GOALS.includes(d.goal) || !EXPERIENCE.includes(d.experience) || !START.includes(d.start_when))
    return { error: "Answer every question to continue.", field: "goal" };
  if (!AGES.includes(d.age) || !TRAIN_AT.includes(d.train_at) || !PLANS.includes(d.plan_interest))
    return { error: "Answer every question to continue.", field: "age" };
  if (d.weight_kg && !(Number(d.weight_kg) >= 25 && Number(d.weight_kg) <= 300)) return { error: "Enter your weight in kg, like 85.", field: "weight_kg" };
  return d;
}

/** Saves or refreshes a lead. A lead that has booked or paid keeps its stage. Returns true for a brand-new lead. */
async function upsertLead(d: Details, booking_id?: string): Promise<boolean> {
  const c = db();
  const { source, ...rest } = d;
  const found = must(await c.from("leads").select("id, stage, source").eq("phone", d.phone).limit(1))[0];
  const stage = booking_id ? (found?.stage === "client" ? "client" : "booked") : found ? undefined : "new";
  const row = { ...rest, updated_at: new Date().toISOString(), ...(stage && { stage }), ...(booking_id && { booking_id }) };
  if (found) {
    must(await c.from("leads").update({ ...row, ...(!found.source && source && { source }) }).eq("id", found.id).select("id"));
    return false;
  }
  const r = await c.from("leads").insert({ ...row, source });
  if (r.error?.code === "23505") return upsertLead(d, booking_id); // saved at the same moment by another request
  must(r);
  return true;
}

/** Called when someone finishes their details, so the coach can follow up even if they never pick a time. */
export async function saveLead(f: FormData) {
  if (!isLive()) return;
  const d = readDetails(f);
  if (!d || "error" in d) return;
  if (!(await underLimit("lead", 20, 60))) return;
  // Alert only for someone new; the booking alert covers them if they go on to book.
  if (await upsertLead(d)) after(() => alertNewLead(d));
}

export async function book(_: FormState, f: FormData): Promise<FormState> {
  if (!isLive()) return { error: "Booking opens soon. This is a preview of the site." };
  const get = field(f);
  const d = readDetails(f);
  if (!d || "error" in d) return d as FormState;
  const { name, phone, city, gender, goal, experience, start_when, notes, age, weight_kg, train_at, plan_interest } = d;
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
    name, phone, city, gender, goal, experience, start_when, notes, age, weight_kg, train_at, plan_interest,
  }).select("id, token").single();
  if (r.error?.code === "23P01") return { error: "Someone just took that time. Please pick another.", field: "slot" };
  const created = must(r);
  try { await upsertLead(d, created.id); } catch (e) { console.error("lead not saved", e); } // the booking itself is safe
  after(() => alertBooked(d, slot));
  redirect(`/booked/${created.token}?new=1`);
}

export async function uploadProof(_: FormState, f: FormData): Promise<FormState> {
  const b = await getBookingByToken(String(f.get("token") ?? ""));
  if (!b || !["requested", "submitted", "rejected"].includes(b.payment_status)) return { error: "This payment link is not active." };
  let img;
  try { img = await readImage(f.get("proof"), b.id); } catch (e) { return { error: (e as Error).message }; }
  if (!img) return { error: "Choose your payment screenshot first." };
  if (!(await underLimit("proof", 10, 60))) return { error: "Too many uploads. Please try again in an hour." };

  const c = db();
  const path = img.path;
  must(await c.storage.from("payment-proofs").upload(path, img.buf, { contentType: img.type }));
  // The status check stops an upload from overwriting a payment approved in the meantime.
  must(await c.from("bookings").update({ proof_path: path, payment_status: "submitted" })
    .eq("id", b.id).in("payment_status", ["requested", "submitted", "rejected"]).select("id"));
  after(() => alertPayment(b, b.package_name ?? ""));
  redirect(`/pay/${b.token}`);
}
