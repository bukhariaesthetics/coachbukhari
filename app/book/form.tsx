"use client";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { EXPERIENCE, GENDERS, GOALS, START } from "@/lib/options";
import { book } from "../actions";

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

export default function BookingForm({ days }: { days: View[] }) {
  const [state, action, pending] = useActionState(book, null);
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(days[0]?.date);
  const form = useRef<HTMLFormElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const day = days.find((d) => d.date === date) ?? days[0];

  useEffect(() => {
    if (state?.field && state.field !== "slot") setStep(1);
  }, [state]);

  return (
    <form ref={form} className="stack" onSubmit={(e) => {
      e.preventDefault(); // keeps the answers in place if the server returns an error
      const data = new FormData(e.currentTarget);
      startTransition(() => action(data));
    }}>
      <p className="progress">Step {step} of 2: {step === 1 ? "About you" : "Pick a time"}</p>
      <div ref={first} hidden={step !== 1} className="stack">
        <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
        <label>WhatsApp number<input name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" required maxLength={30} /></label>
        <label>City<input name="city" autoComplete="address-level2" required maxLength={60} /></label>
        <Choice name="gender" legend="You are" options={GENDERS} />
        <Choice name="goal" legend="Your main goal" options={GOALS} />
        <Choice name="experience" legend="Your training so far" options={EXPERIENCE} />
        <Choice name="start_when" legend="When do you want to start?" options={START} />
        <label>Anything we should know? <i>Optional</i>
          <textarea name="notes" rows={3} maxLength={600} placeholder="What have you tried before? Any preference for the call?" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" className="trap" aria-hidden="true" />
        <button type="button" className="btn big" onClick={() => {
          const bad = first.current?.querySelector<HTMLInputElement>(":invalid:not(fieldset)");
          if (bad) return void bad.reportValidity();
          setStep(2); window.scrollTo({ top: 0 });
        }}>Choose a time</button>
      </div>

      {step === 2 && (
        <div className="stack">
          {day ? <>
            <div className="dates" role="group" aria-label="Day">{days.map((d) => (
              <button type="button" key={d.date} aria-pressed={d.date === day.date} onClick={() => setDate(d.date)}>{d.label}</button>
            ))}</div>
            <fieldset key={day.date}><legend>{day.label}, Pakistan time</legend>
              <div className="chips times">{day.slots.map((x) => (
                <label key={x.iso}><input type="radio" name="slot" value={x.iso} required /><span>{x.label}</span></label>
              ))}</div>
            </fieldset>
          </> : <p className="note">Available times will show here once booking opens.</p>}
          <button className="btn big" disabled={pending || !day}>{pending ? "Booking your call" : "Confirm my call"}</button>
          <button type="button" className="link" onClick={() => setStep(1)}>Back to your details</button>
          <small>By booking you agree to our <Link href="/privacy">privacy policy</Link>.</small>
        </div>
      )}
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
