import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/site";
import { getBookingByToken, getSettings } from "@/lib/db";
import { fmtPkr } from "@/lib/slots";
import ProofForm from "./form";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default async function Pay({ params }: { params: Promise<{ token: string }> }) {
  const [b, s] = await Promise.all([getBookingByToken((await params).token), getSettings()]);
  if (!b || b.payment_status === "none" || !b.amount_pkr) notFound();
  const ways = [["Bank transfer", s.bank_details], ["JazzCash", s.jazzcash_details], ["Easypaisa", s.easypaisa_details]].filter(([, d]) => d);
  return (
    <Shell s={s} cta={false} track={false}>
      <div className="wrap narrow band stack">
        {b.payment_status === "approved" ? <><h1>Payment received</h1><p className="lead">Thank you, {b.name}. Your place in {b.package_name} is confirmed.</p></>
        : b.payment_status === "submitted" ? <><h1>We're checking your payment</h1><p className="lead">Your screenshot arrived. We'll message you on WhatsApp once it's confirmed.</p></>
        : <>
          <h1>Pay for {b.package_name}</h1>
          {b.payment_status === "rejected" && <p className="error">We couldn't match your last screenshot to a payment. Please check it and upload again.</p>}
          <p className="ticket"><b>{fmtPkr(b.amount_pkr)}</b><span>for {b.name}</span></p>
          <h2>1. Send the amount</h2>
          {ways.length ? ways.map(([n, d]) => <div className="note" key={n}><b>{n}</b><p className="pre">{d}</p></div>)
            : <p className="note">Ask us on WhatsApp for the account details.</p>}
          <h2>2. Upload your screenshot</h2>
          <ProofForm token={b.token} />
        </>}
      </div>
    </Shell>
  );
}
