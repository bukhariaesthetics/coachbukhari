"use client";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { AGES, EXPERIENCE, GENDERS, GOALS, PLANS, START, TRAIN_AT } from "@/lib/options";
import { visitSource } from "@/lib/source";
import { book, saveLead } from "../actions";

type View = { date: string; label: string; slots: { iso: string; label: string }[] };

function Choice({ name, legend, options }: { name: string; legend: string; options: string[] }) {
  return (
    <fieldset><legend>{legend}</legend>
      <div className="chips">{options.map((o) => (
        <label key={o}><input type="radio" name={name} value={o} required /><span>{o}</span></label>
      ))}</div>
    </fieldset>
  );
}

export default function BookingForm({ days, minutes, intro, note }: { days: View[]; minutes: number; intro?: boolean; note?: string }) {
  const [state, action, pending] = useActionState(book, null);
  const [step, setStep] = useState(intro ? 0 : 1);
  const [date, setDate] = useState(days[0]?.date);
  const [cc, setCc] = useState("+92");
  const details = useRef<HTMLDivElement>(null);
  const day = days.find((d) => d.date === date) ?? days[0];

  useEffect(() => { if (state?.field && state.field !== "slot") setStep(1); }, [state]);
  const [source, setSource] = useState("");
  useEffect(() => setSource(visitSource()), []);

  return (
    <form className="stack" onSubmit={(e) => {
      e.preventDefault(); // keeps the answers in place if the server returns an error
      const data = new FormData(e.currentTarget);
      if (cc === "+92") data.set("phone", "+92" + String(data.get("phone") ?? "").replace(/^\+?92|^0/, ""));
      startTransition(() => action(data));
    }}>
      <div className="bars" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>

      {step === 0 && (
        <div className="stack">
          <div><h2 className="mh">Book your free call</h2><p className="msub">{minutes} minutes on WhatsApp · Pakistan time</p></div>
          <div className="pricebox">
            <small>Your first step</small>
            <b>FREE</b>
            <span className="save">No payment needed to book</span>
          </div>
          <ul className="ticks">
            <li>We go through your goal and your routine</li>
            <li>You hear honestly what it will take</li>
            <li>You see which coaching plan fits, if any</li>
            <li>No pressure. You can say no</li>
          </ul>
          <button type="button" className="btn wide" onClick={() => setStep(1)}>Continue</button>
          {note && <p className="fine center">{note}</p>}
        </div>
      )}

      <div ref={details} hidden={step !== 1} className="stack">
        <div><h2 className="mh">A few quick details</h2><p className="msub">So we can prepare for your call and reach you on WhatsApp.</p></div>
        <label>Full name<input name="name" autoComplete="name" placeholder="Your name" required minLength={2} maxLength={80} /></label>
        <div><label htmlFor="phone">WhatsApp number</label>
          <div className="phone">
            <select value={cc} onChange={(e) => setCc(e.target.value)} aria-label="Country"><option value="+92">🇵🇰 +92</option><option value="other">Other</option></select>
            <input id="phone" name="phone" type="tel" autoComplete="tel-national" placeholder={cc === "+92" ? "300 1234567" : "+44 7700 900123"} required maxLength={30} />
          </div>
          <small className="fine">{cc === "+92" ? "10 digits after +92, starting with 3" : "Include the + and country code"}</small>
        </div>
        <label>City<input name="city" autoComplete="address-level2" placeholder="Lahore" required maxLength={60} /></label>
        <Choice name="gender" legend="You are" options={GENDERS} />
        <Choice name="age" legend="Your age" options={AGES} />
        <label>Current weight <i>Optional</i><span className="unit"><input name="weight_kg" inputMode="decimal" placeholder="85" maxLength={5} /><em>kg</em></span></label>
        <Choice name="goal" legend="Your main goal" options={GOALS} />
        <Choice name="experience" legend="Your training so far" options={EXPERIENCE} />
        <Choice name="train_at" legend="Where do you train?" options={TRAIN_AT} />
        <Choice name="plan_interest" legend="Which plan interests you?" options={PLANS} />
        <Choice name="start_when" legend="When do you want to start?" options={START} />
        <label>Anything we should know? <i>Optional</i>
          <textarea name="notes" rows={2} maxLength={600} placeholder="Injuries, what you've tried before" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" className="trap" aria-hidden="true" />
        <input type="hidden" name="source" value={source} />
        <button type="button" className="btn wide" onClick={() => {
          const bad = details.current?.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
          if (bad) return void bad.reportValidity();
          const data = new FormData(details.current!.closest("form")!);
          if (cc === "+92") data.set("phone", "+92" + String(data.get("phone") ?? "").replace(/^\+?92|^0/, ""));
          saveLead(data).catch(() => {});
          setStep(2);
        }}>Choose a time</button>
        {intro && <button type="button" className="link" onClick={() => setStep(0)}>Back</button>}
        <small className="fine center">We use your details only to contact you about coaching. <Link href="/privacy">Privacy policy</Link>.</small>
      </div>

      {step === 2 && (
        <div className="stack">
          <div><h2 className="mh">Pick a time</h2><p className="msub">All times are Pakistan time.</p></div>
          {day ? <>
            <div className="dates" role="group" aria-label="Day">{days.map((d) => (
              <button type="button" key={d.date} aria-pressed={d.date === day.date} onClick={() => setDate(d.date)}>{d.label}</button>
            ))}</div>
            <fieldset key={day.date}><legend>{day.label}</legend>
              <div className="chips times">{day.slots.map((x) => (
                <label key={x.iso}><input type="radio" name="slot" value={x.iso} required /><span>{x.label}</span></label>
              ))}</div>
            </fieldset>
          </> : <p className="note">No times are open right now. Please message us on WhatsApp.</p>}
          <button className="btn wide" disabled={pending || !day}>{pending ? "Booking your call" : "Confirm my call"}</button>
          <button type="button" className="link" onClick={() => setStep(1)}>Back</button>
        </div>
      )}
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
