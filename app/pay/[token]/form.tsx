"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui";
import { uploadProof } from "../../actions";

export default function ProofForm({ token }: { token: string }) {
  const [state, action] = useActionState(uploadProof, null);
  return (
    <form action={action} className="stack" onSubmit={(e) => {
      const file = (e.currentTarget.elements.namedItem("proof") as HTMLInputElement).files?.[0];
      if (file && file.size > 4 * 1024 * 1024) { e.preventDefault(); alert("That image is over 4 MB. Please upload a smaller screenshot."); }
    }}>
      <input type="hidden" name="token" value={token} />
      <label>Payment screenshot<input type="file" name="proof" accept="image/jpeg,image/png,image/webp" required /></label>
      <Submit className="btn big" busy="Uploading">Send screenshot</Submit>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
