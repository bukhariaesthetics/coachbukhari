import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLive } from "./db";

const COOKIE = "cb_admin";
const DAYS = 7;

export const adminReady = () =>
  isLive() && (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

// The password is part of the key, so changing it signs everyone out.
const mac = (v: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(v).digest();

/** The admin email, if one is set in Vercel. When set, sign-in needs it as well as the password. */
export const adminEmail = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

export const credentialsMatch = (email: string, p: string) => {
  if (!adminReady()) return false;
  const want = adminEmail();
  const emailOk = !want || timingSafeEqual(mac(email.trim().toLowerCase()), mac(want));
  const passOk = timingSafeEqual(mac(p), mac(process.env.ADMIN_PASSWORD!));
  return emailOk && passOk;
};

export async function startSession() {
  const exp = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${exp}.${mac(exp).toString("hex")}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86_400,
  });
}
export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** Call first in every admin page and every admin action: actions can be called without loading the page. */
export async function requireAdmin() {
  if (adminReady()) {
    const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
    if (exp && /^[0-9a-f]{64}$/.test(sig ?? "") && Number(exp) > Date.now() &&
        timingSafeEqual(Buffer.from(sig, "hex"), mac(exp))) return;
  }
  redirect("/admin/login");
}
