import type { Metadata } from "next";
import { Shell } from "@/components/site";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy" };

export default async function Privacy() {
  const s = await getSettings();
  return (
    <Shell s={s}>
      <div className="wrap narrow band stack">
        <h1>Privacy</h1>
        <p>When you book, we store your name, WhatsApp number, city, your answers about your goals and training, and your call time. If you join, we also store your payment screenshot.</p>
        <p>We use this to run your call, coach you and confirm your payment. Only our team can see it. We don't sell it.</p>
        <p>Our website and database are run by Vercel and Supabase, who store data for us. If we run ads, this site may use the Meta Pixel to measure how many visitors book.</p>
        <p>To see, correct or delete your information, message us on WhatsApp.</p>
      </div>
    </Shell>
  );
}
