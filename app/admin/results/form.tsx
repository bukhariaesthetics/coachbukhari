"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui";
import { saveResult } from "../actions";

export default function ResultForm() {
  const [state, action] = useActionState(saveResult, null);
  return (
    <form action={action} className="card stack">
      <div className="grid">
        <label>Client name<input name="client_name" required maxLength={60} placeholder="Ayesha, Lahore" /></label>
        <label>Big number <i>Optional</i><input name="stat" maxLength={20} placeholder="-12 KG" /></label>
      </div>
      <label>Result <i>Optional</i><input name="outcome" maxLength={100} placeholder="Lost 12 kg in 16 weeks" /></label>
      <label>Their words<textarea name="quote" rows={3} required maxLength={600} /></label>
      <label>Photo <i>Optional: before/after or a screenshot, under 4 MB</i><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" /></label>
      <Submit busy="Adding">Add result</Submit>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
