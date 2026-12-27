"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="stack">
      <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
      <Submit busy="Signing in">Sign in</Submit>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
