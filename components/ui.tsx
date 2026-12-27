"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

declare global { interface Window { fbq?: (...a: unknown[]) => void } }

export function Submit({ children, busy, className = "btn" }: { children: ReactNode; busy: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? busy : children}</button>;
}
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn small quiet" onClick={async () => {
      await navigator.clipboard.writeText(new URL(text, location.origin).href);
      setDone(true); setTimeout(() => setDone(false), 2000);
    }}>{done ? "Copied" : label}</button>
  );
}
/** Counts one conversion when a booking has just been made, not on later visits or refreshes. */
export function TrackBooking() {
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("new")) return;
    history.replaceState(null, "", location.pathname);
    window.fbq?.("track", "Schedule");
  }, []);
  return null;
}
