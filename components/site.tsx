import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import { isLive, type Settings } from "@/lib/db";
import { Nav, type NavLink } from "./landing";

export const waLink = (n: string, text: string) => `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
export const igHandle = (url: string) => url.replace(/^https:\/\/(www\.)?instagram\.com\//, "").replace(/[/?#].*$/, "");

export function WaFloat({ s }: { s: Settings }) {
  if (!s.whatsapp) return null;
  return (
    <a className="wa" href={waLink(s.whatsapp, "Hi, I have a question about coaching.")} aria-label="Chat on WhatsApp">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.2.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
    </a>
  );
}

export function Footer({ s }: { s: Settings }) {
  const ig = igHandle(s.instagram_url);
  return (
    <footer className="foot">
      <div className="wrap row between">
        <span>© Coach Bukhari</span>
        <span className="row"><Link href="/privacy">Privacy</Link>{ig && <a href={s.instagram_url}>@{ig}</a>}</span>
      </div>
      <p className="wrap fine">Results vary from person to person. Coaching is not medical advice. Check with your doctor before starting if you have a health condition.</p>
    </footer>
  );
}

export function Pixel({ id }: { id: string }) {
  if (!id) return null;
  return <Script id="pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');`}</Script>;
}

export function Preview() {
  return isLive() ? null : <p className="preview">Preview. Booking opens once the database is connected.</p>;
}

/** Layout for the inner pages (booking, confirmation, payment, privacy). */
export function Shell({ s, children, track = true, links = [] }: { s: Settings; children: ReactNode; cta?: boolean; track?: boolean; links?: NavLink[] }) {
  return (
    <>
      <Preview />
      <div className="inner-top"><Nav links={links} /></div>
      <main className="inner">{children}</main>
      <Footer s={s} />
      <WaFloat s={s} />
      {track && <Pixel id={s.meta_pixel_id} />}
    </>
  );
}
