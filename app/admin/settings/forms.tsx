"use client";
import { startTransition, useActionState, type FormEvent } from "react";
import { WEEKDAYS } from "@/lib/options";
import { mediaUrlClient } from "@/lib/media";
import type { Settings } from "@/lib/db";
import type { Hours } from "@/lib/slots";
import { saveHours, saveSettings } from "../actions";

const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
// Submitting this way keeps what was typed when the server returns an error.
const keep = (action: (f: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
};

export function HoursForm({ hours }: { hours: Hours[] }) {
  const [state, action, busy] = useActionState(saveHours, null);
  return (
    <form onSubmit={keep(action)} className="card stack">
      {[1, 2, 3, 4, 5, 6, 0].map((d) => {
        const h = hours.find((x) => x.weekday === d);
        return (
          <div className="row" key={d}>
            <label className="check wide-l"><input type="checkbox" name={`on${d}`} defaultChecked={!!h} />{WEEKDAYS[d]}</label>
            <input type="time" name={`start${d}`} defaultValue={hhmm(h?.start_min ?? 1080)} aria-label={`${WEEKDAYS[d]} start`} />
            <input type="time" name={`end${d}`} defaultValue={hhmm(h?.end_min ?? 1260)} aria-label={`${WEEKDAYS[d]} end`} />
          </div>
        );
      })}
      <button className="btn" disabled={busy}>Save hours</button>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}

export function SettingsForm({ s, base }: { s: Settings; base: string }) {
  const [state, action, busy] = useActionState(saveSettings, null);
  const text = (k: keyof Settings, label: string, placeholder = "") => <label>{label}<input name={k} defaultValue={s[k] as string} placeholder={placeholder} /></label>;
  const num = (k: keyof Settings, label: string, min: number, max: number) => <label>{label}<input type="number" name={k} defaultValue={s[k] as number} min={min} max={max} required /></label>;
  const area = (k: keyof Settings, label: string) => <label>{label}<textarea name={k} rows={3} maxLength={500} defaultValue={s[k] as string} placeholder={"Account title\nAccount number"} /></label>;
  return (
    <form onSubmit={keep(action)} className="card stack">
      <h3>Top of the page</h3>
      {text("video_url", "Sales video link", "YouTube, Vimeo or .mp4 link")}
      {text("hero_badge", "Badge above the headline (leave empty to show the next free call time)", "e.g. Ramzan batch starts 1 March")}
      <div className="grid">
        {num("spots_total", "Spots this month (0 hides the bar)", 0, 999)}
        {num("spots_left", "Spots left (keep this true)", 0, 999)}
      </div>
      <h3>Coach section</h3>
      <div className="grid">
        {text("coach_name", "Coach name")}
        {text("coach_quote", "Short quote", "e.g. Fitness should fit your life.")}
      </div>
      <div className="row">
        {s.coach_photo && <img src={mediaUrlClient(base, s.coach_photo)} alt="" className="thumbimg" />}
        <label>Coach photo (square works best, under 4 MB)<input type="file" name="coach_photo_file" accept="image/jpeg,image/png,image/webp" /></label>
        {s.coach_photo && <label className="check"><input type="checkbox" name="remove_photo" />Remove photo</label>}
      </div>
      <label>About the coach <i>Shown on the website</i><textarea name="coach_bio" rows={5} maxLength={1500} defaultValue={s.coach_bio} /></label>
      <h3>Instagram card</h3>
      <div className="grid">
        {text("instagram_url", "Instagram link", "https://instagram.com/")}
        {text("ig_name", "Display name")}
        {text("ig_posts", "Posts", "224")}
        {text("ig_followers", "Followers", "9,011")}
        {text("ig_following", "Following", "72")}
      </div>
      <h3>Contact, tracking and calls</h3>
      <div className="grid">
        {text("whatsapp", "WhatsApp number", "0300 1234567")}
        {text("meta_pixel_id", "Meta Pixel ID")}
        {num("call_minutes", "Call length in minutes", 10, 180)}
        {num("notice_hours", "Minimum notice in hours", 0, 168)}
        {num("days_ahead", "Days people can book ahead", 1, 60)}
      </div>
      <h3>Payment details</h3>
      {area("bank_details", "Bank transfer details")}
      {area("jazzcash_details", "JazzCash details")}
      {area("easypaisa_details", "Easypaisa details")}
      <button className="btn" disabled={busy}>Save settings</button>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
