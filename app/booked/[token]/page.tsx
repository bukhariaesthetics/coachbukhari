import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell, waLink } from "@/components/site";
import { TrackBooking } from "@/components/ui";
import { getBookingByToken, getSettings } from "@/lib/db";
import { fmtDay, fmtTime } from "@/lib/slots";

export const metadata: Metadata = { title: "Your call", robots: { index: false } };

export default async function Booked({ params }: { params: Promise<{ token: string }> }) {
  const [b, s] = await Promise.all([getBookingByToken((await params).token), getSettings()]);
  if (!b) notFound();
  const when = `${fmtDay(b.starts_at)} at ${fmtTime(b.starts_at)}`;
  const cal = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Call with Coach Bukhari")}&dates=${cal(b.starts_at)}/${cal(b.ends_at)}`;
  return (
    <Shell s={s} cta={false}>
      <TrackBooking />
      <div className="wrap narrow band stack">
        {b.status === "cancelled" ? <><h1>This call was cancelled</h1><p className="lead">You can book another time whenever you're ready.</p><a className="btn big" href="/book">Book a new time</a></> : <>
          <h1>Your call is booked</h1>
          <p className="ticket"><b>{fmtDay(b.starts_at)}</b><span>{fmtTime(b.starts_at)}, Pakistan time</span></p>
          <p>{b.name}, we'll contact you on WhatsApp at +{b.phone}.</p>
          {s.whatsapp && <a className="btn big" href={waLink(s.whatsapp, `Hi, this is ${b.name}. I booked a free call for ${when}.`)}>Confirm on WhatsApp</a>}
          <a className="btn quiet" href={gcal} target="_blank" rel="noreferrer">Add to Google Calendar</a>
        </>}
      </div>
    </Shell>
  );
}
