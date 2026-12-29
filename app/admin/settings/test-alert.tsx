"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui";
import { testAlert } from "../actions";

export function TestAlert() {
  const [state, action] = useActionState(testAlert, null);
  return (
    <form action={action} className="row">
      <Submit className="btn small quiet" busy="Sending">Send a test email</Submit>
      {state?.ok && <span role="status">Sent. Check your inbox (and spam).</span>}
      {state?.error && <span role="alert" className="error">{state.error}</span>}
    </form>
  );
}
