import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import { isLive, type Settings } from "@/lib/db";

export const waLink = (n: string, text: string) => `https://wa.me/${n}?text=${encodeURIComponent(text)}`;

export function Shell({ s, children, cta = true, track = true }: { s: Settings; children: ReactNode; cta?: boolean; track?: boolean }) {
  return (
    <>
      {!isLive() && <p className="preview">Preview. Booking opens once the database is connected.</p>}
      <header className="bar">
        <Link href="/" className="logo">Coach Bukhari</Link>
        {cta && <Link href="/book" className="btn small">Book a free call</Link>}
      </header>
      <main>{children}</main>
      {cta && <Link href="/book" className="btn sticky">Book a free call</Link>}
      {cta && s.whatsapp && <a className="float" href={waLink(s.whatsapp, "Hi, I have a question about coaching.")}>WhatsApp</a>}
      <footer className="foot">
        <span>Coach Bukhari</span>
        {s.whatsapp && <a href={waLink(s.whatsapp, "Hi, I have a question about coaching.")}>WhatsApp</a>}
        {s.instagram_url && <a href={s.instagram_url}>Instagram</a>}
        <Link href="/privacy">Privacy</Link>
        <small>Results vary from person to person. Coaching is not medical advice. Check with your doctor before starting if you have a health condition.</small>
      </footer>
      {track && s.meta_pixel_id && (
        <Script id="pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${s.meta_pixel_id}');fbq('track','PageView');`}</Script>
      )}
    </>
  );
}
