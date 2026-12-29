import type { Metadata } from "next";
import { adminEmail, adminReady } from "@/lib/auth";
import LoginForm from "./form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function Login() {
  return (
    <main className="wrap narrow band stack">
      <h1>Admin</h1>
      {adminReady() ? <LoginForm withEmail={!!adminEmail()} /> : <p className="note">Admin is off until SUPABASE_URL, SUPABASE_SECRET_KEY, ADMIN_PASSWORD (12+ characters) and SESSION_SECRET (32+ characters) are set in Vercel.</p>}
    </main>
  );
}
