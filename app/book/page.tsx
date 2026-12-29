import type { Metadata } from "next";
import { Shell, waLink } from "@/components/site";
import { getSettings, getSlots, isLive } from "@/lib/db";
import { fmtDay, fmtTime } from "@/lib/slots";
import BookingForm from "./form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a free call" };

export default async function BookPage() {
  const [s, days] = await Promise.all([getSettings(), isLive() ? getSlots() : []]);
  // Labels are made here so every phone shows Pakistan time, whatever its own time zone is.
  const view = days.map((d) => ({
    date: d.date, label: fmtDay(d.slots[0]), slots: d.slots.map((iso) => ({ iso, label: fmtTime(iso) })),
  }));
  return (
    <Shell s={s}>
      <div className="wrap narrow band">
        <h1>Book your free call</h1>
        <p className="lead">{s.call_minutes} minutes. We'll contact you on WhatsApp at the time you choose.</p>
        {isLive() && !view.length ? (
          <div className="note"><b>All calls are booked right now.</b>
            <p>{s.whatsapp ? <><a href={waLink(s.whatsapp, "Hi, I'd like a free call but no times are open.")}>Message us on WhatsApp</a> and we'll find you a time.</> : "Please check again tomorrow. New times open every day."}</p></div>
        ) : <BookingForm days={view} minutes={s.call_minutes} />}
      </div>
    </Shell>
  );
}
