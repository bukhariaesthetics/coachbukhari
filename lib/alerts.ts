import "server-only";
import { adminEmail } from "./auth";
import { fmtDay, fmtTime } from "./slots";

/**
 * Email alerts to the coach, sent through Resend (resend.com).
 * Set RESEND_API_KEY in Vercel. Alerts go to ALERT_EMAIL, or to ADMIN_EMAIL when that is not set.
 * Without a verified domain, Resend only delivers to the email the Resend account was made with.
 */
const API = process.env.RESEND_API_BASE ?? "https://api.resend.com";
export const alertTo = () => (process.env.ALERT_EMAIL ?? "").trim() || adminEmail();
export const alertsOn = () => !!process.env.RESEND_API_KEY && !!alertTo();

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const site = () => {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "";
  return host ? (host.startsWith("http") ? host : `https://${host}`).replace(/\/$/, "") : "";
};

export type AlertPerson = {
  name: string; phone: string; city?: string; gender?: string; goal?: string; experience?: string;
  age?: string; weight_kg?: string; train_at?: string; plan_interest?: string;
  start_when?: string; notes?: string; source?: string;
};

/** Sends one email. Returns an error message, or null when it was accepted. Never throws. */
export async function sendEmail(subject: string, html: string): Promise<string | null> {
  if (!alertsOn()) return "Alerts are off: RESEND_API_KEY or the alert email is not set.";
  try {
    const r = await fetch(`${API}/emails`, {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.ALERT_FROM || "Coach Bukhari website <onboarding@resend.dev>", to: [alertTo()], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) return null;
    const body = (await r.json().catch(() => ({}))) as { message?: string };
    console.error("alert email refused", r.status, body.message);
    return body.message || `Resend answered ${r.status}.`;
  } catch (e) {
    console.error("alert email failed", e);
    return "Could not reach Resend.";
  }
}

function card(title: string, p: AlertPerson, extra: [string, string][] = []) {
  const digits = p.phone.replace(/\D/g, "");
  const rows: [string, string | undefined][] = [
    ["WhatsApp", `+${digits}`], ["City", p.city], ["Gender", p.gender], ["Age", p.age], ["Weight", p.weight_kg && `${p.weight_kg} kg`], ["Goal", p.goal], ["Training", p.experience], ["Trains at", p.train_at], ["Plan interest", p.plan_interest],
    ["Wants to start", p.start_when], ["Their note", p.notes], ["Came from", p.source], ...extra,
  ];
  const admin = site() ? `${site()}/admin/leads?q=${encodeURIComponent(digits.slice(-7))}` : "";
  return `<div style="font-family:Arial,sans-serif;max-width:520px;color:#111">
<h2 style="margin:0 0 4px">${esc(title)}</h2><p style="margin:0 0 16px;color:#666">${esc(p.name)}</p>
<table style="border-collapse:collapse;width:100%">${rows.filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${esc(v!)}</td></tr>`).join("")}</table>
<p style="margin:20px 0 0"><a href="https://wa.me/${digits}" style="background:#25d366;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:bold">Message on WhatsApp</a>
${admin ? ` &nbsp; <a href="${esc(admin)}" style="color:#0071e3">Open in admin</a>` : ""}</p></div>`;
}

export const alertNewLead = (p: AlertPerson) =>
  sendEmail(`New lead: ${p.name}, ${p.city ?? ""}`.trim(), card("New lead (no call booked yet)", p));

export const alertBooked = (p: AlertPerson, startsAt: string) =>
  sendEmail(`Call booked: ${p.name}, ${fmtDay(startsAt)} ${fmtTime(startsAt)}`, card("New call booked", p, [["Call time", `${fmtDay(startsAt)}, ${fmtTime(startsAt)} (Pakistan time)`]]));

export const alertPayment = (p: AlertPerson, pkg: string) =>
  sendEmail(`Payment screenshot to check: ${p.name}`, card("Payment screenshot uploaded", p, [["Package", pkg]]));
