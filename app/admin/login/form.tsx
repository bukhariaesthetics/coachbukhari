"use client";
import { useActionState } from "react";
import { Submit } from "@/components/ui";
import { login } from "../actions";

export default function LoginForm({ withEmail }: { withEmail: boolean }) {
  const [state, action] = useActionState(login, null);
  return (
    <form action={action} className="stack">
      {withEmail && <label>Email<input type="email" name="email" autoComplete="username" required /></label>}
      <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
      <Submit busy="Signing in">Sign in</Submit>
      {state?.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
